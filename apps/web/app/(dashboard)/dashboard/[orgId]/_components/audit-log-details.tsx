'use client';

import { useTranslations } from 'next-intl';
import type { AuditLogListItem } from '@churchflow/shared';
import { auditChangeRows, budgetAmountCurrency, type AuditChangeRow } from './audit-log-formatting';

const DATE_FIELDS = new Set(['startsAt', 'endsAt']);
const BOOLEAN_FIELDS = new Set(['allDay', 'taskCompleted', 'hasCommunion']);
const SERVICE_ROLE_PREFIX = 'serviceRole.';

// Readable names for the fields an entry recorded changes to.
export function useAuditFieldLabel() {
  const t = useTranslations('home');
  const notificationsT = useTranslations('notifications');

  return (field: string): string => {
    if (field.startsWith(SERVICE_ROLE_PREFIX)) {
      const key = `serviceRoles.${field.slice(SERVICE_ROLE_PREFIX.length)}`;
      return notificationsT.has(key) ? notificationsT(key) : field;
    }
    const key = `auditFields.${field}`;
    return t.has(key) ? t(key) : (budgetAmountCurrency(field) ?? field);
  };
}

// The expanded part of one activity log entry: who, when, which record, and what changed.
export function AuditLogDetails({
  log,
  actionLabel,
  actorName,
  dateFormatter,
  summary,
}: {
  log: AuditLogListItem;
  actionLabel: string;
  actorName: string;
  dateFormatter: Intl.DateTimeFormat;
  summary: string | null;
}) {
  const t = useTranslations('home');
  const calendarT = useTranslations('calendar');
  const fieldLabel = useAuditFieldLabel();
  const changeRows = auditChangeRows(log);
  const entityTypeKey = `auditEntityTypes.${log.entityType}`;
  const sectionLabel = t.has(entityTypeKey) ? t(entityTypeKey) : log.entityType;

  function translated(key: string, value: string): string {
    return calendarT.has(key) ? calendarT(key) : value;
  }

  function fieldValue(field: string, value: string | null): string {
    if (value === null || value === '') return t('auditValueEmpty');
    if (DATE_FIELDS.has(field)) {
      const date = new Date(value);
      return Number.isNaN(date.getTime()) ? value : dateFormatter.format(date);
    }
    if (BOOLEAN_FIELDS.has(field)) return value === 'true' ? t('yes') : t('no');
    if (field === 'type') return translated(`eventTypes.${value}`, value);
    if (field === 'reminder') return translated(`reminders.${value}`, value);
    if (field === 'repeatPeriod') return translated(`repeatPeriods.${value}`, value);
    return value;
  }

  function changeText(row: AuditChangeRow): string {
    if (changeRows?.kind === 'filledIn') return fieldValue(row.field, row.to);
    // Description and image changes are recorded without their content.
    if (row.from === null && row.to === null) return t('auditValueChanged');
    return `${fieldValue(row.field, row.from)} → ${fieldValue(row.field, row.to)}`;
  }

  return (
    <div className="grid gap-3 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--surface-subtle)] p-3 text-sm">
      <dl className="m-0 grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1">
        <dt className="text-[var(--muted)]">{t('auditDetailsAction')}</dt>
        <dd className="m-0">{actionLabel}</dd>
        <dt className="text-[var(--muted)]">{t('auditDetailsWho')}</dt>
        <dd className="m-0 break-words">
          {actorName}
          {log.actor?.email && log.actor.email !== actorName ? (
            <span className="text-[var(--muted)]"> · {log.actor.email}</span>
          ) : null}
        </dd>
        <dt className="text-[var(--muted)]">{t('auditDetailsWhen')}</dt>
        <dd className="m-0">
          <time dateTime={log.createdAt}>{dateFormatter.format(new Date(log.createdAt))}</time>
        </dd>
        <dt className="text-[var(--muted)]">{t('auditDetailsSection')}</dt>
        <dd className="m-0">{sectionLabel}</dd>
        {log.entityLabel ? (
          <>
            <dt className="text-[var(--muted)]">{t('auditDetailsRecord')}</dt>
            <dd className="m-0 break-words">{log.entityLabel}</dd>
          </>
        ) : null}
        {summary && !changeRows ? (
          <>
            <dt className="text-[var(--muted)]">{t('auditDetailsSummary')}</dt>
            <dd className="m-0 break-words">{summary}</dd>
          </>
        ) : null}
      </dl>
      {changeRows ? (
        <div className="grid gap-1">
          <p className="m-0 font-semibold">
            {changeRows.kind === 'changes' ? t('auditDetailsChanges') : t('auditDetailsFilledIn')}
          </p>
          <ul className="m-0 grid gap-1 pl-0">
            {changeRows.rows.map((row) => (
              <li className="list-none break-words" key={row.field}>
                <span className="text-[var(--muted)]">{fieldLabel(row.field)}:</span>{' '}
                {changeText(row)}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
