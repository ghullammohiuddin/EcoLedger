import type { Metadata } from 'next';
import Link from 'next/link';
import { Badge } from '@/components/ui';
import { ReportsListClient } from './reports-client';

export const metadata: Metadata = {
  title: 'Sustainability Reports — EcoLedger',
  description:
    'Browse published environmental and ESG sustainability reports built from verified EcoLedger data.',
  alternates: { canonical: '/reports' },
  openGraph: {
    title: 'Sustainability Reports — EcoLedger',
    description:
      'Browse published environmental and ESG sustainability reports built from verified EcoLedger data.',
    url: '/reports',
  },
};

export default function ReportsPage() {
  return (
    <>
      <section className="border-b border-outline-variant bg-pale-sage py-16 lg:py-20">
        <div className="mx-auto max-w-4xl px-gutter-md text-center lg:px-page-margin">
          <Badge className="mb-4 border border-sage-green bg-white text-forest-green">
            Public Disclosures
          </Badge>
          <h1 className="font-display text-display-xl-mobile text-forest-green md:text-display-xl">
            Transparent Environmental &amp; ESG Reporting
          </h1>
          <p className="mx-auto mt-4 max-w-2xl font-body text-body-lg text-charcoal">
            Published sustainability reports compiled strictly from verified consumption records
            and immutable emission-factor snapshots.
          </p>
        </div>
      </section>

      <section className="border-b border-outline-variant bg-warm-ivory py-16">
        <div className="mx-auto max-w-7xl px-gutter-md lg:px-page-margin">
          <ReportsListClient />
        </div>
      </section>

      <section className="bg-pale-sage py-14">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-4 px-gutter-md text-center lg:px-page-margin">
          <h2 className="font-display text-display-lg-mobile text-forest-green md:text-display-lg">
            Publish your own verified ESG report.
          </h2>
          <Link
            href="/inquiry"
            className="inline-flex h-11 items-center justify-center rounded-full bg-forest-green px-6 font-label text-label-lg text-white hover:bg-secondary"
          >
            Request a Walkthrough
          </Link>
        </div>
      </section>
    </>
  );
}
