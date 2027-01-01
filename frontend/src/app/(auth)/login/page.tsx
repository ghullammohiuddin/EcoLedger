'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { apiFetch } from '@/lib/api';
import {
  AlertIcon,
  ApartmentIcon,
  ArrowForwardIcon,
  AuthShell,
  EyeIcon,
  EyeOffIcon,
  FactCheckIcon,
  LeafIcon,
  LockIcon,
  LoginIcon,
  MailIcon,
} from '@/components/shared/auth/auth-shell';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      router.push('/dashboard');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      badge="CARBON & ESG WORKSPACE"
      badgeIcon={<LeafIcon className="h-4 w-4" />}
      monoLabel="FY 2026"
      title="Make Sustainability Measurable."
      description="Access your branches, consumption records, Scope 1/2/3 carbon calculator, supplier assessments, and ESG reports structured around the GHG Protocol scopes."
      asideFooter={
        <>
          <div className="rounded-lg border border-sage-green bg-secondary p-4">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-pale-sage">
                Illustrative Organization Snapshot
              </span>
              <span className="rounded-full bg-primary-container px-2.5 py-0.5 font-mono text-label-md tabular-nums text-on-primary-container">
                -24.8% YoY
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="rounded-md border border-secondary bg-forest-green p-3">
                <div className="font-label text-label-md text-pale-sage">Tracked Emissions</div>
                <div className="mt-0.5 font-mono text-title-lg text-white tabular-nums">
                  14,820 tCO₂e
                </div>
              </div>
              <div className="rounded-md border border-secondary bg-forest-green p-3">
                <div className="font-label text-label-md text-pale-sage">Target Progress</div>
                <div className="mt-0.5 font-mono text-title-lg text-white tabular-nums">
                  84% On Track
                </div>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4 pt-1 font-label text-label-md text-pale-sage">
            <span className="inline-flex items-center gap-1.5">
              <ApartmentIcon className="text-title-md text-sage-green" />
              Branches &amp; Consumption
            </span>
            <span className="inline-flex items-center gap-1.5">
              <FactCheckIcon className="text-title-md text-sage-green" />
              Evidence &amp; Audit
            </span>
          </div>
        </>
      }
      cardBadge="WORKSPACE SIGN IN"
      cardBadgeIcon={<LockIcon className="h-4 w-4" />}
      cardTitle="Welcome back to EcoLedger"
      cardDescription="Sign in with your organization credentials to manage carbon accounting and ESG reporting."
      footerNote={
        <>
          <span className="font-body text-body-md text-on-surface-variant">
            New organization on EcoLedger?
          </span>
          <Link
            href="/register"
            className="inline-flex items-center gap-1 font-label text-label-lg text-forest-green hover:underline"
          >
            Create an Account
            <ArrowForwardIcon className="text-title-md" />
          </Link>
        </>
      }
      secondaryAction={{ label: 'Create Account', href: '/register' }}
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() =>
            setNotice('Single sign-on isn’t enabled in this demo — use email and password.')
          }
          className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-outline-variant bg-warm-ivory px-4 font-label text-label-lg text-charcoal transition-colors hover:bg-pale-sage"
        >
          <MailIcon className="text-title-md text-forest-green" />
          Google Workspace
        </button>
        <button
          type="button"
          onClick={() =>
            setNotice('Single sign-on isn’t enabled in this demo — use email and password.')
          }
          className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-outline-variant bg-warm-ivory px-4 font-label text-label-lg text-charcoal transition-colors hover:bg-pale-sage"
        >
          <LockIcon className="text-title-md text-forest-green" />
          Microsoft Entra ID
        </button>
      </div>

      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-outline-variant" />
        <span className="mx-3 shrink font-label text-label-md uppercase text-on-surface-variant">
          or sign in with email
        </span>
        <div className="flex-grow border-t border-outline-variant" />
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="login-email" className="font-label text-label-lg text-charcoal">
            Email Address
          </label>
          <div className="relative">
            <MailIcon className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-title-md text-on-surface-variant" />
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="elena.vance@northwind-ops.com"
              className="h-12 w-full rounded-md border border-outline-variant bg-warm-ivory pl-11 pr-4 font-body text-body-md text-charcoal placeholder:text-on-surface-variant transition-colors focus:border-forest-green focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-container"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="login-password" className="font-label text-label-lg text-charcoal">
              Password
            </label>
            <Link
              href="/forgot-password"
              className="font-label text-label-md text-forest-green hover:underline"
            >
              Forgot Password?
            </Link>
          </div>
          <div className="relative">
            <LockIcon className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-title-md text-on-surface-variant" />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="h-12 w-full rounded-md border border-outline-variant bg-warm-ivory pl-11 pr-12 font-body text-body-md text-charcoal placeholder:text-on-surface-variant transition-colors focus:border-forest-green focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-container"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label="Toggle password visibility"
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-sm text-on-surface-variant hover:text-forest-green"
            >
              {showPassword ? (
                <EyeOffIcon className="text-title-md" />
              ) : (
                <EyeIcon className="text-title-md" />
              )}
            </button>
          </div>
        </div>

        {error ? (
          <div
            role="alert"
            className="flex items-center gap-2.5 rounded-md border border-sage-green bg-primary-container px-4 py-3 text-on-primary-container"
          >
            <AlertIcon className="text-title-md shrink-0" />
            <span className="font-body text-body-sm font-medium">{error}</span>
          </div>
        ) : null}

        {notice ? (
          <p className="font-body text-body-sm text-on-surface-variant">{notice}</p>
        ) : null}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 font-label text-label-lg text-on-primary transition-colors hover:bg-secondary disabled:opacity-60"
        >
          <LoginIcon className="text-title-md" />
          {loading ? 'Signing in…' : 'Log In'}
        </button>
      </form>
    </AuthShell>
  );
}
