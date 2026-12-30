import type { Metadata } from 'next';
import Link from 'next/link';
import { HomeIcon } from '@/components/home/home-icons';
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui';

export const metadata: Metadata = {
  title: 'Services — EcoLedger',
  description:
    'Explore EcoLedger environmental accounting services: carbon tracking, multi-branch resource monitoring, supplier assessments, auditor verification, and ESG reporting.',
  alternates: { canonical: '/services' },
  openGraph: {
    title: 'Services — EcoLedger',
    description:
      'Explore EcoLedger environmental accounting services: carbon tracking, multi-branch resource monitoring, supplier assessments, auditor verification, and ESG reporting.',
    url: '/services',
  },
};

const SERVICES = [
  {
    icon: 'calculate' as const,
    tag: 'GHG Protocol',
    title: 'Scope 1, 2 & 3 Carbon Accounting',
    description:
      'Calculate emissions across electricity, fuel, water, business travel, and spend-based purchased goods with immutable emission-factor snapshots.',
    highlights: ['Automated factor snapshots', 'Pure what-if calculator', 'Scope-level rollups'],
  },
  {
    icon: 'apartment' as const,
    tag: 'Multi-Branch',
    title: 'Branch & Resource Monitoring',
    description:
      'Manage branches and departments across your organization and track monthly electricity, fuel, and water consumption in one structured ledger.',
    highlights: ['Branch & department scoping', 'Draft / Submit workflow', 'Tenant-isolated records'],
  },
  {
    icon: 'local_shipping' as const,
    tag: 'Value Chain',
    title: 'Supplier Sustainability Assessments',
    description:
      'Invite upstream suppliers to complete structured environmental assessments and review submissions alongside your reduction goals.',
    highlights: ['Guided questionnaires', 'Supplier self-submission', 'Scored review history'],
  },
  {
    icon: 'trending_down' as const,
    tag: 'Targets',
    title: 'Environmental Target Tracking',
    description:
      'Define baseline years, metrics, reduction percentages, and deadlines so teams track real verified progress toward net-zero milestones.',
    highlights: ['Org or branch targets', 'Verified-only progress', 'Deadline monitoring'],
  },
  {
    icon: 'verified_user' as const,
    tag: 'Assurance',
    title: 'Evidence & Auditor Verification',
    description:
      'Attach utility bills and meter records directly to consumption entries and route them through an independent auditor approval queue.',
    highlights: ['Evidence file attachments', 'Approve / reject with notes', 'Full audit trail'],
  },
  {
    icon: 'description' as const,
    tag: 'Disclosures',
    title: 'ESG Reporting & Export',
    description:
      'Generate period-scoped environmental ESG reports compiled strictly from verified data, with immutable snapshots ready for PDF and CSV export.',
    highlights: ['Verified data only', 'Immutable JSON snapshot', 'Public & private reports'],
  },
];

export default function ServicesPage() {
  return (
    <>
      <section className="border-b border-outline-variant bg-pale-sage py-16 lg:py-24">
        <div className="mx-auto max-w-5xl px-gutter-md text-center lg:px-page-margin">
          <Badge className="mb-4 border border-sage-green bg-white text-forest-green">
            Our Services
          </Badge>
          <h1 className="font-display text-display-xl-mobile text-forest-green md:text-display-xl">
            End-to-End Environmental Accounting Services.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl font-body text-body-lg text-charcoal">
            Everything multi-branch teams need to govern energy, water, fuel, carbon emissions,
            supplier sustainability, and audit-ready ESG disclosures.
          </p>
        </div>
      </section>

      <section className="border-b border-outline-variant bg-warm-ivory py-16">
        <div className="mx-auto max-w-7xl px-gutter-md lg:px-page-margin">
          <div className="mb-10 max-w-2xl">
            <h2 className="font-display text-display-lg-mobile text-forest-green md:text-display-lg">
              Built Around Every Stage of ESG Governance
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-gutter-lg md:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((service) => (
              <Card
                key={service.title}
                className="flex flex-col border-outline-variant bg-white transition-all duration-card-hover hover:-translate-y-1 hover:border-forest-green"
              >
                <CardHeader>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="flex h-11 w-11 items-center justify-center rounded-eco-md bg-pale-sage text-forest-green">
                      <HomeIcon name={service.icon} className="h-5 w-5" />
                    </span>
                    <Badge variant="secondary" className="bg-warm-ivory text-forest-green">
                      {service.tag}
                    </Badge>
                  </div>
                  <CardTitle className="font-title text-charcoal">{service.title}</CardTitle>
                  <CardDescription className="text-on-surface-variant">
                    {service.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="mt-auto">
                  <ul className="space-y-1.5 border-t border-outline-variant pt-4 font-body text-body-sm text-charcoal">
                    {service.highlights.map((item) => (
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

      <section className="bg-pale-sage py-16">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-6 px-gutter-md text-center lg:px-page-margin">
          <h2 className="font-display text-display-lg-mobile text-forest-green md:text-display-lg">
            Bring structure to your organization&apos;s ESG workflow.
          </h2>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/reports"
              className="inline-flex h-11 items-center justify-center rounded-full bg-forest-green px-6 font-label text-label-lg text-white transition-colors hover:bg-secondary"
            >
              Browse Sample Reports
            </Link>
            <Link
              href="/contact"
              className="inline-flex h-11 items-center justify-center rounded-full border border-forest-green bg-white px-6 font-label text-label-lg text-forest-green transition-colors hover:bg-warm-ivory"
            >
              Contact Our Team
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
