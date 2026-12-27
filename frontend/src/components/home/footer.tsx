import { FOOTER_COLUMNS } from './home-data';

export function Footer() {
  return (
    <footer className="border-t border-secondary bg-forest-green py-14 text-white">
      <div className="mx-auto max-w-7xl px-gutter-md lg:px-page-margin">
        <div className="grid grid-cols-1 gap-gutter-xl border-b border-secondary pb-10 md:grid-cols-12">
          <div className="flex flex-col gap-3 md:col-span-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-eco-md bg-pale-sage font-metric text-label-lg text-forest-green">
                EL
              </span>
              <span className="font-headline text-headline-md text-white">EcoLedger</span>
            </div>
            <p className="max-w-sm font-body text-body-md text-pale-sage">
              Environmental intelligence and carbon accounting software structured around the GHG
              Protocol scopes.
            </p>
          </div>

          {FOOTER_COLUMNS.map((col, index) => (
            <div
              key={col.heading}
              className={
                index === 1
                  ? 'flex flex-col gap-2 md:col-span-3'
                  : 'flex flex-col gap-2 md:col-span-2'
              }
            >
              <h4 className="font-label text-label-lg text-white">{col.heading}</h4>
              {col.links.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="font-body text-body-sm text-pale-sage transition-colors duration-state-change hover:text-white"
                >
                  {link.label}
                </a>
              ))}
            </div>
          ))}
        </div>

        <div className="flex flex-col items-center justify-between gap-4 pt-6 font-body text-body-sm text-pale-sage sm:flex-row">
          <span>© 2026 EcoLedger Technologies. Structured around the GHG Protocol scopes.</span>
          <span className="font-label text-label-md text-pale-sage">
            Make Sustainability Measurable.
          </span>
        </div>
      </div>
    </footer>
  );
}
