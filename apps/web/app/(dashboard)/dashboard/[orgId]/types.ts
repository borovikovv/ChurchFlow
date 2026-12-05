import type { AuditLogListItem } from '@churchflow/shared';

export type OrganizationRole = 'OWNER' | 'ADMIN' | 'MEMBER' | 'VIEWER';

export interface HomeOrganization {
  id: string;
  name: string;
  slug: string;
  status: string;
  description: string | null;
  logoAssetId: string | null;
  logoUrl: string | null;
}

export interface OrganizationHomeApiResponse {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  status: string;
  website: { logoAssetId: string | null } | null;
}

export type HomeTab = 'overview' | 'activity';

// The activity tab's filter and search come from the URL; the first page is loaded on the server.
export interface HomeAuditState {
  entityType: string | null;
  search: string;
  items: AuditLogListItem[] | undefined;
  nextCursor: string | null;
}
