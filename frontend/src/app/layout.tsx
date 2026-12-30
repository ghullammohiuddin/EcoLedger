import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';

const inter = localFont({
  src: [
    { path: '../../public/fonts/inter-latin-400-normal.woff2', weight: '400' },
    { path: '../../public/fonts/inter-latin-500-normal.woff2', weight: '500' },
    { path: '../../public/fonts/inter-latin-600-normal.woff2', weight: '600' },
    { path: '../../public/fonts/inter-latin-700-normal.woff2', weight: '700' },
  ],
  variable: '--font-inter',
  display: 'swap',
});

const manrope = localFont({
  src: [
    { path: '../../public/fonts/manrope-latin-600-normal.woff2', weight: '600' },
    { path: '../../public/fonts/manrope-latin-700-normal.woff2', weight: '700' },
  ],
  variable: '--font-manrope',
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