import { CAPABILITY_MODULES } from './home-data';
import { HomeIcon } from './home-icons';

export function CapabilitiesSection() {
  return (
    <section
      id="capabilities"
      className="border-b border-outline-variant bg-warm-ivory py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-gutter-md lg:px-page-margin">
        <div className="mb-12 max-w-2xl">
          <span className="font-label text-label-md uppercase tracking-wider text-forest-green">
            Platform Capabilities
          </span>
          <h2 className="mt-1 font-display text-display-lg-mobile text-forest-green md:text-display-lg">
            Six Core Modules for Complete Environmental Governance.
          </h2>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-2 lg:grid-cols-3">
          {CAPABILITY_MODULES.map((mod) => (
            <article
              key={mod.title}
              className="flex flex-col justify-between gap-5 rounded-eco-lg border border-outline-variant bg-white p-6 shadow-sm transition-all duration-card-hover ease-card-hover hover:-translate-y-1 hover:border-forest-green"
            >
              <div>
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-eco-lg bg-pale-sage text-forest-green">
                  <HomeIcon name={mod.icon} className="h-6 w-6" />
                </div>
                <h3 className="font-title text-title-lg text-charcoal">{mod.title}</h3>
                <p className="mt-2 font-body text-body-md text-on-surface-variant">
                  {mod.description}
                </p>
              </div>
              <div className="flex items-center justify-between border-t border-outline-variant pt-4 font-label text-label-md">
                <span className="text-on-surface-variant">{mod.metaLeft}</span>
                <span className="text-forest-green">{mod.metaRight}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
