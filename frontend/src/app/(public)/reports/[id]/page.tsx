import type { Metadata } from 'next';
import { ReportDetailClient } from './report-detail-client';

export const metadata: Metadata = {
  title: 'Sustainability Report Details — EcoLedger',
  description:
    'Inspect a published EcoLedger environmental ESG report with Scope 1, 2, and 3 verified snapshot metrics.',
  openGraph: {
    title: 'Sustainability Report Details — EcoLedger',
    description:
      'Inspect a published EcoLedger environmental ESG report with Scope 1, 2, and 3 verified snapshot metrics.',
  },
};

export default async function ReportDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <section className="bg-warm-ivory py-12 lg:py-16">
      <div className="mx-auto max-w-6xl px-gutter-md lg:px-page-margin">
        <ReportDetailClient id={id} />
      </div>
    </section>
  );
}
