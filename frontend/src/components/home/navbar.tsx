'use client';

import { useState } from 'react';
import { NAV_LINKS } from './home-data';
import { EcoLedgerLogoMark, HomeIcon } from './home-icons';
import { useHomeToast } from './home-toast';

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { showToast } = useHomeToast();

  const handleRequestDemo = () => {
    setMobileMenuOpen(false);
    showToast('Audit demo request prepared for your sustainability team.');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-outline-variant bg-warm-ivory">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-gutter-lg px-gutter-md lg:px-page-margin">
        {/* Left: EcoLedger Logo */}
        <a href="#top" className="flex shrink-0 items-center gap-gutter-sm">
          <span className="flex h-10 w-10 items-center justify-center rounded-eco-md bg-forest-green text-white">
            <EcoLedgerLogoMark className="h-6 w-6" />
          </span>
          <span className="font-headline text-headline-md tracking-tight text-charcoal">
            EcoLedger
          </span>
        </a>

        {/* Center: Primary Navigation Links (Desktop) */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-gutter-xl md:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="font-label text-label-lg text-on-surface-variant transition-colors duration-state-change hover:text-forest-green"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right: Actions */}
        <div className="flex shrink-0 items-center gap-gutter-sm">
          <a
            href="/login"
            className="hidden h-10 items-center justify-center rounded-full border border-outline-variant bg-white px-4 font-label text-label-lg text-forest-green transition-colors duration-state-change hover:bg-pale-sage sm:inline-flex"
          >
            Sign In
          </a>
          <a
            href="/register"
            className="hidden h-10 items-center justify-center gap-2 rounded-full bg-forest-green px-5 font-label text-label-lg text-white transition-colors duration-state-change ease-state-change hover:bg-secondary sm:inline-flex"
          >
            Get Started
          </a>
          <a
            href="#analytics"
            className="hidden h-10 items-center justify-center rounded-full px-4 font-label text-label-lg text-forest-green transition-colors duration-state-change hover:bg-pale-sage sm:inline-flex"
          >
            Live Demo
          </a>
          <button
            type="button"
            onClick={handleRequestDemo}
            className="hidden h-10 items-center justify-center gap-2 rounded-full bg-forest-green px-5 font-label text-label-lg text-white transition-colors duration-state-change ease-state-change hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green focus-visible:ring-offset-2 sm:inline-flex"
          >
            <span>Request Audit Demo</span>
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-eco-md border border-outline-variant bg-white text-charcoal transition-colors duration-state-change hover:bg-pale-sage md:hidden"
          >
            <HomeIcon name={mobileMenuOpen ? 'close' : 'menu'} className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile Navigation"
          className="border-t border-outline-variant bg-warm-ivory px-gutter-md py-4 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-eco-md px-3 py-2.5 font-label text-label-lg text-on-surface-variant transition-colors duration-state-change hover:bg-pale-sage hover:text-forest-green"
              >
                {link.label}
              </a>
            ))}
          </div>
          <div className="mt-4 flex flex-col gap-2 border-t border-outline-variant pt-4 sm:hidden">
            <a
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex items-center justify-center rounded-full border border-outline-variant bg-white px-4 py-2 font-label text-label-lg text-forest-green transition-colors hover:bg-pale-sage"
            >
              Sign In
            </a>
            <a
              href="/register"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-forest-green px-5 py-2.5 font-label text-label-lg text-white transition-colors hover:bg-secondary"
            >
              Get Started
            </a>
            <a
              href="#analytics"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex h-10 items-center justify-center rounded-full border border-forest-green bg-white px-4 font-label text-label-lg text-forest-green transition-colors duration-state-change hover:bg-pale-sage"
            >
              Live Demo
            </a>
            <button
              type="button"
              onClick={handleRequestDemo}
              className="inline-flex h-10 items-center justify-center rounded-full bg-forest-green px-5 font-label text-label-lg text-white transition-colors duration-state-change hover:bg-secondary"
            >
              Request Audit Demo
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
