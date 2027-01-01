import type { ReactNode } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { DashboardShell } from '@/components/shared/layout/dashboard-shell';
import type { DashboardRole } from '@/lib/dashboard-nav';

type LayoutProps = {
  children?: ReactNode;
  title?: string;
  description?: string;
  role?: DashboardRole;
};

export default async function Layout({
  children,
  title = 'EcoLedger',
  description = 'Carbon Footprint & Sustainability Management',
  role,
}: LayoutProps) {
  const cookieStore = await cookies();
  const token = cookieStore.get('accessToken')?.value;
  if (!token) {
    redirect('/login');
  }

  return (
    <DashboardShell title={title} description={description} role={role}>
      {children}
    </DashboardShell>
  );
}

export { Layout };