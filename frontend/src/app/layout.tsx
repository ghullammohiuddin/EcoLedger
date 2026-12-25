import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'EcoLedger — Carbon Footprint & Sustainability Management',
  description:
    'Measure, monitor, verify, and report environmental impact across branches, suppliers, and ESG targets.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
