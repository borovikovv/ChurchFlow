import { Injectable } from '@nestjs/common';
import { Prisma } from '@churchflow/db';
import type { KnowledgeVisibility } from '@churchflow/shared';
import { PrismaService } from '../../../prisma/prisma.service';

// A search matches at most this many records of each kind. The log is read a page at a time, so
// a broader search term only needs enough matches to fill the pages someone will scroll through.
const SEARCH_MATCH_LIMIT = 200;

const insensitive = (search: string) => ({ contains: search, mode: 'insensitive' as const });

const memberNameInclude = {
  profile: { select: { displayName: true } },
  user: { select: { displayName: true, email: true } },
} as const;

type MemberWithName = {
  profile: { displayName: string | null } | null;
  user: { displayName: string | null; email: string | null } | null;
};

@Injectable()
export class AuditRepository {
  constructor(private readonly prisma: PrismaService) {}

  findOrganizationManager(organizationId: string, actorUserId: string) {
    return this.prisma.organizationMember.findFirst({
      where: {
        organizationId,
        userId: actorUserId,
        role: { in: ['OWNER', 'ADMIN'] },
        status: 'ACTIVE',
        removedAt: null,
        organization: {
          status: 'ACTIVE',
          deletedAt: null,
        },
      },
      select: { id: true, role: true },
    });
  }

  async listForOrganization(input: {
    organizationId: string;
    cursor?: string;
    entityType?: string;
    excludedEntityTypes?: string[];
    knowledgeVisibilities: KnowledgeVisibility[];
    search?: string;
    limit: number;
  }) {
    const and: Prisma.AuditLogWhereInput[] = [];
    if (input.excludedEntityTypes?.length) {
      and.push({ entityType: { notIn: input.excludedEntityTypes } });
    }
    if (input.search) {
      and.push({
        OR: await this.searchConditions(
          input.organizationId,
          input.search,
          input.knowledgeVisibilities,
        ),
      });
    }

    return this.prisma.auditLog.findMany({
      where: {
        organizationId: input.organizationId,
        ...(input.entityType ? { entityType: input.entityType } : {}),
        ...(and.length > 0 ? { AND: and } : {}),
      },
      take: input.limit + 1,
      ...(input.cursor ? { cursor: { id: input.cursor }, skip: 1 } : {}),
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      include: {
        actor: {
          select: {
            id: true,
            displayName: true,
            email: true,
            avatarUrl: true,
          },
        },
      },
    });
  }

  // Readable names for the records a page of entries points at, keyed by entity id. Soft-deleted
  // records keep their names, so entries about deleted events or removed members still read well.
  async findEntityLabels(
    organizationId: string,
    entities: { entityType: string; entityId: string }[],
    knowledgeVisibilities: KnowledgeVisibility[],
  ): Promise<Map<string, string>> {
    const idsOf = (type: string) => [
      ...new Set(entities.filter((e) => e.entityType === type).map((e) => e.entityId)),
    ];
    const byIds = (type: string) => ({ organizationId, id: { in: idsOf(type) } });
    const when = <T>(type: string, query: () => Promise<T[]>) =>
      idsOf(type).length > 0 ? query() : Promise.resolve([] as T[]);

    const [events, members, groups, prayers, knowledge, dates, pages, invitations, media] =
      await Promise.all([
        when('CalendarEvent', () =>
          this.prisma.calendarEvent.findMany({
            where: byIds('CalendarEvent'),
            select: { id: true, title: true },
          }),
        ),
        when('OrganizationMember', () =>
          this.prisma.organizationMember.findMany({
            where: byIds('OrganizationMember'),
            select: { id: true, ...memberNameInclude },
          }),
        ),
        when('OrganizationGroup', () =>
          this.prisma.organizationGroup.findMany({
            where: byIds('OrganizationGroup'),
            select: { id: true, name: true },
          }),
        ),
        when('PrayerRequest', () =>
          this.prisma.prayerRequest.findMany({
            where: byIds('PrayerRequest'),
            select: { id: true, title: true },
          }),
        ),
        when('KnowledgeEntry', () =>
          this.prisma.knowledgeEntry.findMany({
            // Knowledge entries can be hidden from admins, and so must their titles be.
            where: { ...byIds('KnowledgeEntry'), visibility: { in: knowledgeVisibilities } },
            select: { id: true, title: true },
          }),
        ),
        when('ImportantDate', () =>
          this.prisma.importantDate.findMany({
            where: byIds('ImportantDate'),
            select: { id: true, title: true },
          }),
        ),
        when('WebsitePage', () =>
          this.prisma.websitePage.findMany({
            where: byIds('WebsitePage'),
            select: { id: true, title: true },
          }),
        ),
        when('OrganizationInvitation', () =>
          this.prisma.organizationInvitation.findMany({
            where: byIds('OrganizationInvitation'),
            select: { id: true, email: true },
          }),
        ),
        when('MediaAsset', () =>
          this.prisma.mediaAsset.findMany({
            where: byIds('MediaAsset'),
            select: { id: true, filename: true },
          }),
        ),
      ]);

    const named: [string, string | null][] = [
      ...events.map((r): [string, string] => [r.id, r.title]),
      ...members.map((r): [string, string | null] => [r.id, memberName(r)]),
      ...groups.map((r): [string, string] => [r.id, r.name]),
      ...prayers.map((r): [string, string] => [r.id, r.title]),
      ...knowledge.map((r): [string, string] => [r.id, r.title]),
      ...dates.map((r): [string, string] => [r.id, r.title]),
      ...pages.map((r): [string, string] => [r.id, r.title]),
      ...invitations.map((r): [string, string | null] => [r.id, r.email]),
      ...media.map((r): [string, string] => [r.id, r.filename]),
    ];
    const labels = new Map<string, string>();
    for (const [id, label] of named) {
      if (label) labels.set(id, label);
    }
    return labels;
  }

  // Deletes in batches so a large backlog never holds one long lock on the table.
  async purgeOlderThan(input: {
    cutoff: Date;
    exemptEntityTypes: readonly string[];
    batchSize: number;
    maxBatches: number;
  }) {
    let deletedCount = 0;
    let batches = 0;

    while (batches < input.maxBatches) {
      const deleted = await this.prisma.$executeRaw`
        DELETE FROM "audit_logs"
        WHERE "id" IN (
          SELECT "id"
          FROM "audit_logs"
          WHERE "created_at" < ${input.cutoff.toISOString()}::timestamp
            AND "entity_type" NOT IN (${Prisma.join(input.exemptEntityTypes)})
          LIMIT ${input.batchSize}
        )
      `;
      batches += 1;
      deletedCount += deleted;

      if (deleted < input.batchSize) {
        return { deletedCount, exhausted: false };
      }
    }

    return { deletedCount, exhausted: true };
  }

  create(data: Prisma.AuditLogUncheckedCreateInput) {
    return this.prisma.auditLog.create({ data });
  }

  private async searchConditions(
    organizationId: string,
    search: string,
    knowledgeVisibilities: KnowledgeVisibility[],
  ): Promise<Prisma.AuditLogWhereInput[]> {
    const match = insensitive(search);
    const scope = { organizationId };
    const ids = (rows: { id: string }[]) => rows.map((row) => row.id);
    const take = SEARCH_MATCH_LIMIT;
    const pattern = `%${escapeLikePattern(search)}%`;

    const matchedIds = await Promise.all([
      this.prisma.calendarEvent
        .findMany({ where: { ...scope, title: match }, select: { id: true }, take })
        .then(ids),
      this.prisma.organizationMember
        .findMany({
          where: {
            ...scope,
            OR: [
              { profile: { displayName: match } },
              { user: { displayName: match } },
              { user: { email: match } },
            ],
          },
          select: { id: true },
          take,
        })
        .then(ids),
      this.prisma.organizationGroup
        .findMany({ where: { ...scope, name: match }, select: { id: true }, take })
        .then(ids),
      this.prisma.prayerRequest
        .findMany({ where: { ...scope, title: match }, select: { id: true }, take })
        .then(ids),
      this.prisma.knowledgeEntry
        .findMany({
          where: { ...scope, title: match, visibility: { in: knowledgeVisibilities } },
          select: { id: true },
          take,
        })
        .then(ids),
      this.prisma.importantDate
        .findMany({ where: { ...scope, title: match }, select: { id: true }, take })
        .then(ids),
      this.prisma.websitePage
        .findMany({ where: { ...scope, title: match }, select: { id: true }, take })
        .then(ids),
      this.prisma.organizationInvitation
        .findMany({ where: { ...scope, email: match }, select: { id: true }, take })
        .then(ids),
      // Entries keep the name of what they were about, which still matches once the record
      // itself was hard-deleted (groups, knowledge entries).
      this.prisma.$queryRaw<{ entity_id: string }[]>`
        SELECT DISTINCT entity_id FROM audit_logs
        WHERE organization_id = ${organizationId}::uuid
          AND entity_id IS NOT NULL
          AND (metadata->>'title' ILIKE ${pattern}
            OR metadata->>'name' ILIKE ${pattern}
            OR metadata->>'displayName' ILIKE ${pattern})
        LIMIT ${take}
      `.then((rows) => rows.map((row) => row.entity_id)),
    ]);
    const entityIds = [...new Set(matchedIds.flat())];

    return [
      { actor: { displayName: match } },
      { actor: { email: match } },
      ...(entityIds.length > 0 ? [{ entityId: { in: entityIds } }] : []),
    ];
  }
}

function memberName(member: MemberWithName): string | null {
  return member.profile?.displayName ?? member.user?.displayName ?? member.user?.email ?? null;
}

function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, (character) => `\\${character}`);
}
