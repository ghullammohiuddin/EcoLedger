'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { apiFetch } from '@/lib/api';
import {
  AlertIcon,
  ArrowForwardIcon,
  AuthShell,
  CheckCircleIcon,
  EyeIcon,
  EyeOffIcon,
  LeafIcon,
  LockIcon,
  MailIcon,
  PersonAddIcon,
} from '@/components/shared/auth/auth-shell';

function passwordScore(value: string): number {
  let score = 0;
  if (value.length >= 8) score++;
  if (/[0-9]/.test(value)) score++;
  if (/[A-Z]/.test(value) || /[^A-Za-z0-9]/.test(value)) score++;
  return score;
}

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: '',
    organizationName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [terms, setTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function update(key: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  const score = passwordScore(form.password);
  const strengthLabel =
    form.password.length === 0
      ? 'Use 8+ chars with numbers'
      : score <= 1
        ? 'Weak password'
        : score === 2
          ? 'Fair password'
          : 'Strong password';

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!form.name || !form.organizationName || !form.email || !form.password) {
      setError('Please complete all required organization and account fields.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match. Please re-enter your confirmation password.');
      return;
    }
    if (!terms) {
      setError('Please accept the Terms of Service and Privacy Policy to continue.');
      return;
    }
    setLoading(true);
    try {
      await apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: form.name,
          organizationName: form.organizationName,
          email: form.email,
          password: form.password,
        }),
      });
      router.push('/verify-email');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      badge="ORGANIZATION ONBOARDING"
      badgeIcon={<LeafIcon className="h-4 w-4" />}
      monoLabel="GHG Scopes"
      title="Start Measuring Your Environmental Footprint."
      description="Set up your organization workspace in minutes and bring branch consumption, carbon calculations, and ESG reporting into one structured ledger."
      asideFooter={
        <div className="rounded-lg border border-sage-green bg-secondary p-5">
          <div className="font-label text-label-md uppercase tracking-wider text-pale-sage">
            Included in Your Workspace
          </div>
          <ul className="mt-3 flex flex-col gap-2.5 font-body text-body-sm text-white">
            <li className="flex items-start gap-2.5">
              <CheckCircleIcon className="text-title-md shrink-0 text-primary-container" />
              <span>Branch setup &amp; electricity, fuel, and water tracking</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircleIcon className="text-title-md shrink-0 text-primary-container" />
              <span>Scope 1, 2 &amp; 3 carbon calculator structured around the GHG Protocol scopes</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircleIcon className="text-title-md shrink-0 text-primary-container" />
              <span>Supplier sustainability assessments &amp; carbon reduction targets</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircleIcon className="text-title-md shrink-0 text-primary-container" />
              <span>Linked evidence, audit trail, and exportable ESG reports</span>
            </li>
          </ul>
        </div>
      }
      cardBadge="CREATE ORGANIZATION ACCOUNT"
      cardBadgeIcon={<PersonAddIcon className="h-4 w-4" />}
      cardTitle="Create your EcoLedger account"
      cardDescription="Register your organization to track branches, calculate emissions, and prepare ESG reports."
      footerNote={
        <>
          <span className="font-body text-body-md text-on-surface-variant">
            Already have an EcoLedger workspace?
          </span>
          <Link
            href="/login"
            className="inline-flex items-center gap-1 font-label text-label-lg text-forest-green hover:underline"
          >
            Sign in instead
            <ArrowForwardIcon className="text-title-md" />
          </Link>
        </>
      }
      secondaryAction={{ label: 'Sign In', href: '/login' }}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="reg-name" className="font-label text-label-lg text-charcoal">
              Full Name
            </label>
            <input
              id="reg-name"
              type="text"
              required
              autoComplete="name"
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              placeholder="Marcus Lindqvist"
              className="h-11 w-full rounded-md border border-outline-variant bg-warm-ivory px-3.5 font-body text-body-md text-charcoal placeholder:text-on-surface-variant transition-colors focus:border-forest-green focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-container"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="reg-org" className="font-label text-label-lg text-charcoal">
              Organization Name
            </label>
            <input
              id="reg-org"
              type="text"
              required
              autoComplete="organization"
              value={form.organizationName}
              onChange={(e) => update('organizationName', e.target.value)}
              placeholder="Northwind Logistics Group"
              className="h-11 w-full rounded-md border border-outline-variant bg-warm-ivory px-3.5 font-body text-body-md text-charcoal placeholder:text-on-surface-variant transition-colors focus:border-forest-green focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-container"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="reg-email" className="font-label text-label-lg text-charcoal">
            Work Email
          </label>
          <div className="relative">
            <MailIcon className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-title-md text-on-surface-variant" />
            <input
              id="reg-email"
              type="email"
              required
              autoComplete="email"
              value={form.email}
              onChange={(e) => update('email', e.target.value)}
              placeholder="m.lindqvist@northwind-ops.com"
              className="h-11 w-full rounded-md border border-outline-variant bg-warm-ivory pl-11 pr-4 font-body text-body-md text-charcoal placeholder:text-on-surface-variant transition-colors focus:border-forest-green focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-container"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="reg-password" className="font-label text-label-lg text-charcoal">
              Password
            </label>
            <div className="relative">
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="new-password"
                value={form.password}
                onChange={(e) => update('password', e.target.value)}
                placeholder="Minimum 8 characters"
                className="h-11 w-full rounded-md border border-outline-variant bg-warm-ivory pl-3.5 pr-10 font-body text-body-md text-charcoal placeholder:text-on-surface-variant transition-colors focus:border-forest-green focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-container"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label="Toggle password visibility"
                className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-sm text-on-surface-variant hover:text-forest-green"
              >
                {showPassword ? (
                  <EyeOffIcon className="text-title-md" />
                ) : (
                  <EyeIcon className="text-title-md" />
                )}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="reg-confirm" className="font-label text-label-lg text-charcoal">
              Confirm Password
            </label>
            <input
              id="reg-confirm"
              type="password"
              required
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={(e) => update('confirmPassword', e.target.value)}
              placeholder="Re-enter password"
              className="h-11 w-full rounded-md border border-outline-variant bg-warm-ivory px-3.5 font-body text-body-md text-charcoal placeholder:text-on-surface-variant transition-colors focus:border-forest-green focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-container"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="grid flex-1 grid-cols-3 gap-1.5">
            <div
              className={`h-1.5 rounded-full ${
                score <= 1 && form.password
                  ? 'bg-soft-sand'
                  : form.password.length === 0
                    ? 'bg-pale-sage'
                    : 'bg-forest-green'
              }`}
            />
            <div
              className={`h-1.5 rounded-full ${
                score >= 2 ? 'bg-sage-green' : 'bg-pale-sage'
              }`}
            />
            <div
              className={`h-1.5 rounded-full ${
                score === 3 ? 'bg-forest-green' : 'bg-pale-sage'
              }`}
            />
          </div>
          <span className="font-label text-label-md text-on-surface-variant">{strengthLabel}</span>
        </div>

        <label className="flex cursor-pointer items-start gap-2.5 pt-1">
          <input
            id="reg-terms"
            type="checkbox"
            checked={terms}
            onChange={(e) => setTerms(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded-sm border-outline text-forest-green focus:ring-forest-green"
          />
          <span className="font-body text-body-sm text-on-surface-variant">
            I agree to the EcoLedger Terms of Service and Privacy Policy for processing organization
            sustainability data.
          </span>
        </label>

        {error ? (
          <div
            role="alert"
            className="flex items-center gap-2.5 rounded-md border border-sage-green bg-primary-container px-4 py-3 text-on-primary-container"
          >
            <AlertIcon className="text-title-md shrink-0" />
            <span className="font-body text-body-sm font-medium">{error}</span>
          </div>
        ) : null}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 font-label text-label-lg text-on-primary transition-colors hover:bg-secondary disabled:opacity-60"
        >
          <ArrowForwardIcon className="text-title-md" />
          {loading ? 'Creating…' : 'Create Organization Account'}
        </button>
      </form>
    </AuthShell>
  );
}
