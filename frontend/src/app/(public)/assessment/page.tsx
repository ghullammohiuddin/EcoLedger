import type { Metadata } from 'next';
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui';
import { AssessmentForm } from './assessment-form';

export const metadata: Metadata = {
  title: 'Sustainability Assessment — EcoLedger',
  description:
    'Evaluate your organization’s environmental tracking maturity and ESG reporting readiness across energy, fuel, water, and suppliers.',
  alternates: { canonical: '/assessment' },
  openGraph: {
    title: 'Sustainability Assessment — EcoLedger',
    description:
      'Evaluate your organization’s environmental tracking maturity and ESG reporting readiness across energy, fuel, water, and suppliers.',
    url: '/assessment',
  },
};

export default function AssessmentPage() {
  return (
    <>
      <section className="border-b border-outline-variant bg-pale-sage py-16 lg:py-20">
        <div className="mx-auto max-w-4xl px-gutter-md text-center lg:px-page-margin">
          <Badge className="mb-4 border border-sage-green bg-white text-forest-green">
            Readiness Check
          </Badge>
          <h1 className="font-display text-display-xl-mobile text-forest-green md:text-display-xl">
            Evaluate Your Organization&apos;s Environmental Readiness
          </h1>
          <p className="mx-auto mt-4 max-w-2xl font-body text-body-lg text-charcoal">
            Share a quick overview of your resource usage and current tracking practices to see
            how EcoLedger can support your reporting goals.
          </p>
        </div>
      </section>

      <section className="bg-warm-ivory py-16">
        <div className="mx-auto max-w-4xl px-gutter-md lg:px-page-margin">
          <Card className="border-outline-variant bg-white">
            <CardHeader>
              <CardTitle className="font-headline text-forest-green">
                Sustainability Readiness Assessment
              </CardTitle>
              <CardDescription className="text-on-surface-variant">
                Complete the sections below so our team can tailor your sustainability roadmap.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <AssessmentForm />
            </CardContent>
          </Card>
        </div>
      </section>
    </>
  );
}
