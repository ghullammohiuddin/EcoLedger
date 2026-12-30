import type { Metadata } from 'next';
import Link from 'next/link';
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui';
import { ContactForm } from './contact-form';

export const metadata: Metadata = {
  title: 'Contact Us — EcoLedger',
  description:
    'Contact the EcoLedger team with questions about carbon accounting, ESG reporting, or platform onboarding.',
  alternates: { canonical: '/contact' },
  openGraph: {
    title: 'Contact Us — EcoLedger',
    description:
      'Contact the EcoLedger team with questions about carbon accounting, ESG reporting, or platform onboarding.',
    url: '/contact',
  },
};

const CONTACT_CHANNELS = [
  {
    title: 'Email (Sample)',
    value: 'hello@ecoledger.example',
    detail: 'General questions and onboarding support',
  },
  {
    title: 'Phone (Sample)',
    value: '+92 300 0000000',
    detail: 'Monday to Friday, 9:00 AM – 5:00 PM',
  },
  {
    title: 'Office Address (Sample)',
    value: 'Green Tech Park, Islamabad',
    detail: 'Scheduled briefings by appointment',
  },
];

export default function ContactPage() {
  return (
    <>
      <section className="border-b border-outline-variant bg-pale-sage py-16 lg:py-20">
        <div className="mx-auto max-w-4xl px-gutter-md text-center lg:px-page-margin">
          <Badge className="mb-4 border border-sage-green bg-white text-forest-green">
            Contact Us
          </Badge>
          <h1 className="font-display text-display-xl-mobile text-forest-green md:text-display-xl">
            Contact EcoLedger
          </h1>
          <p className="mx-auto mt-4 max-w-2xl font-body text-body-lg text-charcoal">
            Have a question about EcoLedger or need help planning your sustainability reporting
            workflow? Send our team a message below.
          </p>
        </div>
      </section>

      <section className="bg-warm-ivory py-16">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-gutter-xl px-gutter-md lg:grid-cols-12 lg:px-page-margin">
          <div className="space-y-4 lg:col-span-5">
            {CONTACT_CHANNELS.map((channel) => (
              <Card key={channel.title} className="border-outline-variant bg-white">
                <CardHeader>
                  <CardTitle className="font-title text-forest-green">{channel.title}</CardTitle>
                  <CardDescription className="font-metric text-body-md text-charcoal">
                    {channel.value}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="font-body text-body-sm text-on-surface-variant">{channel.detail}</p>
                </CardContent>
              </Card>
            ))}

            <Card className="border-outline-variant bg-pale-sage">
              <CardHeader>
                <CardTitle className="font-title text-forest-green">
                  Looking for a tailored quote?
                </CardTitle>
                <CardDescription className="text-charcoal">
                  Submit a Business Inquiry or complete our Sustainability Readiness Assessment.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                <Link
                  href="/inquiry"
                  className="inline-flex h-9 items-center rounded-full bg-forest-green px-4 font-label text-label-md text-white hover:bg-secondary"
                >
                  Business Inquiry
                </Link>
                <Link
                  href="/assessment"
                  className="inline-flex h-9 items-center rounded-full border border-forest-green bg-white px-4 font-label text-label-md text-forest-green hover:bg-warm-ivory"
                >
                  Assessment
                </Link>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-7">
            <Card className="border-outline-variant bg-white">
              <CardHeader>
                <CardTitle className="font-headline text-forest-green">Send Us a Message</CardTitle>
                <CardDescription className="text-on-surface-variant">
                  Submissions are saved securely via the EcoLedger inquiries API.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ContactForm />
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </>
  );
}
