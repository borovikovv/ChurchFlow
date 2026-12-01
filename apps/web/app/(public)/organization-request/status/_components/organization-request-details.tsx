import type { OrganizationRequestStatusItem } from '@churchflow/shared';

export function OrganizationRequestDetails({
  request,
}: {
  request: OrganizationRequestStatusItem;
}) {
  if (request.status === 'PENDING') {
    return <span className="text-[var(--muted)]">Waiting for platform review</span>;
  }

  if (request.status === 'REJECTED') {
    return (
      <span className="text-[var(--muted)]">
        {request.rejectionReason ?? 'The request was rejected.'}
      </span>
    );
  }

  if (request.status === 'APPROVED') {
    return <span className="text-[var(--muted)]">Approved and ready to open.</span>;
  }

  if (request.status === 'EXPIRED') {
    return <span className="text-[var(--muted)]">Expired request. You can submit it again.</span>;
  }

  return null;
}
