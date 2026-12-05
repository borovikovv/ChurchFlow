'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import type { SubscriptionSummary } from '@churchflow/shared';
import { StatusBadge } from '@/components/ui/status-badge';
import type { HomeAuditState, HomeOrganization, HomeTab, OrganizationRole } from '../types';
import { AuditLogsSection } from './audit-logs-section';
import { BillingSection } from './billing-section';
import { EditOrganizationDialog } from './edit-organization-dialog';
import { OrganizationHomeTabs } from './organization-home-tabs';
import { OrganizationLogo } from './organization-logo';

interface OrganizationHomeManagerProps {
  organization: HomeOrganization;
  organizationRole: OrganizationRole | null;
  canManageBilling: boolean;
  activeTab: HomeTab;
  audit: HomeAuditState;
  subscription: SubscriptionSummary | null;
  subscriptionError: string | null;
}

export function OrganizationHomeManager({
  organization,
  organizationRole,
  canManageBilling,
  activeTab,
  audit,
  subscription,
  subscriptionError,
}: OrganizationHomeManagerProps) {
  const t = useTranslations('home');
  const [currentOrganization, setCurrentOrganization] = useState(organization);
  const canManage = organizationRole === 'OWNER' || organizationRole === 'ADMIN';

  return (
    <div className="stack gap-10">
      <div className="stack">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <OrganizationLogo name={currentOrganization.name} url={currentOrganization.logoUrl} />
            <div className="min-w-0">
              <h1 className="m-0">{t('title')}</h1>
              <p className="m-0 text-[var(--muted)]">{t('description')}</p>
            </div>
          </div>
          {canManage ? (
            <EditOrganizationDialog
              canEditSlug={organizationRole === 'OWNER'}
              organization={currentOrganization}
              onUpdated={setCurrentOrganization}
            />
          ) : null}
        </div>
        {canManage ? (
          <OrganizationHomeTabs activeTab={activeTab} organizationId={currentOrganization.id} />
        ) : null}
        {activeTab === 'overview' ? (
          <dl className="details">
            <dt>{t('name')}</dt>
            <dd>{currentOrganization.name}</dd>
            <dt>{t('slug')}</dt>
            <dd>{currentOrganization.slug}</dd>
            <dt>{t('status')}</dt>
            <dd>
              <StatusBadge status={currentOrganization.status} />
            </dd>
            <dt>{t('organizationDescription')}</dt>
            <dd>{currentOrganization.description ?? t('noDescription')}</dd>
            {organizationRole ? (
              <>
                <dt>{t('yourRole')}</dt>
                <dd>
                  <StatusBadge status={organizationRole} />
                </dd>
              </>
            ) : null}
          </dl>
        ) : null}
      </div>

      {canManageBilling && activeTab === 'overview' ? (
        <BillingSection
          loadError={subscriptionError}
          organizationId={currentOrganization.id}
          subscription={subscription}
        />
      ) : null}

      {canManage && activeTab === 'activity' ? (
        <AuditLogsSection
          organizationId={currentOrganization.id}
          canReadBudgetHistory={organizationRole === 'OWNER'}
          entityType={audit.entityType}
          search={audit.search}
          initialItems={audit.items}
          initialNextCursor={audit.nextCursor}
        />
      ) : null}
    </div>
  );
}
