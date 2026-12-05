import { notFound } from 'next/navigation';
import { apiFetch } from '@/api/client';
import {
  getOrganizationAccessState,
  isOrganizationAdminRole,
  isOrganizationOwnerRole,
} from '@/features/organizations/server/access';
import { listAuditLogsQuerySchema, type SubscriptionSummary } from '@churchflow/shared';
import { loadAuditLogsAction } from './actions';
import { ACTIVITY_TAB } from './_components/audit-logs-section';
import { OrganizationHomeManager } from './_components/organization-home-manager';
import type { OrganizationHomeApiResponse } from './types';

export default async function OrganizationDashboardPage({
  params,
  searchParams,
}: {
  params: Promise<{ orgId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ orgId }, query] = await Promise.all([params, searchParams]);
  const access = await getOrganizationAccessState();
  const membershipOrganization = access.organizations.find(
    (organization) => organization.id === orgId,
  );
  const adminOrganization =
    !membershipOrganization && access.isPlatformAdmin
      ? await apiFetch<OrganizationHomeApiResponse>(`/admin/organizations/${orgId}`)
      : null;

  if (!membershipOrganization && !adminOrganization?.ok) {
    notFound();
  }

  const organization =
    membershipOrganization ?? (adminOrganization?.ok ? adminOrganization.data : null);
  const organizationRole = membershipOrganization?.role ?? null;

  if (!organization) {
    notFound();
  }

  const logoAssetId = organization.website?.logoAssetId ?? null;
  const canManage = organizationRole !== null && isOrganizationAdminRole(organizationRole);
  // Billing is narrower than the rest of what an administrator manages: the API answers these
  // routes for the owner and for platform admins only, so anyone else shown the section would
  // meet a 403 behind every button in it.
  const canManageBilling = organizationRole !== null && isOrganizationOwnerRole(organizationRole);
  // The activity log is its own tab, for the administrators who may read it.
  const activeTab =
    canManage && firstParam(query['tab']) === ACTIVITY_TAB ? 'activity' : 'overview';
  // The filter and search come from the URL, so they go through the API's own query schema; an
  // invalid value falls back to the unfiltered feed instead of reaching the API.
  const auditQuery = listAuditLogsQuerySchema.safeParse({
    entityType: firstParam(query['type']),
    search: firstParam(query['search']),
  });
  const auditEntityType = auditQuery.success ? (auditQuery.data.entityType ?? null) : null;
  const auditSearch = auditQuery.success ? (auditQuery.data.search ?? '') : '';
  const [logoUrlResult, auditResult, billingResult] = await Promise.all([
    logoAssetId
      ? apiFetch<{ url: string }>(`/organizations/${organization.id}/media/${logoAssetId}/read-url`)
      : Promise.resolve(null),
    activeTab === 'activity'
      ? loadAuditLogsAction({
          organizationId: organization.id,
          entityType: auditEntityType,
          search: auditSearch,
        })
      : Promise.resolve(null),
    canManageBilling && activeTab === 'overview'
      ? apiFetch<SubscriptionSummary>(`/organizations/${organization.id}/billing`)
      : Promise.resolve(null),
  ]);
  const logoUrl = logoUrlResult?.ok ? logoUrlResult.data.url : null;
  const auditPage = auditResult?.ok ? auditResult.page : null;

  return (
    <OrganizationHomeManager
      organization={{
        id: organization.id,
        name: organization.name,
        slug: organization.slug,
        status: organization.status,
        description: organization.description,
        logoAssetId,
        logoUrl,
      }}
      organizationRole={organizationRole}
      canManageBilling={canManageBilling}
      activeTab={activeTab}
      audit={{
        entityType: auditEntityType,
        search: auditSearch,
        items: auditPage?.items,
        nextCursor: auditPage?.nextCursor ?? null,
      }}
      subscription={billingResult?.ok ? billingResult.data : null}
      subscriptionError={billingResult && !billingResult.ok ? billingResult.error.message : null}
    />
  );
}

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}
