import type { OrganizationRequestStatusItem } from '@churchflow/shared';

export interface OrganizationRequestStatusListProps {
  requests: OrganizationRequestStatusItem[];
  hasPendingRequest: boolean;
  onResubmitted: (request: OrganizationRequestStatusItem) => void;
  onDeleted: (requestId: string) => void;
  onNotificationResult: (message: { tone: 'success' | 'warning'; text: string } | null) => void;
}
