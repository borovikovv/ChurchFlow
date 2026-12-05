import { AUDIT_LOG_RETENTION_YEARS } from '@churchflow/shared';

// Financial history is kept beyond the activity log's retention: budget entries are the only
// change history of the budget, and subscription entries (billing exemptions included) are the
// only record of who granted complimentary access and why.
export const AUDIT_RETENTION_EXEMPT_ENTITY_TYPES = ['Budget', 'Subscription'] as const;

export const AUDIT_RETENTION_BATCH_SIZE = 5_000;

export const AUDIT_RETENTION_MAX_BATCHES = 200;

// Calendar years rather than a day count, so "older than 2 years" means the same date two years
// back, leap days included. 29 February rolls forward to 1 March.
export function resolveAuditLogRetentionCutoff(
  now: Date,
  retentionYears: number = AUDIT_LOG_RETENTION_YEARS,
): Date {
  const cutoff = new Date(now.getTime());
  cutoff.setUTCFullYear(cutoff.getUTCFullYear() - retentionYears);
  return cutoff;
}
