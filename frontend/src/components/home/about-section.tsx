import Image from 'next/image';
import { ABOUT_HIGHLIGHTS, ABOUT_PILLARS } from './home-data';
import { HomeIcon } from './home-icons';

export function AboutSection() {
  return (
    <section id="about" className="border-b border-outline-variant bg-pale-sage py-16 lg:py-20">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-gutter-xl px-gutter-md lg:grid-cols-12 lg:px-page-margin">
        {/* Left Illustration */}
        <div className="lg:col-span-6">
          <div className="rounded-eco-xl border border-outline-variant bg-white p-4 shadow-sm">
            <div className="relative h-80 w-full overflow-hidden rounded-eco-lg sm:h-96">
              <Image
                src="/images/about-ecosystem.jpg"
                alt="Circular sustainable ecosystem illustration showing forest canopy, water stewardship, and industrial facilities"
                fill
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="object-cover"
              />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {ABOUT_HIGHLIGHTS.map((item) => (
                <div
                  key={item.value}
                  className="rounded-eco-md border border-outline-variant bg-warm-ivory p-3"
                >
                  <div className="font-metric text-title-md tabular-nums text-forest-green">
                    {item.value}
                  </div>
                  <div className="font-body text-body-sm text-on-surface-variant">{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Introduction & Core Pillars */}
        <div className="flex flex-col gap-gutter-lg lg:col-span-6">
          <div>
            <span className="font-label text-label-md uppercase tracking-wider text-forest-green">
              About EcoLedger
            </span>
            <h2 className="mt-1 text-balance font-display text-display-lg-mobile text-forest-green md:text-display-lg">
              Built for Clarity. Designed for Better Decisions.
            </h2>
          </div>

          <p className="text-pretty font-body text-body-lg text-charcoal">
            EcoLedger replaces fragmented spreadsheets with structured environmental
            accounting—bringing branch consumption tracking, Scope 1/2/3 calculations,
            supplier assessments, targets, and supporting evidence into one organized
            workspace.
          </p>

          <div className="flex flex-col gap-gutter-md">
            {ABOUT_PILLARS.map((pillar) => (
              <div
                key={pillar.title}
                className="flex items-start gap-4 rounded-eco-lg border border-outline-variant bg-white p-4 shadow-sm"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-eco-md bg-pale-sage text-forest-green">
                  <HomeIcon name={pillar.icon} className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-title text-title-md text-charcoal">{pillar.title}</h3>
                  <p className="mt-0.5 font-body text-body-sm text-on-surface-variant">
                    {pillar.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
