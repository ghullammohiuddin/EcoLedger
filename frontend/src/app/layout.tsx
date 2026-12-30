import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'EcoLedger — Make Sustainability Measurable',
  description:
    'Unify carbon accounting, energy and water monitoring, and audit-ready ESG reporting inside one transparent environmental ledger.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body>{children}</body>
    </html>
  );
}
