'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { EcoLedgerLogoMark, HomeIcon } from '@/components/home/home-icons';
import { cn } from '@/lib/utils';

const PUBLIC_NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Services', href: '/services' },
  { label: 'Reports', href: '/reports' },
  { label: 'Initiatives', href: '/initiatives' },
  { label: 'Assessment', href: '/assessment' },
  { label: 'Contact', href: '/contact' },
];

export function PublicHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-outline-variant bg-warm-ivory">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-gutter-lg px-gutter-md lg:px-page-margin">
        <Link href="/" className="flex shrink-0 items-center gap-gutter-sm">
          <span className="flex h-10 w-10 items-center justify-center rounded-eco-md bg-forest-green text-white">
            <EcoLedgerLogoMark className="h-6 w-6" />
          </span>
          <span className="font-headline text-headline-md tracking-tight text-charcoal">
            EcoLedger
          </span>
        </Link>

        <nav aria-label="Public navigation" className="hidden items-center gap-6 md:flex">
          {PUBLIC_NAV_LINKS.map((link) => {
            const isActive =
              link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'font-label text-label-lg transition-colors duration-state-change',
                  isActive
                    ? 'text-forest-green underline decoration-2 underline-offset-8'
                    : 'text-on-surface-variant hover:text-forest-green'
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/login"
            className="hidden h-10 items-center justify-center rounded-full px-4 font-label text-label-lg text-forest-green transition-colors duration-state-change hover:bg-pale-sage sm:inline-flex"
          >
            Sign In
          </Link>
          <Link
            href="/inquiry"
            className="hidden h-10 items-center justify-center rounded-full bg-forest-green px-5 font-label text-label-lg text-white transition-colors duration-state-change hover:bg-secondary sm:inline-flex"
          >
            Business Inquiry
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="public-mobile-nav"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-eco-md border border-outline-variant bg-white text-charcoal md:hidden"
          >
            <HomeIcon name={mobileOpen ? 'close' : 'menu'} className="h-5 w-5" />
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <nav
          id="public-mobile-nav"
          aria-label="Mobile navigation"
          className="border-t border-outline-variant bg-warm-ivory px-gutter-md py-4 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {PUBLIC_NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-eco-md px-3 py-2.5 font-label text-label-lg text-on-surface-variant hover:bg-pale-sage hover:text-forest-green"
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="mt-4 flex flex-col gap-2 border-t border-outline-variant pt-4 sm:hidden">
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="inline-flex h-10 items-center justify-center rounded-full border border-forest-green bg-white px-4 font-label text-label-lg text-forest-green"
            >
              Sign In
            </Link>
            <Link
              href="/inquiry"
              onClick={() => setMobileOpen(false)}
              className="inline-flex h-10 items-center justify-center rounded-full bg-forest-green px-5 font-label text-label-lg text-white"
            >
              Business Inquiry
            </Link>
          </div>
        </nav>
      ) : null}
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="border-t border-secondary bg-forest-green py-12 text-white">
      <div className="mx-auto max-w-7xl px-gutter-md lg:px-page-margin">
        <div className="grid grid-cols-1 gap-gutter-xl border-b border-secondary pb-8 md:grid-cols-12">
          <div className="flex flex-col gap-3 md:col-span-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-eco-md bg-pale-sage font-metric text-label-lg text-forest-green">
                EL
              </span>
              <span className="font-headline text-headline-md text-white">EcoLedger</span>
            </div>
            <p className="max-w-sm font-body text-body-md text-pale-sage">
              Environmental intelligence and carbon accounting software structured around the GHG
              Protocol scopes.
            </p>
          </div>

          <div className="flex flex-col gap-2 md:col-span-2">
            <h4 className="font-label text-label-lg text-white">Explore</h4>
            <Link href="/about" className="font-body text-body-sm text-pale-sage hover:text-white">
              About Us
            </Link>
            <Link
              href="/services"
              className="font-body text-body-sm text-pale-sage hover:text-white"
            >
              Services
            </Link>
            <Link
              href="/initiatives"
              className="font-body text-body-sm text-pale-sage hover:text-white"
            >
              Initiatives & Targets
            </Link>
            <Link
              href="/reports"
              className="font-body text-body-sm text-pale-sage hover:text-white"
            >
              ESG Reports
            </Link>
          </div>

          <div className="flex flex-col gap-2 md:col-span-3">
            <h4 className="font-label text-label-lg text-white">Get Started</h4>
            <Link
              href="/assessment"
              className="font-body text-body-sm text-pale-sage hover:text-white"
            >
              Sustainability Assessment
            </Link>
            <Link
              href="/inquiry"
              className="font-body text-body-sm text-pale-sage hover:text-white"
            >
              Business Inquiry
            </Link>
            <Link
              href="/contact"
              className="font-body text-body-sm text-pale-sage hover:text-white"
            >
              Contact Us
            </Link>
          </div>

          <div className="flex flex-col gap-2 md:col-span-2">
            <h4 className="font-label text-label-lg text-white">Platform</h4>
            <Link href="/login" className="font-body text-body-sm text-pale-sage hover:text-white">
              Sign In
            </Link>
            <Link
              href="/register"
              className="font-body text-body-sm text-pale-sage hover:text-white"
            >
              Register
            </Link>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 pt-6 font-body text-body-sm text-pale-sage sm:flex-row">
          <span>© 2026 EcoLedger Technologies. Structured around the GHG Protocol scopes.</span>
          <span className="font-label text-label-md text-pale-sage">
            Make Sustainability Measurable.
          </span>
        </div>
      </div>
    </footer>
  );
}

export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-warm-ivory font-body text-charcoal antialiased">
      <PublicHeader />
      <main className="flex-1">{children}</main>
      <PublicFooter />
    </div>
  );
}
