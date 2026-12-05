'use client';

import { useEffect, useState } from 'react';
import type { Route } from 'next';
import { usePathname, useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { useInfiniteQuery } from '@tanstack/react-query';
import {
  AUDIT_ENTITY_TYPES,
  AUDIT_LOG_RETENTION_YEARS,
  BUDGET_AUDIT_ENTITY_TYPE,
} from '@churchflow/shared';
import type { AuditLogListItem, AuditLogsPage } from '@churchflow/shared';
import { toast } from 'react-toastify';
import { Button } from '@/components/ui/button';
import { FormSelect } from '@/components/forms/form-select';
import { QuerySearchInput } from '@/components/forms/query-search-input';
import { queryHref } from '@/lib/query-href';
import { loadAuditLogsAction } from '../actions';
import { AuditLogDetails, useAuditFieldLabel } from './audit-log-details';
import {
  AUDIT_ACTION_KEYS,
  AUDIT_ENTITY_ACTION_KEYS,
  MEMBER_MILESTONE_AUDIT_ACTION,
  auditActionLabel,
  auditActorName,
  auditChangeRows,
  createAuditDateFormatter,
  auditMetadataSummary,
  type MemberMilestoneAuditMetadata,
} from './audit-log-formatting';

const ALL_ENTITY_TYPES = 'ALL';

export const ACTIVITY_TAB = 'activity';

export function AuditLogsSection({
  organizationId,
  canReadBudgetHistory,
  entityType: selectedEntityType,
  search,
  initialItems,
  initialNextCursor,
}: {
  organizationId: string;
  canReadBudgetHistory: boolean;
  entityType: string | null;
  search: string;
  initialItems: AuditLogListItem[] | undefined;
  initialNextCursor: string | null;
}) {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations('home');
  const errorsT = useTranslations('errors');
  const auditActionLabels = {
    actions: Object.fromEntries(
      AUDIT_ACTION_KEYS.map((action) => [action, t(`auditActions.${action}`)]),
    ),
    entityActions: Object.fromEntries(
      AUDIT_ENTITY_ACTION_KEYS.map((key) => [key, t(`auditEntityActions.${key}`)]),
    ),
    memberMilestoneEvent: (milestone: MemberMilestoneAuditMetadata) =>
      t(`auditActions.${MEMBER_MILESTONE_AUDIT_ACTION}`, milestone),
  };
  // The server renders times in UTC; once in the browser they switch to the reader's own zone.
  const [timeZone, setTimeZone] = useState('UTC');
  useEffect(() => {
    setTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC');
  }, []);
  const auditDateFormatter = createAuditDateFormatter(locale, timeZone);
  const entityType = selectedEntityType ?? ALL_ENTITY_TYPES;
  const fieldLabel = useAuditFieldLabel();
  const [openLogId, setOpenLogId] = useState<string | null>(null);

  function changeEntityType(value: string) {
    router.replace(
      queryHref(
        pathname,
        { tab: ACTIVITY_TAB, search },
        'type',
        value === ALL_ENTITY_TYPES ? '' : value,
      ) as Route,
    );
  }
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetching,
    isError,
    isFetchNextPageError,
    refetch,
  } = useInfiniteQuery({
    queryKey: ['audit-logs', organizationId, canReadBudgetHistory, entityType, search],
    queryFn: async ({ pageParam }) => {
      const result = await loadAuditLogsAction({
        organizationId,
        cursor: pageParam,
        entityType: entityType === ALL_ENTITY_TYPES ? null : entityType,
        search,
      });
      if (!result.ok) {
        throw new Error(result.error);
      }

      return result.page;
    },
    // The server loaded the first page for the same filter and search, from the URL.
    ...(initialItems !== undefined
      ? {
          initialData: {
            pages: [{ items: initialItems, nextCursor: initialNextCursor }],
            pageParams: [null],
          },
        }
      : {}),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage: AuditLogsPage) => lastPage.nextCursor ?? undefined,
    staleTime: 60_000,
  });

  async function loadMore() {
    const result = await fetchNextPage();
    if (result.isError) {
      toast.error(result.error.message);
    }
  }

  const items = data?.pages.flatMap((page) => page.items) ?? [];
  // A failed next page is reported by the toast next to the button; the banner is for a feed that
  // could not load at all.
  const feedFailed = isError && !isFetchNextPageError;
  const entityTypes = AUDIT_ENTITY_TYPES.filter(
    (type) => canReadBudgetHistory || type !== BUDGET_AUDIT_ENTITY_TYPE,
  );

  return (
    <section className="grid gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="grid gap-1">
          <h2 className="m-0 text-xl">{t('auditLogs')}</h2>
          <p className="m-0 text-[var(--muted)]">{t('auditLogsDescription')}</p>
          <p className="m-0 text-xs text-[var(--muted)]">
            {t('auditRetentionNote', { years: AUDIT_LOG_RETENTION_YEARS })}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <QuerySearchInput
          className="md:max-w-sm"
          label={t('auditSearchLabel')}
          placeholder={t('auditSearchPlaceholder')}
          preserveParams={{
            tab: ACTIVITY_TAB,
            type: entityType === ALL_ENTITY_TYPES ? undefined : entityType,
          }}
          search={search}
        />
        <div className="w-56">
          <FormSelect
            label={t('auditEntityTypeFilter')}
            value={entityType}
            onChange={(event) => changeEntityType(event.currentTarget.value)}
          >
            <option value={ALL_ENTITY_TYPES}>{t('auditEntityTypes.ALL')}</option>
            {entityTypes.map((type) => (
              <option key={type} value={type}>
                {t(`auditEntityTypes.${type}`)}
              </option>
            ))}
          </FormSelect>
        </div>
      </div>
      {feedFailed ? (
        <div className="grid justify-items-start gap-2">
          <p role="alert" className="m-0 text-[var(--danger)]">
            {t('auditLogsLoadFailed')}
          </p>
          <Button
            type="button"
            variant="secondary"
            onClick={() => void refetch()}
            disabled={isFetching}
          >
            {isFetching ? t('loading') : errorsT('retry')}
          </Button>
        </div>
      ) : null}
      {items.length > 0 ? (
        <ol className="m-0 grid gap-0 pl-0">
          {items.map((log) => {
            const changeRows = auditChangeRows(log);
            // Budget entries already summarise their amounts; the rest list the changed fields.
            const changeSummary =
              changeRows?.kind === 'changes' && log.entityType !== BUDGET_AUDIT_ENTITY_TYPE
                ? t('changedFields', {
                    fields: changeRows.rows.map((row) => fieldLabel(row.field)).join(', '),
                  })
                : null;
            const metadataSummary =
              changeSummary ??
              auditMetadataSummary(log, {
                changedFields: (fields) => t('changedFields', { fields }),
                metadataNoChanges: t('metadataNoChanges'),
                metadataRole: (role) => t('metadataRole', { role }),
                metadataStatus: (status) => t('metadataStatus', { status }),
              });

            const actionLabel = auditActionLabel(log, auditActionLabels);
            const actorName = auditActorName(log, {
              system: t('system'),
              unknownActor: t('unknownActor'),
            });
            const isOpen = openLogId === log.id;
            const detailsId = `audit-log-${log.id}`;

            return (
              <li className="grid grid-cols-[24px_1fr] gap-3 pb-4" key={log.id}>
                <div className="flex flex-col items-center justify-center">
                  <span className="pt-1.5 h-3 w-3 rounded-full border-[3px] border-[var(--accent)] bg-[var(--surface)]" />
                  <span className="h-full w-px bg-[var(--line)]" />
                </div>
                <div className="grid min-w-0 gap-1">
                  <button
                    aria-controls={detailsId}
                    aria-expanded={isOpen}
                    className="m-0 grid cursor-pointer gap-1 rounded-[var(--radius)] border-0 bg-transparent p-0 text-left text-[var(--foreground)] shadow-none hover:bg-transparent focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                    onClick={() => setOpenLogId(isOpen ? null : log.id)}
                    type="button"
                  >
                    <span className="text-sm">
                      {actionLabel}
                      {log.entityLabel ? (
                        <>
                          {': '}
                          <span className="font-semibold">{log.entityLabel}</span>
                        </>
                      ) : null}{' '}
                      {t('by')} <strong className="text-[var(--accent)]">{actorName}</strong>
                    </span>
                    <span className="text-xs text-[var(--muted)]">
                      <time dateTime={log.createdAt}>
                        {auditDateFormatter.format(new Date(log.createdAt))}
                      </time>
                      {' · '}
                      <span className="underline">{t('auditDetailsToggle')}</span>
                    </span>
                    {metadataSummary && !isOpen ? (
                      <span className="text-xs text-[var(--muted)]">{metadataSummary}</span>
                    ) : null}
                  </button>
                  {isOpen ? (
                    <div id={detailsId}>
                      <AuditLogDetails
                        actionLabel={actionLabel}
                        actorName={actorName}
                        dateFormatter={auditDateFormatter}
                        log={log}
                        summary={metadataSummary}
                      />
                    </div>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>
      ) : !feedFailed ? (
        <p className="m-0 text-[var(--muted)]">
          {isFetching ? t('loading') : search ? t('noAuditLogsFound') : t('noAuditLogs')}
        </p>
      ) : null}
      {hasNextPage ? (
        <div>
          <Button type="button" onClick={loadMore} disabled={isFetching}>
            {isFetchingNextPage ? t('loading') : t('loadMore')}
          </Button>
        </div>
      ) : null}
    </section>
  );
}
