'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

const MENU_LINKS = [
  { label: 'Dashboard', href: '/' },
  { label: 'Branches', href: '/dashboard/branches' },
  { label: 'Consumption', href: '/dashboard/consumption' },
  { label: 'Emissions', href: '/dashboard/emissions' },
  { label: 'Reports', href: '/dashboard/reports' },
];

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6 shadow-sm">
      <div className="flex items-center gap-3">
        <Link href="/" className="flex items-center gap-2 md:hidden">
          <span
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-md bg-brand-600 text-xs font-bold text-white"
          >
            EL
          </span>
          <span className="text-lg font-semibold tracking-tight text-slate-900">
            EcoLedger
          </span>
        </Link>

        <nav className="hidden items-center gap-5 md:flex" aria-label="Header navigation">
          <Link
            href="/"
            className="text-sm font-medium text-slate-700 transition-colors hover:text-brand-700"
          >
            Dashboard
          </Link>
          <Link
            href="/dashboard/branches"
            className="text-sm font-medium text-slate-700 transition-colors hover:text-brand-700"
          >
            Branches
          </Link>
          <Link
            href="/dashboard/consumption"
            className="text-sm font-medium text-slate-700 transition-colors hover:text-brand-700"
          >
            Consumption
          </Link>
        </nav>
      </div>

      <div className="relative" ref={menuRef}>
        <button
          type="button"
          onClick={() => setIsMenuOpen((open) => !open)}
          className="flex items-center gap-2 rounded-md border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          aria-expanded={isMenuOpen}
          aria-controls="user-menu"
          aria-label="Toggle user menu"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
            U
          </span>
          <span className="hidden sm:inline">Account</span>
        </button>

        {isMenuOpen && (
          <div
            id="user-menu"
            className="absolute right-0 z-20 mt-2 w-48 rounded-md border border-slate-200 bg-white p-2 shadow-lg"
          >
            <div className="flex flex-col gap-1">
              {MENU_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMenuOpen(false)}
                  className="rounded-md px-2.5 py-1.5 text-sm text-slate-700 transition-colors hover:bg-brand-50 hover:text-brand-700"
                >
                  {item.label}
                </Link>
              ))}
              <hr className="my-1 border-slate-200" />
              <Link
                href="/login"
                onClick={() => setIsMenuOpen(false)}
                className="rounded-md px-2.5 py-1.5 text-sm text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                Sign out
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
