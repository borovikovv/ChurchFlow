import { BUDGET_AUDIT_ENTITY_TYPE, type AuditLogListItem } from '@churchflow/shared';

const ORGANIZATION_GROUP_ENTITY_TYPE = 'OrganizationGroup';
const WEBSITE_ENTITY_TYPE = 'OrganizationWebsite';
const WEBSITE_PAGE_ENTITY_TYPE = 'WebsitePage';
const WEBSITE_SECTION_ENTITY_TYPE = 'WebsiteSection';

// Labelled from metadata (milestone type x change), so it stays outside AUDIT_ACTION_KEYS.
export const MEMBER_MILESTONE_AUDIT_ACTION = 'SYNC_MEMBER_MILESTONE_EVENT';

const BUDGET_AMOUNT_CURRENCIES: Record<string, string> = {
  amountUah: 'UAH',
  amountUsd: 'USD',
  amountEur: 'EUR',
};

export const AUDIT_ACTION_KEYS = [
  'ACCEPT',
  'ADD_BUDGET_ROW',
  'AI_TOOL_EXECUTED',
  'APPROVE',
  'APPROVE_MEMBERSHIP_CLAIM',
  'ARCHIVE',
  'ARCHIVE_MEMBER',
  'CANCEL_SUBSCRIPTION',
  'CHANGE_MEMBER_ROLE',
  'CONFIRM_CALENDAR_EVENT_IMAGE',
  'CONFIRM_WEBSITE_SECTION_BACKGROUND',
  'CREATE',
  'CREATE_BUDGET_CATEGORY',
  'CREATE_BUDGET_EXCHANGE',
  'CREATE_BUDGET_MONTH',
  'CREATE_CALENDAR_EVENT',
  'CREATE_MANUAL_MEMBER',
  'CREATE_MEMBER_RELATIONSHIP',
  'CREATE_MEMBERSHIP_CLAIM',
  'CREATE_PRAYER_REQUEST',
  'DELETE',
  'DELETE_BUDGET_CATEGORY',
  'DELETE_BUDGET_EXCHANGE',
  'DELETE_BUDGET_MONTH',
  'DELETE_CALENDAR_EVENT',
  'DELETE_MEMBER_RELATIONSHIP',
  'DELETE_PRAYER_REQUEST',
  'GRANT_BILLING_EXEMPTION',
  'IMPORT_MANUAL_MEMBERS',
  'INVITE',
  'REMOVE_BUDGET_ROW',
  'REVOKE_BILLING_EXEMPTION',
  'START_SUBSCRIPTION',
  'UPDATE_BUDGET_BASE_CURRENCY',
  'UPDATE_BUDGET_CATEGORY',
  'UPDATE_BUDGET_ENTRY',
  'UPDATE_BUDGET_ENTRY_NOTE',
  'UPDATE_BUDGET_EXCHANGE',
  'UPDATE_BUDGET_OPENING_BALANCE',
  'MEMBERSHIP_CLAIM_CONFLICT',
  'PROMOTE_PLATFORM_ADMIN',
  'PUBLISH',
  'REFRESH_MEMBERSHIP_CLAIM',
  'REJECT',
  'REJECT_MEMBERSHIP_CLAIM',
  'REMOVE_MEMBER',
  'RESEND',
  'RESTORE',
  'RESTORE_MEMBER',
  'RESTORE_PRAYER_REQUEST',
  'REVOKE',
  'REVOKE_MEMBERSHIP_CLAIM',
  'REQUEST_MEMBERSHIP_CLAIM',
  'SUSPEND',
  'UNPUBLISH',
  'UPDATE',
  'UPDATE_CALENDAR_EVENT',
  'UPDATE_MEMBER_PHOTO',
  'UPDATE_MEMBER_PROFILE',
  'UPDATE_ORGANIZATION_LOGO',
  'UPDATE_ORGANIZATION_PROFILE',
  'UPDATE_PRAYER_REQUEST',
  'ARCHIVE_PRAYER_REQUEST',
  'UPDATE_SUBSCRIPTION',
] as const;

const auditActionLabels: Record<(typeof AUDIT_ACTION_KEYS)[number], string> = {
  ACCEPT: 'Invitation accepted',
  ADD_BUDGET_ROW: 'Budget row added',
  AI_TOOL_EXECUTED: 'ChurchFlow AI action',
  APPROVE: 'Request approved',
  APPROVE_MEMBERSHIP_CLAIM: 'Membership claim approved',
  ARCHIVE: 'Organization archived',
  ARCHIVE_MEMBER: 'Member archived',
  CANCEL_SUBSCRIPTION: 'Subscription canceled',
  CHANGE_MEMBER_ROLE: 'Member role changed',
  CONFIRM_CALENDAR_EVENT_IMAGE: 'Calendar image updated',
  CONFIRM_WEBSITE_SECTION_BACKGROUND: 'Website background updated',
  CREATE: 'Created',
  CREATE_BUDGET_CATEGORY: 'Budget category created',
  CREATE_BUDGET_EXCHANGE: 'Currency exchange recorded',
  CREATE_BUDGET_MONTH: 'Budget month created',
  CREATE_CALENDAR_EVENT: 'Calendar event created',
  CREATE_MANUAL_MEMBER: 'Member added',
  CREATE_MEMBER_RELATIONSHIP: 'Relationship added',
  CREATE_MEMBERSHIP_CLAIM: 'Access link created',
  CREATE_PRAYER_REQUEST: 'Prayer request created',
  DELETE: 'Deleted',
  DELETE_BUDGET_CATEGORY: 'Budget category deleted',
  DELETE_BUDGET_EXCHANGE: 'Currency exchange deleted',
  DELETE_BUDGET_MONTH: 'Budget month deleted',
  DELETE_CALENDAR_EVENT: 'Calendar event deleted',
  DELETE_MEMBER_RELATIONSHIP: 'Relationship deleted',
  DELETE_PRAYER_REQUEST: 'Prayer request deleted',
  GRANT_BILLING_EXEMPTION: 'Complimentary access granted',
  IMPORT_MANUAL_MEMBERS: 'Members imported',
  INVITE: 'Invitation sent',
  MEMBERSHIP_CLAIM_CONFLICT: 'Membership claim conflict recorded',
  PROMOTE_PLATFORM_ADMIN: 'Platform admin promoted',
  PUBLISH: 'Published',
  REFRESH_MEMBERSHIP_CLAIM: 'Access link refreshed',
  REJECT: 'Request rejected',
  REJECT_MEMBERSHIP_CLAIM: 'Membership claim rejected',
  REMOVE_BUDGET_ROW: 'Budget row removed',
  REMOVE_MEMBER: 'Member removed',
  RESEND: 'Invitation resent',
  RESTORE: 'Organization restored',
  RESTORE_MEMBER: 'Member restored',
  RESTORE_PRAYER_REQUEST: 'Prayer request restored',
  REVOKE: 'Invitation revoked',
  REVOKE_MEMBERSHIP_CLAIM: 'Membership claim revoked',
  REQUEST_MEMBERSHIP_CLAIM: 'Membership claim requested',
  REVOKE_BILLING_EXEMPTION: 'Complimentary access revoked',
  START_SUBSCRIPTION: 'Subscription started',
  SUSPEND: 'Organization suspended',
  UNPUBLISH: 'Unpublished',
  UPDATE: 'Updated',
  UPDATE_BUDGET_BASE_CURRENCY: 'Budget base currency updated',
  UPDATE_BUDGET_CATEGORY: 'Budget category updated',
  UPDATE_BUDGET_ENTRY: 'Budget cell updated',
  UPDATE_BUDGET_ENTRY_NOTE: 'Budget note updated',
  UPDATE_BUDGET_EXCHANGE: 'Currency exchange updated',
  UPDATE_BUDGET_OPENING_BALANCE: 'Opening balance updated',
  UPDATE_CALENDAR_EVENT: 'Calendar event updated',
  UPDATE_MEMBER_PHOTO: 'Member photo updated',
  UPDATE_MEMBER_PROFILE: 'Member profile updated',
  UPDATE_ORGANIZATION_LOGO: 'Organization logo updated',
  UPDATE_ORGANIZATION_PROFILE: 'Organization details updated',
  UPDATE_PRAYER_REQUEST: 'Prayer request updated',
  ARCHIVE_PRAYER_REQUEST: 'Prayer request archived',
  UPDATE_SUBSCRIPTION: 'Subscription updated',
};

// Generic actions (CREATE, UPDATE, PUBLISH, ...) read better when the label names the record,
// so these entity-specific labels take precedence over the plain action label.
export const AUDIT_ENTITY_ACTION_KEYS = [
  'OrganizationWebsite.PUBLISH',
  'OrganizationWebsite.UNPUBLISH',
  'OrganizationWebsite.UPDATE',
  'WebsitePage.CREATE',
  'WebsitePage.UPDATE',
  'WebsitePage.PUBLISH',
  'WebsitePage.UNPUBLISH',
  'WebsiteSection.DELETE',
] as const;

const auditEntityActionLabels: Record<(typeof AUDIT_ENTITY_ACTION_KEYS)[number], string> = {
  'OrganizationWebsite.PUBLISH': 'Website published',
  'OrganizationWebsite.UNPUBLISH': 'Website unpublished',
  'OrganizationWebsite.UPDATE': 'Website settings updated',
  'WebsitePage.CREATE': 'Website page created',
  'WebsitePage.UPDATE': 'Website page updated',
  'WebsitePage.PUBLISH': 'Website page published',
  'WebsitePage.UNPUBLISH': 'Website page unpublished',
  'WebsiteSection.DELETE': 'Website section deleted',
};

export function createAuditDateFormatter(locale: string, timeZone = 'UTC') {
  return new Intl.DateTimeFormat(locale === 'uk' ? 'uk-UA' : 'en-US', {
    month: '2-digit',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZone,
    timeZoneName: 'short',
  });
}

export interface AuditChangeRow {
  field: string;
  from: string | null;
  to: string | null;
}

// Field-level changes an entry recorded: `changes` on an edit (calendar events, budget cells) and
// `details` on a creation, where every row only has a new value.
export function auditChangeRows(log: AuditLogListItem): {
  kind: 'changes' | 'filledIn';
  rows: AuditChangeRow[];
} | null {
  const changes = changeRows(log.metadata['changes']);
  if (changes.length > 0) return { kind: 'changes', rows: changes };

  const details = changeRows(log.metadata['details']);
  return details.length > 0 ? { kind: 'filledIn', rows: details } : null;
}

function changeRows(value: unknown): AuditChangeRow[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((change: unknown) => {
    if (typeof change !== 'object' || change === null || !('field' in change)) return [];
    const { field } = change;
    if (typeof field !== 'string') return [];
    const from = 'from' in change ? change.from : null;
    const to = 'to' in change ? change.to : null;
    return [{ field, from: auditChangeValue(from), to: auditChangeValue(to) }];
  });
}

function auditChangeValue(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  return typeof value === 'string' ? value : JSON.stringify(value);
}

export function budgetAmountCurrency(field: string): string | undefined {
  return BUDGET_AMOUNT_CURRENCIES[field];
}

export function auditActorName(
  log: AuditLogListItem,
  labels: { system: string; unknownActor: string },
): string {
  return (
    log.actor?.displayName ??
    log.actor?.email ??
    (log.actorUserId ? labels.unknownActor : labels.system)
  );
}

export type MemberMilestoneAuditMetadata = { type: string; change: string };

export function auditActionLabel(
  log: AuditLogListItem,
  labels: {
    actions: Record<string, string>;
    entityActions: Record<string, string>;
    memberMilestoneEvent: (milestone: MemberMilestoneAuditMetadata) => string;
  },
): string {
  if (log.action === MEMBER_MILESTONE_AUDIT_ACTION) {
    const label = labels.memberMilestoneEvent(memberMilestoneAuditMetadata(log.metadata));
    const displayName = log.metadata['displayName'];
    return typeof displayName === 'string' && displayName ? `${label}: ${displayName}` : label;
  }

  const entityAction = `${log.entityType}.${log.action}`;

  return (
    labels.entityActions[entityAction] ??
    auditEntityActionLabels[entityAction as keyof typeof auditEntityActionLabels] ??
    labels.actions[log.action] ??
    auditActionLabels[log.action as keyof typeof auditActionLabels] ??
    log.action.toLowerCase().replaceAll('_', ' ')
  );
}

function memberMilestoneAuditMetadata(
  metadata: Record<string, unknown>,
): MemberMilestoneAuditMetadata {
  const type = metadata['type'];
  const change = metadata['change'];
  return {
    type: typeof type === 'string' ? type : '',
    change: typeof change === 'string' ? change : '',
  };
}

export function auditMetadataSummary(
  log: AuditLogListItem,
  labels: {
    changedFields: (fields: string) => string;
    metadataNoChanges: string;
    metadataRole: (role: string) => string;
    metadataStatus: (status: string) => string;
  },
): string | null {
  if (log.action === MEMBER_MILESTONE_AUDIT_ACTION) {
    return null;
  }

  if (log.entityType === BUDGET_AUDIT_ENTITY_TYPE) {
    return budgetMetadataSummary(log, labels);
  }

  if (log.entityType === ORGANIZATION_GROUP_ENTITY_TYPE) {
    const summary = organizationGroupMetadataSummary(log, labels);
    if (summary) return summary;
  }

  if (log.entityType === WEBSITE_ENTITY_TYPE) {
    const summary = websiteMetadataSummary(log, labels);
    if (summary) return summary;
  }

  if (log.entityType === WEBSITE_PAGE_ENTITY_TYPE) {
    const summary = websitePageMetadataSummary(log, labels);
    if (summary) return summary;
  }

  if (log.entityType === WEBSITE_SECTION_ENTITY_TYPE && typeof log.metadata['type'] === 'string') {
    return log.metadata['type'];
  }

  const changedFields = log.metadata['changedFields'];
  if (Array.isArray(changedFields) && changedFields.length > 0) {
    return labels.changedFields(changedFields.map(String).join(', '));
  }

  const role = log.metadata['role'];
  if (typeof role === 'string') {
    return labels.metadataRole(role);
  }

  const status = log.metadata['status'];
  if (typeof status === 'string') {
    return labels.metadataStatus(status);
  }

  // The section and the record's name are shown with the entry, so the internal entity type
  // would only repeat them.
  return null;
}

function organizationGroupMetadataSummary(
  log: AuditLogListItem,
  labels: { changedFields: (fields: string) => string },
): string | null {
  const name = log.metadata['name'];
  if (typeof name === 'string') return name;

  const addedMembershipIds = log.metadata['addedMembershipIds'];
  if (Array.isArray(addedMembershipIds)) {
    return labels.changedFields(`+${String(addedMembershipIds.length)}`);
  }

  if (typeof log.metadata['removedMembershipId'] === 'string') {
    return labels.changedFields('-1');
  }

  const changedFields = Object.keys(log.metadata).filter((field) => field !== 'membershipId');
  return changedFields.length > 0 ? labels.changedFields(changedFields.join(', ')) : null;
}

function websiteMetadataSummary(
  log: AuditLogListItem,
  labels: { changedFields: (fields: string) => string; metadataNoChanges: string },
): string | null {
  // A settings save that changed nothing is routine, so it is named rather than left to the
  // generic fallback, which would show the internal entity type.
  const changedKeys = log.metadata['changedKeys'];
  if (Array.isArray(changedKeys)) {
    return changedKeys.length > 0
      ? labels.changedFields(changedKeys.map(String).join(', '))
      : labels.metadataNoChanges;
  }

  const templateId = log.metadata['templateId'];
  return typeof templateId === 'string' ? labels.changedFields(`template: ${templateId}`) : null;
}

function websitePageMetadataSummary(
  log: AuditLogListItem,
  labels: { metadataStatus: (status: string) => string },
): string | null {
  const title = log.metadata['title'];
  const slug = log.metadata['slug'];
  if (typeof title !== 'string' || typeof slug !== 'string') return null;

  const status = log.metadata['status'];
  const page = `${title} (/${slug})`;

  return typeof status === 'string' ? `${page} · ${labels.metadataStatus(status)}` : page;
}

function budgetMetadataSummary(
  log: AuditLogListItem,
  labels: { changedFields: (fields: string) => string },
): string {
  const context = budgetContext(log.metadata);
  const changes = log.metadata['changes'];

  if (Array.isArray(changes)) {
    const formatted = changes
      .map(formatBudgetChange)
      .filter((change): change is string => change !== null);

    if (formatted.length > 0) {
      const summary = formatted.join(', ');
      return context ? `${context}: ${summary}` : summary;
    }
  }

  const name = log.metadata['name'];
  const changedFields = log.metadata['changedFields'];

  if (Array.isArray(changedFields) && changedFields.length > 0) {
    const summary = labels.changedFields(changedFields.map(String).join(', '));
    return typeof name === 'string' ? `${name}: ${summary}` : summary;
  }

  if (typeof name === 'string') {
    return context ? `${context}: ${name}` : name;
  }

  return context || log.entityType;
}

function budgetContext(metadata: Record<string, unknown>): string {
  const parts: string[] = [];
  const year = metadata['year'];
  const month = metadata['month'];

  if (typeof year === 'number' && typeof month === 'number') {
    parts.push(`${String(month).padStart(2, '0')}.${year}`);
  }

  const sinceYear = metadata['sinceYear'];
  if (typeof sinceYear === 'number') {
    parts.push(String(sinceYear));
  }

  const categoryName = metadata['categoryName'];
  if (typeof categoryName === 'string') {
    parts.push(categoryName);
  }

  const rowIndex = metadata['rowIndex'];
  if (typeof rowIndex === 'number') {
    parts.push(`#${rowIndex + 1}`);
  }

  return parts.join(' · ');
}

function formatBudgetChange(change: unknown): string | null {
  if (
    typeof change !== 'object' ||
    change === null ||
    !('field' in change) ||
    !('from' in change) ||
    !('to' in change)
  ) {
    return null;
  }

  const { field, from, to } = change;
  if (typeof field !== 'string' || typeof from !== 'string' || typeof to !== 'string') return null;

  return `${BUDGET_AMOUNT_CURRENCIES[field] ?? field} ${from} → ${to}`;
}
