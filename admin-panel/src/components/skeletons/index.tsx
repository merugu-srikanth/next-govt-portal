import React from 'react';
import { useLocation } from 'react-router-dom';
import { DashboardSkeleton, FormSkeleton, ListPageSkeleton, QueueSkeleton, ReportSkeleton, TablePageSkeleton } from './parts';

export * from './parts';
export { Bone } from './Bone';

/** The right skeleton for the address being opened, shown while that page's code downloads. */
export const RouteSkeleton: React.FC = () => {
  const { pathname } = useLocation();
  if (/^\/jobs\/./.test(pathname) || /^\/(marketing|branding|integrations)/.test(pathname)) return <FormSkeleton />;
  if (pathname.startsWith('/dashboard')) return <DashboardSkeleton />;
  if (pathname.startsWith('/approvals')) return <QueueSkeleton />;
  if (pathname.startsWith('/reports')) return <ReportSkeleton />;
  if (pathname.startsWith('/jobs')) return <TablePageSkeleton kpis />;
  if (/^\/(states|subscribers|updates)/.test(pathname)) return <TablePageSkeleton />;
  return <ListPageSkeleton />;
};
