import type { Metadata } from 'next';
import Link from 'next/link';
import { HomeIcon } from '@/components/home/home-icons';
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui';

export const metadata: Metadata = {
  title: 'About Us — EcoLedger',
  description:
    'Learn how EcoLedger helps multi-branch organizations measure, verify, and report environmental impact around the GHG Protocol scopes.',
  alternates: { canonical: '/about' },
  openGraph: {
    title: 'About Us — EcoLedger',
    description:
      'Learn how EcoLedger helps multi-branch organizations measure, verify, and report environmental impact around the GHG Protocol scopes.',
    url: '/about',
  },
};

const CORE_PILLARS = [
  {
    icon: 'apartment' as const,
    title: 'Multi-Branch Structure',
    description:
      'Organize branches and departments with strict tenant isolation so every team logs activity against the right operational site.',
  },
  {
    icon: 'calculate' as const,
    title: 'Factor-Snapshot Calculator',
    description:
      'Convert electricity, fuel, water, travel, and purchased goods into CO₂e while locking an immutable snapshot of the factor used.',
  },
  {
    icon: 'verified_user' as const,
    title: 'Auditor Verification',
    description:
      'Every submission moves through a transparent Draft → Submitted → Verified workflow with attached utility evidence.',
  },
  {
    icon: 'description' as const,
    title: 'Verified ESG Reporting',
    description:
      'Generate audit-ready environmental ESG reports using verified records only, ready for export and stakeholder review.',
  },
];

const WORKFLOW_STEPS = [
  { step: '01', title: 'Measure', text: 'Capture branch-level electricity, fuel, water, travel, and spend records.' },
  { step: '02', title: 'Calculate', text: 'Apply emission factors with immutable snapshots across Scopes 1, 2, and 3.' },
  { step: '03', title: 'Verify', text: 'Attach supporting evidence for independent auditor approval or rejection.' },
  { step: '04', title: 'Report', text: 'Publish environmental ESG summaries built exclusively from verified data.' },
];

export default function AboutPage() {
  return (
    <>
      <section className="border-b border-outline-variant bg-pale-sage py-16 lg:py-24">
        <div className="mx-auto max-w-5xl px-gutter-md text-center lg:px-page-margin">
          <Badge className="mb-4 bg-white text-forest-green border border-sage-green">
            About EcoLedger
          </Badge>
          <h1 className="font-display text-display-xl-mobile text-forest-green md:text-display-xl">
            Built for Measurable, Auditable Sustainability.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl font-body text-body-lg text-charcoal">
            EcoLedger replaces scattered spreadsheets with one transparent environmental ledger —
            uniting branches, emissions accounting, supplier assessments, verification, and ESG
            reporting.
          </p>
        </div>
      </section>

      <section className="border-b border-outline-variant bg-warm-ivory py-16">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-gutter-lg px-gutter-md md:grid-cols-2 lg:px-page-margin">
          <Card className="border-outline-variant bg-white">
            <CardHeader>
              <CardTitle className="font-headline text-forest-green">Our Mission</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-body text-body-md text-on-surface-variant">
                Give organizations of every size a reliable system of record for energy, fuel,
                water, and carbon emissions so sustainability decisions rely on verified numbers
                instead of estimates.
              </p>
            </CardContent>
          </Card>

          <Card className="border-outline-variant bg-white">
            <CardHeader>
              <CardTitle className="font-headline text-forest-green">Our Vision</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-body text-body-md text-on-surface-variant">
                Make audit-ready environmental reporting as routine and trustworthy as financial
                accounting across every branch and supplier in the value chain.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="border-b border-outline-variant bg-pale-sage py-16">
        <div className="mx-auto max-w-7xl px-gutter-md lg:px-page-margin">
          <div className="mb-10 max-w-2xl">
            <h2 className="font-display text-display-lg-mobile text-forest-green md:text-display-lg">
              Measure, Monitor, Verify and Report
            </h2>
            <p className="mt-2 font-body text-body-md text-charcoal">
              One controlled lifecycle keeps teams aligned and ensures official ESG reports only
              ever include verified records.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((item) => (
              <Card key={item.step} className="border-outline-variant bg-white">
                <CardHeader>
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-forest-green font-metric text-label-md text-white">
                    {item.step}
                  </span>
                  <CardTitle className="mt-2 font-title text-charcoal">{item.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-on-surface-variant">{item.text}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-outline-variant bg-warm-ivory py-16">
        <div className="mx-auto max-w-7xl px-gutter-md lg:px-page-margin">
          <div className="mb-10 max-w-2xl">
            <h2 className="font-display text-display-lg-mobile text-forest-green md:text-display-lg">
              Built for Organizational Trust and Clarity
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-gutter-lg md:grid-cols-2">
            {CORE_PILLARS.map((pillar) => (
              <Card key={pillar.title} className="border-outline-variant bg-white">
                <CardHeader className="flex-row items-start gap-4 space-y-0">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-eco-md bg-pale-sage text-forest-green">
                    <HomeIcon name={pillar.icon} className="h-5 w-5" />
                  </span>
                  <div>
                    <CardTitle className="font-title text-charcoal">{pillar.title}</CardTitle>
                    <CardDescription className="mt-1 text-on-surface-variant">
                      {pillar.description}
                    </CardDescription>
                  </div>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-pale-sage py-16">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-6 px-gutter-md text-center lg:px-page-margin">
          <h2 className="font-display text-display-lg-mobile text-forest-green md:text-display-lg">
            Ready to structure your environmental ledger?
          </h2>
          <p className="font-body text-body-md text-charcoal">
            Start with a sustainability readiness assessment or reach out to our team for a guided
            walkthrough.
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
