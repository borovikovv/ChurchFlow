// What a calendar event audit entry records. The snapshot keeps the values a person recognises
// (titles, names, times) rather than ids, so the log still reads correctly after the event, its
// participants or their memberships change or go away.

// A type alias rather than an interface, so it stays assignable to Prisma's JSON input type.
export type CalendarEventAuditChange = {
  field: string;
  from: string | null;
  to: string | null;
};

type AuditMember = {
  profile?: { displayName: string | null } | null;
  user?: { displayName: string | null; email: string | null } | null;
} | null;

export interface CalendarEventAuditSource {
  title: string;
  type: string;
  description: string | null;
  startsAt: Date;
  endsAt: Date | null;
  allDay: boolean;
  reminder: string | null;
  repeatPeriod: string;
  taskCompleted: boolean;
  imageAssetId: string | null;
  linkedMembership: AuditMember;
  assignees: { membership: AuditMember }[];
  serviceDetails: {
    hasCommunion: boolean;
    biblePassage: string | null;
    participants: {
      role: string;
      displayNameSnapshot: string | null;
      customName: string | null;
      membership: AuditMember;
    }[];
    songs: { title: string }[];
  } | null;
}

type Snapshot = Record<string, string | null>;

// Rich text is long and its markup means nothing in a log line, so only the fact that it changed
// is recorded, never its content.
const VALUELESS_FIELDS = new Set(['description', 'image']);

export function calendarEventAuditSnapshot(event: CalendarEventAuditSource): Snapshot {
  const snapshot: Snapshot = {
    title: event.title,
    type: event.type,
    startsAt: event.startsAt.toISOString(),
    endsAt: event.endsAt?.toISOString() ?? null,
    allDay: String(event.allDay),
    reminder: event.reminder,
    repeatPeriod: event.repeatPeriod,
    description: event.description ?? null,
    image: event.imageAssetId,
    linkedMember: memberName(event.linkedMembership),
  };

  if (event.type === 'TASK') {
    snapshot['taskCompleted'] = String(event.taskCompleted);
    snapshot['assignees'] = joinNames(
      event.assignees.map(({ membership }) => memberName(membership)),
    );
  }

  if (event.serviceDetails) {
    snapshot['hasCommunion'] = String(event.serviceDetails.hasCommunion);
    snapshot['biblePassage'] = event.serviceDetails.biblePassage;
    snapshot['songs'] = event.serviceDetails.songs.map(({ title }) => title).join(', ') || null;
    const namesByRole = new Map<string, (string | null)[]>();
    for (const participant of event.serviceDetails.participants) {
      const name =
        participant.displayNameSnapshot ??
        participant.customName ??
        memberName(participant.membership);
      namesByRole.set(participant.role, [...(namesByRole.get(participant.role) ?? []), name]);
    }
    for (const [role, names] of namesByRole) {
      snapshot[`serviceRole.${role}`] = joinNames(names);
    }
  }

  return snapshot;
}

export function buildCalendarEventChanges(
  before: Snapshot,
  after: Snapshot,
): CalendarEventAuditChange[] {
  const fields = [...new Set([...Object.keys(before), ...Object.keys(after)])];

  return fields
    .filter((field) => (before[field] ?? null) !== (after[field] ?? null))
    .map((field) =>
      VALUELESS_FIELDS.has(field)
        ? { field, from: null, to: null }
        : { field, from: before[field] ?? null, to: after[field] ?? null },
    );
}

// The fields worth showing on a "created" entry: enough to tell which event it was without
// repeating everything the event page already shows.
export function calendarEventCreatedMetadata(event: CalendarEventAuditSource) {
  const snapshot = calendarEventAuditSnapshot(event);
  return {
    type: event.type,
    title: event.title,
    startsAt: snapshot['startsAt'] ?? null,
    allDay: event.allDay,
    details: Object.entries(snapshot)
      .filter(
        ([field, value]) =>
          value !== null &&
          !VALUELESS_FIELDS.has(field) &&
          !['title', 'type', 'startsAt', 'allDay', 'repeatPeriod'].includes(field) &&
          value !== 'false',
      )
      .map(([field, value]) => ({ field, from: null, to: value })),
  };
}

function memberName(member: AuditMember): string | null {
  return member?.profile?.displayName ?? member?.user?.displayName ?? member?.user?.email ?? null;
}

function joinNames(names: (string | null)[]): string | null {
  // Participants and assignees are re-created on every save and share one createdAt, so their
  // read order is arbitrary; sorting keeps an unchanged list from reading as a change.
  const present = names
    .filter((name): name is string => Boolean(name))
    .sort((a, b) => a.localeCompare(b));
  return present.length > 0 ? present.join(', ') : null;
}
