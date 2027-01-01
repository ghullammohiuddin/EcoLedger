'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

type HeaderProps = {
  title?: string;
  onMenuClick?: () => void;
};

export function Header({ title = 'Welcome Back!', onMenuClick }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="border-b border-outline-variant bg-warm-ivory px-gutter-md py-4 lg:px-gutter-xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open navigation menu"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-outline-variant bg-white text-charcoal transition-colors hover:bg-pale-sage lg:hidden"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-5 w-5" aria-hidden="true">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-headline text-headline-md text-forest-green">{title}</h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-primary-container px-2.5 py-0.5 font-label text-label-md text-on-primary-container">
                Sample UI Data
              </span>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-body text-body-sm text-on-surface-variant">
              <span className="font-medium text-charcoal">EcoLedger Organization</span>
              <span aria-hidden="true">•</span>
              <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap">
          <div className="relative w-full sm:w-64">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
            <input
              type="search"
              aria-label="Search branches, reports, or evidence"
              placeholder="Search branches, reports..."
              className="h-10 w-full rounded-full border border-outline-variant bg-white pl-9 pr-4 font-body text-body-sm text-charcoal placeholder:text-on-surface-variant transition-colors focus:border-forest-green focus:outline-none focus:ring-2 focus:ring-primary-container"
            />
          </div>

          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setNotifOpen((v) => !v)}
              aria-label="Notifications"
              aria-expanded={notifOpen}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-outline-variant bg-white text-charcoal transition-colors hover:bg-pale-sage"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-5 w-5" aria-hidden="true">
                <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
              </svg>
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-forest-green font-label text-label-md tabular-nums text-white">
                3
              </span>
            </button>

            {notifOpen ? (
              <div className="absolute right-0 z-40 mt-2 flex w-80 flex-col gap-3 rounded-lg border border-outline-variant bg-white p-4 shadow-xl">
                <div className="flex items-center justify-between border-b border-outline-variant pb-2">
                  <span className="font-title text-title-md text-charcoal">Notifications</span>
                  <span className="font-label text-label-md text-forest-green">3 unread</span>
                </div>
                <div className="flex flex-col gap-2.5 font-body text-body-sm">
                  <div className="rounded-md bg-warm-ivory p-2.5">
                    <p className="font-medium text-charcoal">Monthly emissions calculation completed</p>
                    <p className="mt-0.5 text-on-surface-variant">Dec 27, 2026 • Scope 1/2/3 updated</p>
                  </div>
                  <div className="rounded-md bg-warm-ivory p-2.5">
                    <p className="font-medium text-charcoal">Rhine Cold Storage flagged for review</p>
                    <p className="mt-0.5 text-on-surface-variant">Dec 25, 2026 • Energy variance +4.1%</p>
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setIsMenuOpen((v) => !v)}
              aria-expanded={isMenuOpen}
              aria-controls="user-menu"
              aria-label="Toggle user menu"
              className="flex items-center gap-2 rounded-md border border-outline-variant px-3 py-1.5 text-sm font-medium text-charcoal transition-colors hover:bg-pale-sage"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary-container text-xs font-semibold text-on-primary-container">
                U
              </span>
              <span className="hidden sm:inline">Account</span>
            </button>

            {isMenuOpen ? (
              <div
                id="user-menu"
                className="absolute right-0 z-20 mt-2 w-48 rounded-md border border-outline-variant bg-white p-2 shadow-lg"
              >
                <div className="flex flex-col gap-1">
                  <Link
                    href="/"
                    onClick={() => setIsMenuOpen(false)}
                    className="rounded-md px-2.5 py-1.5 text-sm text-charcoal transition-colors hover:bg-pale-sage hover:text-forest-green"
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/dashboard/branches"
                    onClick={() => setIsMenuOpen(false)}
                    className="rounded-md px-2.5 py-1.5 text-sm text-charcoal transition-colors hover:bg-pale-sage hover:text-forest-green"
                  >
                    Branches
                  </Link>
                  <Link
                    href="/dashboard/consumption"
                    onClick={() => setIsMenuOpen(false)}
                    className="rounded-md px-2.5 py-1.5 text-sm text-charcoal transition-colors hover:bg-pale-sage hover:text-forest-green"
                  >
                    Consumption
                  </Link>
                  <hr className="my-1 border-outline-variant" />
                  <Link
                    href="/login"
                    onClick={() => setIsMenuOpen(false)}
                    className="rounded-md px-2.5 py-1.5 text-sm text-on-surface-variant transition-colors hover:bg-pale-sage hover:text-error"
                  >
                    Sign out
                  </Link>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}
