import Image from 'next/image';
import { TRUST_INDICATORS } from './home-data';
import { HomeIcon } from './home-icons';

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-outline-variant bg-pale-sage pb-16 pt-12 lg:pb-24 lg:pt-16">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-gutter-xl px-gutter-md lg:grid-cols-12 lg:px-page-margin">
        {/* Hero Left */}
        <div className="flex flex-col gap-gutter-lg lg:col-span-6">
          <div>
            <span
              role="status"
              className="inline-flex items-center gap-2 rounded-full border border-sage-green bg-white px-3.5 py-1.5 font-label text-label-md text-forest-green shadow-sm"
            >
              <HomeIcon name="eco" className="h-4 w-4 text-sage-green" />
              <span>ENVIRONMENTAL INTELLIGENCE PLATFORM</span>
            </span>
          </div>

          <h1 className="text-balance font-display text-display-xl-mobile text-forest-green md:text-display-xl">
            Make Sustainability Measurable.
          </h1>

          <p className="max-w-prose text-pretty font-body text-body-lg text-charcoal">
            Unify carbon accounting, energy and water monitoring, and audit-ready ESG
            reporting inside one transparent environmental ledger.
          </p>

          <div className="flex flex-wrap items-center gap-gutter-md">
            <a
              href="#analytics"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-forest-green px-6 font-label text-label-lg text-white transition-colors duration-state-change ease-state-change hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green focus-visible:ring-offset-2"
            >
              <HomeIcon name="monitoring" className="h-5 w-5" />
              <span>Explore Live Platform</span>
            </a>

            <a
              href="#esg-reporting"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-forest-green bg-white px-6 font-label text-label-lg text-forest-green transition-colors duration-state-change ease-state-change hover:bg-warm-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green focus-visible:ring-offset-2"
            >
              <span>View Sample ESG Report</span>
            </a>
          </div>

          {/* Trust Indicators */}
          <div className="flex flex-wrap items-center gap-gutter-md border-t border-sage-green pt-4">
            {TRUST_INDICATORS.map((item) => (
              <span
                key={item.label}
                className="inline-flex items-center gap-1.5 rounded-eco-md border border-outline-variant bg-warm-ivory px-3 py-1.5 font-label text-label-md text-charcoal"
              >
                <HomeIcon name={item.icon} className="h-4 w-4 text-sage-green" />
                {item.label}
              </span>
            ))}
          </div>
        </div>

        {/* Hero Right: Unified Environmental Intelligence Visual Composition */}
        <div className="lg:col-span-6">
          <div className="flex flex-col gap-4 rounded-eco-xl border border-outline-variant bg-white p-5 shadow-lg">
            {/* Top Visual Stage: Illustration + Integrated Analytics */}
            <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-12">
              <div className="relative h-64 overflow-hidden rounded-eco-lg border border-outline-variant bg-warm-ivory sm:col-span-7 sm:h-72">
                <Image
                  src="/images/hero-illustration.jpg"
                  alt="Environmental intelligence illustration showing Earth, sage leaves, and clean energy systems"
                  fill
                  priority
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 58vw, 30vw"
                  className="object-cover"
                />
              </div>

              <div className="flex flex-col justify-between gap-4 sm:col-span-5">
                {/* Circular Carbon Progress Indicator */}
                <div className="flex items-center gap-3.5 rounded-eco-lg border border-outline-variant bg-warm-ivory p-4">
                  <div className="relative h-14 w-14 shrink-0">
                    <svg className="h-14 w-14 -rotate-90" viewBox="0 0 56 56" aria-hidden="true">
                      <circle cx="28" cy="28" r="22" stroke="#DCE5D8" strokeWidth="6" fill="none" />
                      <circle
                        cx="28"
                        cy="28"
                        r="22"
                        stroke="#344B40"
                        strokeWidth="6"
                        fill="none"
                        strokeDasharray="138.2"
                        strokeDashoffset="22.1"
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center font-metric text-label-md tabular-nums text-charcoal">
                      84%
                    </span>
                  </div>
                  <div>
                    <div className="font-label text-label-md text-on-surface-variant">
                      Carbon Target
                    </div>
                    <div className="font-title text-title-md tabular-nums text-forest-green">
                      On Track
                    </div>
                  </div>
                </div>

                {/* Floating Carbon Emission Analytics Card */}
                <div className="flex flex-1 flex-col justify-between rounded-eco-lg bg-forest-green p-4 text-white">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-md text-pale-sage">Net Emissions</span>
                    <span className="rounded-full bg-primary-container px-2 py-0.5 font-metric text-label-md tabular-nums text-on-primary-container">
                      -24.8%
                    </span>
                  </div>
                  <div className="mt-2 font-metric text-mono-lg tabular-nums text-white">
                    14,820 tCO₂e
                  </div>
                  <div className="mt-1 font-body text-body-sm text-pale-sage">
                    Illustrative FY2026 ledger
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Telemetry Strip: Energy + Water + Monthly Chart */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {/* Energy Consumption */}
              <div className="flex items-center gap-3 rounded-eco-lg border border-outline-variant bg-warm-ivory p-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-eco-md bg-pale-sage text-forest-green">
                  <HomeIcon name="bolt" className="h-5 w-5" />
                </span>
                <div>
                  <div className="font-metric text-title-md tabular-nums text-charcoal">
                    412.6 MWh
                  </div>
                  <div className="font-body text-body-sm text-on-surface-variant">
                    Clean Energy
                  </div>
                </div>
              </div>

              {/* Water Monitoring */}
              <div className="flex items-center gap-3 rounded-eco-lg border border-outline-variant bg-warm-ivory p-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-eco-md bg-pale-sage text-forest-green">
                  <HomeIcon name="water_drop" className="h-5 w-5" />
                </span>
                <div>
                  <div className="font-metric text-title-md tabular-nums text-charcoal">
                    18,400 m³
                  </div>
                  <div className="font-body text-body-sm text-on-surface-variant">
                    Water Reclaimed
                  </div>
                </div>
              </div>

              {/* Small Monthly Emissions Chart */}
              <div className="flex flex-col justify-between rounded-eco-lg border border-outline-variant bg-warm-ivory p-3.5">
                <div className="flex items-center justify-between font-label text-label-md text-on-surface-variant">
                  <span>6-Mo Trend</span>
                  <span className="font-semibold text-forest-green">-18%</span>
                </div>
                <svg className="mt-1 h-8 w-full" viewBox="0 0 140 30" fill="none" aria-hidden="true">
                  <rect x="2" y="6" width="16" height="22" rx="2" fill="#91A58C" />
                  <rect x="25" y="9" width="16" height="19" rx="2" fill="#91A58C" />
                  <rect x="48" y="11" width="16" height="17" rx="2" fill="#91A58C" />
                  <rect x="71" y="15" width="16" height="13" rx="2" fill="#344B40" />
                  <rect x="94" y="18" width="16" height="10" rx="2" fill="#344B40" />
                  <rect x="117" y="21" width="16" height="7" rx="2" fill="#C3AD86" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
