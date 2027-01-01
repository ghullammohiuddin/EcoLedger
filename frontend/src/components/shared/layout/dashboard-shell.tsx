'use client';

import type { ReactNode } from 'react';
import { useState } from 'react';
import { Header } from '@/components/shared/layout/header';
import { Sidebar } from '@/components/shared/layout/sidebar';
import type { DashboardRole } from '@/lib/dashboard-nav';

type DashboardShellProps = {
  title?: string;
  description?: string;
  role?: DashboardRole;
  children?: ReactNode;
};

export function DashboardShell({
  title = 'EcoLedger',
  description = 'Carbon Footprint & Sustainability Management',
  role,
  children,
}: DashboardShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-pale-sage text-charcoal antialiased">
      <Sidebar role={role} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header title={title} onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 px-6 py-6">
          <div className="mb-6">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{title}</h1>
            <p className="mt-1 text-sm text-slate-600">{description}</p>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
