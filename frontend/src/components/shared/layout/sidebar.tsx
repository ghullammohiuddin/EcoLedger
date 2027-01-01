'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { EcoLedgerLogoMark } from '@/components/home/home-icons';
import { navItemsForRole, type DashboardRole } from '@/lib/dashboard-nav';

type SidebarProps = {
  role?: DashboardRole;
  open?: boolean;
  onClose?: () => void;
};

function NavIcon({ label }: { label: string }) {
  const cls = 'h-5 w-5 shrink-0';
  switch (label) {
    case 'Dashboard':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className={cls} aria-hidden="true">
          <rect x="3" y="3" width="7" height="9" rx="1.5" />
          <rect x="14" y="3" width="7" height="5" rx="1.5" />
          <rect x="14" y="12" width="7" height="9" rx="1.5" />
          <rect x="3" y="16" width="7" height="5" rx="1.5" />
        </svg>
      );
    case 'Branches':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className={cls} aria-hidden="true">
          <path d="M4 21V4h16v17" />
          <path d="M8 21v-5h4v5M4 9h16" />
        </svg>
      );
    case 'Departments':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className={cls} aria-hidden="true">
          <circle cx="9" cy="8" r="3" />
          <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
          <circle cx="17" cy="9" r="2.5" />
        </svg>
      );
    case 'Consumption':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className={cls} aria-hidden="true">
          <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8Z" />
        </svg>
      );
    case 'Calculator':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className={cls} aria-hidden="true">
          <rect x="4" y="3" width="16" height="18" rx="2" />
          <rect x="7" y="6" width="10" height="3" rx="0.5" />
          <path d="M8 13h2M14 13h2M8 17h2M14 17h2" />
        </svg>
      );
    case 'Emission Factors':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className={cls} aria-hidden="true">
          <path d="M12 3c-4.5 0-8 3.5-8 8 0 5.5 8 10 8 10s8-4.5 8-10c0-4.5-3.5-8-8-8Z" />
          <path d="M12 7v6M12 12l3-2" />
        </svg>
      );
    case 'Emissions':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className={cls} aria-hidden="true">
          <path d="M3 17l6-6 4 4 8-8" />
          <path d="M17 7h4v4" />
        </svg>
      );
    case 'Targets':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className={cls} aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="5" />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" />
        </svg>
      );
    case 'Reports':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className={cls} aria-hidden="true">
          <path d="M6 3h9l5 5v13H6z" />
          <path d="M15 3v5h5M9 13h8M9 17h5" />
        </svg>
      );
    case 'Suppliers':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className={cls} aria-hidden="true">
          <path d="M3 9l9-6 9 6v11H3z" />
          <path d="M9 20v-6h6v6" />
        </svg>
      );
    case 'Assessments':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className={cls} aria-hidden="true">
          <path d="M5 5h14v14H5z" />
          <path d="M8 12l3 3 5-6" />
        </svg>
      );
    case 'Evidence':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className={cls} aria-hidden="true">
          <path d="M12 3l8 4v5c0 5-3.5 9-8 9s-8-4-8-9V7l8-4Z" />
          <path d="M9 12l2 2 4-4" />
        </svg>
      );
    case 'Audit':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className={cls} aria-hidden="true">
          <path d="M4 21V4" />
          <path d="M4 4h12l-2 4 2 4H4" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className={cls} aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
        </svg>
      );
  }
}

export function Sidebar({ role, open = false, onClose }: SidebarProps) {
  const pathname = usePathname();
  const items = navItemsForRole(role);

  const linkClasses = (isActive: boolean) =>
    `flex items-center gap-3 rounded-md px-3.5 py-2.5 font-label text-label-lg transition-colors duration-state-change ${
      isActive
        ? 'bg-forest-green text-white'
        : 'text-on-surface-variant hover:bg-pale-sage hover:text-forest-green'
    }`;

  const isActiveFor = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      {open ? (
        <div
          className="fixed inset-0 z-40 bg-charcoal/40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      ) : null}

      <aside
        aria-label="Dashboard Navigation"
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col justify-between border-r border-outline-variant bg-warm-ivory transition-transform duration-surface-enter ease-surface-enter lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col">
          <div className="flex h-20 items-center justify-between gap-2 border-b border-outline-variant px-6">
            <Link href="/" className="flex items-center gap-gutter-sm">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-forest-green text-white">
                <EcoLedgerLogoMark className="h-5 w-5" />
              </span>
              <span className="font-headline text-headline-md tracking-tight text-charcoal">
                EcoLedger
              </span>
            </Link>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation"
              className="flex h-8 w-8 items-center justify-center rounded-full text-on-surface-variant hover:bg-pale-sage lg:hidden"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-5 w-5" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          <nav className="flex flex-col gap-1 p-4" aria-label="Main modules">
            {items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={linkClasses(isActiveFor(item.href))}
              >
                <NavIcon label={item.label} />
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex flex-col gap-1 border-t border-outline-variant p-4">
          <Link
            href="/dashboard/organization-admin"
            onClick={onClose}
            className="flex items-center gap-3 rounded-md px-3.5 py-2.5 font-label text-label-lg text-on-surface-variant transition-colors hover:bg-pale-sage hover:text-forest-green"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-5 w-5 shrink-0" aria-hidden="true">
              <circle cx="12" cy="8" r="3.5" />
              <path d="M5 20c0-3.9 3.1-6 7-6s7 2.1 7 6" />
            </svg>
            <span>Settings</span>
          </Link>
          <Link
            href="/about"
            onClick={onClose}
            className="flex items-center gap-3 rounded-md px-3.5 py-2.5 font-label text-label-lg text-on-surface-variant transition-colors hover:bg-pale-sage hover:text-forest-green"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-5 w-5 shrink-0" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 11v5M12 8v.5" />
            </svg>
            <span>Help &amp; Support</span>
          </Link>
          <Link
            href="/login"
            onClick={onClose}
            className="flex items-center gap-3 rounded-md px-3.5 py-2.5 font-label text-label-lg text-on-surface-variant transition-colors hover:bg-pale-sage hover:text-error"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-5 w-5 shrink-0" aria-hidden="true">
              <path d="M14 3h5v18h-5" />
              <path d="M10 8l-5 4 5 4M5 12h12" />
            </svg>
            <span>Logout</span>
          </Link>
        </div>
      </aside>
    </>
  );
}
