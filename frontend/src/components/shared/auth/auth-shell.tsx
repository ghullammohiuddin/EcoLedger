import Link from 'next/link';
import type { ReactNode } from 'react';
import { EcoLedgerLogoMark } from '@/components/home/home-icons';

type IconProps = { className?: string };

export function LeafIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 20C4 10.5 10.5 4 20 4c0 9.5-6.5 16-16 16Z" />
      <path d="M4 20L14 10" />
    </svg>
  );
}

export function LockIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="4" y="10" width="16" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

export function PersonAddIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="10" cy="8" r="3.5" />
      <path d="M3 20c0-3.9 3.1-6 7-6s7 2.1 7 6" />
      <path d="M17 8v5M14.5 10.5h5" />
    </svg>
  );
}

export function MailIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 7l9 6 9-6" />
    </svg>
  );
}

export function EyeIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" />
      <circle cx="12" cy="12" r="2.5" />
    </svg>
  );
}

export function EyeOffIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M2 12s3.5-6 10-6c1.5 0 2.9.4 4.1 1M22 12s-3.5 6-10 6c-1.5 0-2.9-.4-4.1-1" />
      <path d="M3 3l18 18" />
    </svg>
  );
}

export function CheckCircleIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12l3 3 5-6" />
    </svg>
  );
}

export function ArrowForwardIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 12h15M14 6l6 6-6 6" />
    </svg>
  );
}

export function ArrowBackIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M20 12H5M10 6l-6 6 6 6" />
    </svg>
  );
}

export function LoginIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M14 3h5v18h-5" />
      <path d="M10 8l-5 4 5 4M5 12h12" />
    </svg>
  );
}

export function AlertIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v5M12 16.5v.5" />
    </svg>
  );
}

export function ApartmentIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 21V4h16v17" />
      <path d="M8 21v-5h4v5M4 9h16" />
    </svg>
  );
}

export function FactCheckIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M5 5h14v14H5z" />
      <path d="M8 12l3 3 5-6" />
    </svg>
  );
}

interface AuthShellProps {
  badge: string;
  badgeIcon: ReactNode;
  monoLabel: string;
  title: string;
  description: string;
  asideFooter?: ReactNode;
  cardBadge: string;
  cardBadgeIcon: ReactNode;
  cardTitle: string;
  cardDescription: string;
  footerNote: ReactNode;
  secondaryAction: { label: string; href: string };
  children: ReactNode;
}

export function AuthShell({
  badge,
  badgeIcon,
  monoLabel,
  title,
  description,
  asideFooter,
  cardBadge,
  cardBadgeIcon,
  cardTitle,
  cardDescription,
  footerNote,
  secondaryAction,
  children,
}: AuthShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-pale-sage text-charcoal antialiased">
      <header className="border-b border-outline-variant bg-warm-ivory">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-gutter-sm px-gutter-md lg:gap-gutter-lg lg:px-page-margin">
          <Link href="/" className="flex shrink-0 items-center gap-gutter-sm">
            <span className="flex h-10 w-10 items-center justify-center rounded-md bg-forest-green text-white">
              <EcoLedgerLogoMark className="h-6 w-6" />
            </span>
            <span className="font-headline text-headline-md tracking-tight text-charcoal">
              EcoLedger
            </span>
          </Link>

          <div className="flex items-center gap-gutter-sm">
            <Link
              href="/"
              className="hidden h-10 items-center justify-center gap-1.5 rounded-full px-4 font-label text-label-lg text-on-surface-variant transition-colors hover:bg-pale-sage hover:text-forest-green sm:inline-flex"
            >
              <ArrowBackIcon className="text-title-md" />
              Back to Home
            </Link>
            <Link
              href={secondaryAction.href}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-primary bg-surface-container-low px-5 font-label text-label-lg text-primary transition-colors hover:bg-pale-sage"
            >
              {secondaryAction.label}
            </Link>
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center py-10 lg:py-16">
        <div className="mx-auto w-full max-w-7xl px-gutter-md lg:px-page-margin">
          <div className="grid grid-cols-1 items-stretch gap-gutter-xl lg:grid-cols-12">
            <aside className="flex flex-col justify-between gap-6 rounded-xl bg-forest-green p-6 text-white shadow-lg sm:p-8 lg:col-span-5">
              <div className="flex flex-col gap-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full border border-sage-green bg-secondary px-3 py-1 font-label text-label-md text-pale-sage">
                    {badgeIcon}
                    {badge}
                  </span>
                  <span className="font-mono text-label-md text-pale-sage">{monoLabel}</span>
                </div>
                <div>
                  <h2 className="font-display text-headline-lg-mobile text-white md:text-headline-lg">
                    {title}
                  </h2>
                  <p className="mt-2 font-body text-body-md text-pale-sage">{description}</p>
                </div>
              </div>
              {asideFooter ? <div className="flex flex-col gap-3">{asideFooter}</div> : null}
            </aside>

            <section className="flex flex-col justify-center rounded-xl border border-outline-variant bg-white p-6 shadow-lg sm:p-10 lg:col-span-7">
              <div className="mx-auto flex w-full max-w-lg flex-col gap-6">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-container px-3 py-1 font-label text-label-md text-on-primary-container">
                    {cardBadgeIcon}
                    {cardBadge}
                  </span>
                  <h1 className="mt-3 font-display text-display-lg-mobile text-forest-green md:text-display-lg">
                    {cardTitle}
                  </h1>
                  <p className="mt-1.5 font-body text-body-md text-on-surface-variant">
                    {cardDescription}
                  </p>
                </div>
                {children}
              </div>
            </section>
          </div>
        </div>
      </main>

      <footer className="border-t border-outline-variant bg-warm-ivory py-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-gutter-md text-body-sm text-on-surface-variant sm:flex-row lg:px-page-margin">
          <span>© 2026 EcoLedger Technologies. Structured around the GHG Protocol scopes.</span>
          <div className="flex items-center gap-5">
            <Link href="/about" className="hover:text-forest-green">
              Methodology
            </Link>
            <Link href="/reports" className="hover:text-forest-green">
              ESG Reports
            </Link>
            <Link href="/services" className="hover:text-forest-green">
              Services
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}