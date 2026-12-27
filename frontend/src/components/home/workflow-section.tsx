import { WORKFLOW_STEPS } from './home-data';
import { HomeIcon } from './home-icons';

export function WorkflowSection() {
  return (
    <section className="border-b border-outline-variant bg-pale-sage py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-gutter-md lg:px-page-margin">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <span className="font-label text-label-md uppercase tracking-wider text-forest-green">
            Workflow Architecture
          </span>
          <h2 className="mt-1 font-display text-display-lg-mobile text-forest-green md:text-display-lg">
            From Branch Consumption to Audit-Ready ESG Reports.
          </h2>
        </div>

        <div className="relative grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-2 lg:grid-cols-4">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-16 right-16 top-12 hidden h-0.5 bg-sage-green lg:block"
          />

          {WORKFLOW_STEPS.map((step) => (
            <div
              key={step.number}
              className="relative flex flex-col gap-4 rounded-eco-lg border border-outline-variant bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="z-10 flex h-10 w-10 items-center justify-center rounded-full bg-forest-green font-metric text-label-lg text-white">
                  {step.number}
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-eco-md bg-pale-sage text-forest-green">
                  <HomeIcon name={step.icon} className="h-5 w-5" />
                </span>
              </div>
              <h3 className="font-title text-title-lg text-charcoal">{step.title}</h3>
              <p className="font-body text-body-md text-on-surface-variant">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
