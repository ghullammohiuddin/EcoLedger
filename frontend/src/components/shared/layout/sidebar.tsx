'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';

type Role =
  | 'PLATFORM_ADMIN'
  | 'ORG_ADMIN'
  | 'SUSTAINABILITY_MANAGER'
  | 'DEPT_MANAGER'
  | 'SUPPLIER'
  | 'AUDITOR';

interface NavItem {
  label: string;
  short: string;
  href: string;
  roles: Role[];
}

const ALL_ROLES: Role[] = [
  'PLATFORM_ADMIN',
  'ORG_ADMIN',
  'SUSTAINABILITY_MANAGER',
  'DEPT_MANAGER',
  'SUPPLIER',
  'AUDITOR',
];

// Roles allowed to view branches and departments (see permissions table in PROJECT_CONTEXT.md).
const VIEW_ROLES: Role[] = ['ORG_ADMIN', 'SUSTAINABILITY_MANAGER', 'DEPT_MANAGER', 'AUDITOR'];

// Roles allowed to manage emission factors (global defaults / overrides).
const FACTOR_MANAGE_ROLES: Role[] = [
  'PLATFORM_ADMIN',
  'ORG_ADMIN',
  'SUSTAINABILITY_MANAGER',
  'DEPT_MANAGER',
  'AUDITOR',
];

const NAVIGATION_ITEMS: NavItem[] = [
  { label: 'Dashboard', short: 'D', href: '/', roles: ALL_ROLES },
  { label: 'Branches', short: 'B', href: '/dashboard/branches', roles: VIEW_ROLES },
  { label: 'Departments', short: 'Dp', href: '/dashboard/departments', roles: VIEW_ROLES },
  { label: 'Consumption', short: 'C', href: '/dashboard/consumption', roles: VIEW_ROLES },
  { label: 'Calculator', short: 'Cal', href: '/dashboard/calculator', roles: ALL_ROLES },
  { label: 'Emission Factors', short: 'EF', href: '/dashboard/emission-factors', roles: FACTOR_MANAGE_ROLES },
];

export function Sidebar() {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [userRole, setUserRole] = useState<Role | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadUser() {
      try {
        const payload = await apiFetch<{
          id: string;
          email: string;
          role: Role;
          organizationId: string | null;
        }>('/auth/me');
        if (!cancelled) setUserRole(payload.data.role);
      } catch {
        // Leave userRole null; no links are shown until the role is known.
      }
    }

    loadUser();
    return () => {
      cancelled = true;
    };
  }, []);

  const visibleItems = userRole
    ? NAVIGATION_ITEMS.filter((item) => item.roles.includes(userRole))
    : [];

  return (
    <aside
      className={`hidden min-h-screen flex-col border-r border-slate-200 bg-white p-3 transition-all duration-200 md:flex ${
        isCollapsed ? 'w-16' : 'w-64'
      }`}
    >
      <div className="mb-6 flex h-10 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 overflow-hidden">
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-600 text-xs font-bold text-white"
          >
            EL
          </span>
          {!isCollapsed && (
            <span className="truncate text-base font-semibold tracking-tight text-slate-900">
              EcoLedger
            </span>
          )}
        </Link>

        <button
          type="button"
          onClick={() => setIsCollapsed((collapsed) => !collapsed)}
          className="rounded-md px-1.5 py-1 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? '>>' : '<<'}
        </button>
      </div>

      <nav className="flex flex-1 flex-col gap-1" aria-label="Sidebar navigation">
        {visibleItems.map((item) => {
          const isActive =
            item.href === '/'
              ? pathname === '/'
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              title={isCollapsed ? item.label : undefined}
              className={`flex items-center rounded-md px-2.5 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
              } ${isCollapsed ? 'justify-center' : ''}`}
            >
              {isCollapsed ? item.short : item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
