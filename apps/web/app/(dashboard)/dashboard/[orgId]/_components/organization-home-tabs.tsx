'use client';

import { useTranslations } from 'next-intl';
import { Tabs } from '@/components/ui/tabs';
import { organizationHomeRoute } from '@/features/organizations/routes';
import type { HomeTab } from '../types';
import { ACTIVITY_TAB } from './audit-logs-section';

export function OrganizationHomeTabs({
  activeTab,
  organizationId,
}: {
  activeTab: HomeTab;
  organizationId: string;
}) {
  const t = useTranslations('home');
  const homeRoute = organizationHomeRoute(organizationId);

  return (
    <Tabs
      label={t('tabsLabel')}
      items={[
        { label: t('tabOverview'), href: homeRoute, active: activeTab === 'overview' },
        {
          label: t('tabActivity'),
          href: `${homeRoute}?tab=${ACTIVITY_TAB}`,
          active: activeTab === 'activity',
        },
      ]}
    />
  );
}
