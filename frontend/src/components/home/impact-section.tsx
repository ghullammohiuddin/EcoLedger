import { IMPACT_STATS } from './home-data';
import { HomeIcon } from './home-icons';

export function ImpactSection() {
  return (
    <section id="impact" className="border-b border-outline-variant bg-warm-ivory py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-gutter-md lg:px-page-margin">
        <div className="mb-10 flex flex-col justify-between gap-gutter-md md:flex-row md:items-end">
          <div>
            <span className="font-label text-label-md uppercase tracking-wider text-forest-green">
              Enterprise Benchmarks
            </span>
            <h2 className="mt-1 font-display text-display-lg-mobile text-forest-green md:text-display-lg">
              Measurable Environmental Impact.
            </h2>
          </div>
          <p className="max-w-md font-body text-body-md text-on-surface-variant">
            Illustrative benchmarks showing how branch consumption tracking, Scope 1/2/3
            calculations, and targets drive measurable progress.
          </p>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-gutter-lg sm:grid-cols-2 lg:grid-cols-4">
          {IMPACT_STATS.map((stat) => (
            <article
              key={stat.title}
              className="flex flex-col justify-between gap-4 rounded-eco-lg border border-outline-variant bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-11 w-11 items-center justify-center rounded-eco-md bg-pale-sage text-forest-green">
                  <HomeIcon name={stat.icon} className="h-6 w-6" />
                </span>
                <span
                  className={
                    stat.deltaTone === 'primary'
                      ? 'inline-flex items-center rounded-full bg-primary-container px-2.5 py-0.5 font-metric text-label-md tabular-nums text-on-primary-container'
                      : 'inline-flex items-center rounded-full bg-secondary-container px-2.5 py-0.5 font-metric text-label-md tabular-nums text-on-secondary-container'
                  }
                >
                  {stat.delta}
                </span>
              </div>

              <div>
                <div className="font-metric text-display-lg-mobile tabular-nums text-charcoal">
                  {stat.value}
                </div>
                <h3 className="mt-1 font-title text-title-md text-forest-green">{stat.title}</h3>
                <p className="mt-1 text-balance font-body text-body-sm text-on-surface-variant">
                  {stat.description}
                </p>
              </div>

              <div className="border-t border-outline-variant pt-3 font-label text-label-md text-on-surface-variant">
                {stat.footnote}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
