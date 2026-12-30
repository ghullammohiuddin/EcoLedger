import type { Metadata } from 'next';
import Link from 'next/link';
import { HomeIcon } from '@/components/home/home-icons';
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui';

export const metadata: Metadata = {
  title: 'Initiatives & Targets — EcoLedger',
  description:
    'Explore corporate ESG profiles, sustainability initiatives, and environmental targets that track verified progress toward reduction goals.',
  alternates: { canonical: '/initiatives' },
  openGraph: {
    title: 'Initiatives & Targets — EcoLedger',
    description:
      'Explore corporate ESG profiles, sustainability initiatives, and environmental targets that track verified progress toward reduction goals.',
    url: '/initiatives',
  },
};

const INITIATIVES = [
  {
    icon: 'account_tree' as const,
    tag: 'ESG Profile',
    title: 'Corporate ESG Profile',
    description:
      'A single public profile per organization that summarizes its scope coverage, branch structure, and verified reporting status.',
    highlights: ['Branch-level scope coverage', 'Verified data only', 'Public profile page'],
  },
  {
    icon: 'trending_down' as const,
    tag: 'Targets',
    title: 'Environmental Targets',
    description:
      'Define baseline years, metrics, reduction percentages, and deadlines. Target progress is calculated from verified records only.',
    highlights: ['Org or branch scoped', 'Verified-only progress', 'Deadline monitoring'],
  },
  {
    icon: 'local_shipping' as const,
    tag: 'Value Chain',
    title: 'Supplier Sustainability',
    description:
      'Invite suppliers to submit environmental assessments so the organization profile reflects the whole value chain.',
    highlights: ['Guided questionnaires', 'Scored review history', 'Self-submission'],
  },
  {
    icon: 'verified_user' as const,
    tag: 'Assurance',
    title: 'Auditor Verification',
    description:
      'Attach evidence to records and route them through an independent auditor approval queue before anything counts as progress.',
    highlights: ['Evidence attachments', 'Approve / reject with notes', 'Full audit trail'],
  },
];

const TARGETS = [
  {
    icon: 'co2' as const,
    metric: 'Scope 1 + 2 emissions',
    baseline: 'Sample (demo data): 100,000 kgCO2e',
    reduction: '−15% by 2027 (sample value)',
    deadline: 'Deadline: end of Q3 2027 (demo)',
  },
  {
    icon: 'bolt' as const,
    metric: 'Electricity consumption',
    baseline: 'Sample (demo data): 12,000 kWh',
    reduction: '−20% by 2027 (sample value)',
    deadline: 'Deadline: end of Q2 2027 (demo)',
  },
  {
    icon: 'water_drop' as const,
    metric: 'Water consumption',
    baseline: 'Sample (demo data): 8,000 m³',
    reduction: '−10% by 2027 (sample value)',
    deadline: 'Deadline: end of Q4 2026 (demo)',
  },
];

export default function InitiativesPage() {
  return (
    <>
      <section className="border-b border-outline-variant bg-pale-sage py-16 lg:py-24">
        <div className="mx-auto max-w-5xl px-gutter-md text-center lg:px-page-margin">
          <Badge className="mb-4 border border-sage-green bg-white text-forest-green">
            Initiatives & Targets
          </Badge>
          <h1 className="font-display text-display-xl-mobile text-forest-green md:text-display-xl">
            Corporate ESG Profiles, Targets and Initiatives.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl font-body text-body-lg text-charcoal">
            See how organizations structure their environmental targets and the initiatives
            EcoLedger helps them deliver across branches, suppliers and verification.
          </p>
        </div>
      </section>

      <section className="border-b border-outline-variant bg-warm-ivory py-16">
        <div className="mx-auto max-w-7xl px-gutter-md lg:px-page-margin">
          <div className="mb-10 max-w-2xl">
            <h2 className="font-display text-display-lg-mobile text-forest-green md:text-display-lg">
              What We Support
            </h2>
            <p className="mt-2 font-body text-body-md text-charcoal">
              Four building blocks every organization can adopt from one shared platform.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-gutter-lg md:grid-cols-2 lg:grid-cols-4">
            {INITIATIVES.map((initiative) => (
              <Card
                key={initiative.title}
                className="flex flex-col border-outline-variant bg-white transition-all duration-card-hover hover:-translate-y-1 hover:border-forest-green"
              >
                <CardHeader>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="flex h-11 w-11 items-center justify-center rounded-eco-md bg-pale-sage text-forest-green">
                      <HomeIcon name={initiative.icon} className="h-5 w-5" />
                    </span>
                    <Badge variant="secondary" className="bg-warm-ivory text-forest-green">
                      {initiative.tag}
                    </Badge>
                  </div>
                  <CardTitle className="font-title text-charcoal">{initiative.title}</CardTitle>
                  <CardDescription className="text-on-surface-variant">
                    {initiative.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="mt-auto">
                  <ul className="space-y-1.5 border-t border-outline-variant pt-4 font-body text-body-sm text-charcoal">
                    {initiative.highlights.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <HomeIcon name="check_circle" className="h-4 w-4 shrink-0 text-success" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-outline-variant bg-pale-sage py-16">
        <div className="mx-auto max-w-7xl px-gutter-md lg:px-page-margin">
          <div className="mb-10 max-w-2xl">
            <h2 className="font-display text-display-lg-mobile text-forest-green md:text-display-lg">
              Sample Targets (demo data)
            </h2>
            <p className="mt-2 font-body text-body-md text-charcoal">
              Progress is tracked from verified records only. These numbers are clearly labelled
              as sample (demo data) and are not real emission figures.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-gutter-lg md:grid-cols-3">
            {TARGETS.map((target) => (
              <Card key={target.metric} className="border-outline-variant bg-white">
                <CardHeader>
                  <div className="mb-2 flex items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-eco-md bg-pale-sage text-forest-green">
                      <HomeIcon name={target.icon} className="h-5 w-5" />
                    </span>
                    <CardTitle className="font-title text-charcoal">{target.metric}</CardTitle>
                  </div>
                  <CardDescription className="text-on-surface-variant">
                    {target.baseline}
                  </CardDescription>
                  <CardDescription className="text-on-surface-variant">
                    {target.reduction}
                  </CardDescription>
                  <CardDescription className="text-on-surface-variant">{target.deadline}</CardDescription>
                </CardHeader>
                <CardContent />
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-warm-ivory py-16">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-6 px-gutter-md text-center lg:px-page-margin">
          <h2 className="font-display text-display-lg-mobile text-forest-green md:text-display-lg">
            Turn targets into verified progress.
          </h2>
          <p className="font-body text-body-md text-charcoal">
            Register, record consumption, verify evidence, then watch targets move on verified
            data only.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/assessment"
              className="inline-flex h-11 items-center justify-center rounded-full bg-forest-green px-6 font-label text-label-lg text-white transition-colors hover:bg-secondary"
            >
              Take Assessment
            </Link>
            <Link
              href="/inquiry"
              className="inline-flex h-11 items-center justify-center rounded-full border border-forest-green bg-white px-6 font-label text-label-lg text-forest-green transition-colors hover:bg-warm-ivory"
            >
              Business Inquiry
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
