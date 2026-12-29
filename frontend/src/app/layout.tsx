import type { Metadata } from 'next';
import { Inter, Manrope } from 'next/font/google';
import './globals.css';

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-manrope',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ?? 'https://ecoledger.example';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'EcoLedger — Make Sustainability Measurable',
  description:
    'Unify carbon accounting, energy and water monitoring, and audit-ready ESG reporting inside one transparent environmental ledger.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    siteName: 'EcoLedger',
    title: 'EcoLedger — Make Sustainability Measurable',
    description:
      'Unify carbon accounting, energy and water monitoring, and audit-ready ESG reporting inside one transparent environmental ledger.',
    url: '/',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${manrope.variable} ${inter.variable} scroll-smooth`}>
      <body>{children}</body>
    </html>
  );
}
