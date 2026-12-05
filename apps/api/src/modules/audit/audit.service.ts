import { ForbiddenException, Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@churchflow/db';
import { BUDGET_AUDIT_ENTITY_TYPE } from '@churchflow/shared';
import type { AuditLogsPage, KnowledgeVisibility, ListAuditLogsQuery } from '@churchflow/shared';
import {
  AUDIT_RETENTION_BATCH_SIZE,
  AUDIT_RETENTION_EXEMPT_ENTITY_TYPES,
  AUDIT_RETENTION_MAX_BATCHES,
} from './audit-retention';
import { AuditRepository } from './repositories/audit.repository';

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(private readonly auditRepository: AuditRepository) {}

  async listForOrganization(
    organizationId: string,
    actorUserId: string,
    query: ListAuditLogsQuery,
  ): Promise<AuditLogsPage> {
    const actorMembership = await this.auditRepository.findOrganizationManager(
      organizationId,
      actorUserId,
    );

    if (!actorMembership) {
      throw new ForbiddenException('Only organization owners and admins can view audit logs');
    }

    const canReadBudgetHistory = actorMembership.role === 'OWNER';
    if (!canReadBudgetHistory && query.entityType === BUDGET_AUDIT_ENTITY_TYPE) {
      throw new ForbiddenException('Only organization owners can view budget audit logs');
    }

    // Mirrors knowledge-access: only owners may read OWNER-only entries, titles included.
    const knowledgeVisibilities: KnowledgeVisibility[] = canReadBudgetHistory
      ? ['MEMBERS', 'ADMINS', 'OWNER']
      : ['MEMBERS', 'ADMINS'];
    const logs = await this.auditRepository.listForOrganization({
      organizationId,
      knowledgeVisibilities,
      limit: query.limit,
      ...(query.cursor ? { cursor: query.cursor } : {}),
      ...(query.entityType ? { entityType: query.entityType } : {}),
      ...(query.search ? { search: query.search } : {}),
      ...(canReadBudgetHistory ? {} : { excludedEntityTypes: [BUDGET_AUDIT_ENTITY_TYPE] }),
    });
    const items = logs.slice(0, query.limit);
    // The repository skips the cursor row itself, so the cursor is the last row kept, not the first
    // row dropped.
    const next = logs.length > query.limit ? items[items.length - 1] : null;
    const labels = await this.auditRepository.findEntityLabels(
      organizationId,
      items.flatMap((log) =>
        log.entityId ? [{ entityType: log.entityType, entityId: log.entityId }] : [],
      ),
      knowledgeVisibilities,
    );

    return {
      items: items.map((log) => ({
        id: log.id,
        organizationId: log.organizationId,
        actorUserId: log.actorUserId,
        action: log.action,
        entityType: log.entityType,
        entityId: log.entityId,
        entityLabel:
          (log.entityId ? labels.get(log.entityId) : undefined) ??
          (log.entityType === 'KnowledgeEntry'
            ? null
            : recordedEntityLabel(this.toJsonObject(log.metadata))),
        metadata: this.toJsonObject(log.metadata),
        createdAt: log.createdAt.toISOString(),
        actor: log.actor,
      })),
      nextCursor: next?.id ?? null,
    };
  }

  async purgeExpiredLogs(cutoff: Date) {
    const purged = await this.auditRepository.purgeOlderThan({
      cutoff,
      exemptEntityTypes: AUDIT_RETENTION_EXEMPT_ENTITY_TYPES,
      batchSize: AUDIT_RETENTION_BATCH_SIZE,
      maxBatches: AUDIT_RETENTION_MAX_BATCHES,
    });

    if (purged.exhausted) {
      this.logger.warn({
        event: 'Audit log retention hit the batch limit before draining the backlog',
        cutoff: cutoff.toISOString(),
        deletedCount: purged.deletedCount,
      });
    }

    return { deletedCount: purged.deletedCount };
  }

  async record(input: {
    organizationId?: string;
    actorUserId?: string;
    action: string;
    entityType: string;
    entityId?: string;
    metadata?: Prisma.InputJsonObject;
  }): Promise<void> {
    const data: Prisma.AuditLogUncheckedCreateInput = {
      action: input.action,
      entityType: input.entityType,
      metadata: input.metadata ?? {},
    };

    if (input.organizationId !== undefined) {
      data.organizationId = input.organizationId;
    }

    if (input.actorUserId !== undefined) {
      data.actorUserId = input.actorUserId;
    }

    if (input.entityId !== undefined) {
      data.entityId = input.entityId;
    }

    await this.auditRepository.create(data);
  }

  private toJsonObject(value: Prisma.JsonValue): Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value) ? value : {};
  }
}

// The name an entry recorded for its record, for records that no longer exist.
function recordedEntityLabel(metadata: Record<string, unknown>): string | null {
  for (const key of ['title', 'name', 'displayName', 'email']) {
    const value = metadata[key];
    if (typeof value === 'string' && value.trim()) return value;
  }
  return null;
}
