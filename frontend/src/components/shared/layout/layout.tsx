import type { ReactNode } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { Header } from '@/components/shared/layout/header';
import { Sidebar } from '@/components/shared/layout/sidebar';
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
  // Dashboard routes require an authenticated session (accessToken cookie).
  const cookieStore = await cookies();
  const token = cookieStore.get('accessToken')?.value;
  if (!token) {
    redirect('/login');
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 antialiased">
      <div className="flex min-h-screen">
        <Sidebar role={role} />
        <div className="flex min-w-0 flex-1 flex-col">
          <Header />
          <main className="flex-1 px-6 py-6">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                {title}
              </h1>
              <p className="mt-1 text-sm text-slate-600">{description}</p>
            </div>
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}

export { Layout };
