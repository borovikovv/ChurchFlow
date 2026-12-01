'use client';

import Link from 'next/link';
import { ButtonLink } from '@/components/ui/button';
import { CardList } from '@/components/ui/card-list';
import { StatusBadge } from '@/components/ui/status-badge';
import { formatIsoDate } from '@/lib/format-date';
import { OrganizationRequestActions } from './organization-request-actions';
import { OrganizationRequestDetails } from './organization-request-details';
import type { OrganizationRequestStatusListProps } from './organization-request-status-list.types';

export function OrganizationRequestStatusCardList({
  requests,
  hasPendingRequest,
  onResubmitted,
  onDeleted,
  onNotificationResult,
}: OrganizationRequestStatusListProps) {
  return (
    <CardList
      data={requests}
      emptyMessage="No organization requests yet."
      getCardKey={(request) => request.id}
      renderCard={(request) => (
        <>
          <div className="flex min-w-0 items-start justify-between gap-2">
            <div className="grid min-w-0 gap-1">
              {request.status === 'APPROVED' && request.createdOrganization ? (
                <Link
                  className="font-bold break-words text-[var(--foreground)] hover:text-[var(--accent)] hover:underline"
                  href={`/dashboard/${request.createdOrganization.id}`}
                >
                  {request.organizationName}
                </Link>
              ) : (
                <strong className="break-words">{request.organizationName}</strong>
              )}
              <span className="text-sm text-[var(--muted)]">
                Submitted {formatIsoDate(request.createdAt)}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <StatusBadge status={request.status} />
              {request.status === 'PENDING' ||
              request.status === 'APPROVED' ||
              request.status === 'EXPIRED' ? (
                <OrganizationRequestActions
                  hasPendingRequest={hasPendingRequest}
                  onDeleted={onDeleted}
                  onNotificationResult={onNotificationResult}
                  onResubmitted={onResubmitted}
                  request={request}
                />
              ) : null}
            </div>
          </div>
          <div className="text-sm">
            <OrganizationRequestDetails request={request} />
          </div>
          {request.status === 'APPROVED' && request.createdOrganization ? (
            <ButtonLink href={`/dashboard/${request.createdOrganization.id}`}>
              Open organization
            </ButtonLink>
          ) : null}
        </>
      )}
    />
  );
}
