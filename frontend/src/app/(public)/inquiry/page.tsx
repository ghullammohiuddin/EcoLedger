import type { Metadata } from 'next';
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui';
import { InquiryForm } from './inquiry-form';

export const metadata: Metadata = {
  title: 'Business Inquiry — EcoLedger',
  description:
    'Request an EcoLedger demo or discuss multi-branch carbon accounting, supplier assessments, and ESG reporting for your organization.',
  alternates: { canonical: '/inquiry' },
  openGraph: {
    title: 'Business Inquiry — EcoLedger',
    description:
      'Request an EcoLedger demo or discuss multi-branch carbon accounting, supplier assessments, and ESG reporting for your organization.',
    url: '/inquiry',
  },
};

export default function InquiryPage() {
  return (
    <>
      <section className="border-b border-outline-variant bg-pale-sage py-16 lg:py-20">
        <div className="mx-auto max-w-4xl px-gutter-md text-center lg:px-page-margin">
          <Badge className="mb-4 border border-sage-green bg-white text-forest-green">
            Business Inquiry
          </Badge>
          <h1 className="font-display text-display-xl-mobile text-forest-green md:text-display-xl">
            Let&apos;s Work Towards a Sustainable Future
          </h1>
          <p className="mx-auto mt-4 max-w-2xl font-body text-body-lg text-charcoal">
            Share your organization&apos;s branches and ESG priorities to schedule a tailored
            walkthrough of EcoLedger.
          </p>
        </div>
      </section>

      <section className="bg-warm-ivory py-16">
        <div className="mx-auto max-w-3xl px-gutter-md lg:px-page-margin">
          <Card className="border-outline-variant bg-white">
            <CardHeader>
              <CardTitle className="font-headline text-forest-green">
                Send a Business Inquiry
              </CardTitle>
              <CardDescription className="text-on-surface-variant">
                Saved directly to EcoLedger with structured phone and organization details.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <InquiryForm />
            </CardContent>
          </Card>
        </div>
      </section>
    </>
  );
}
