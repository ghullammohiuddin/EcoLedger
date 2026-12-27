'use client';

import type { KeyboardEvent } from 'react';
import { HomeIcon } from './home-icons';
import { useHomeToast } from './home-toast';

export function EsgReportingSection() {
  const { showToast } = useHomeToast();

  const handleDownloadPreview = () => {
    showToast('FY2026 EcoLedger ESG Report preview opened.');
  };

  const handleInspectStatement = () => {
    showToast('Inspecting FY2026 Global Impact & Carbon Statement.');
  };

  const handleCardKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleInspectStatement();
    }
  };

  return (
    <section id="esg-reporting" className="bg-pale-sage py-16 lg:py-24">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-gutter-xl px-gutter-md lg:grid-cols-12 lg:px-page-margin">
        {/* Left Explanation & Action */}
        <div className="flex flex-col gap-gutter-lg lg:col-span-5">
          <div>
            <span className="font-label text-label-md uppercase tracking-wider text-forest-green">
              Audit-Ready Disclosures
            </span>
            <h2 className="mt-1 text-balance font-display text-display-lg-mobile text-forest-green md:text-display-lg">
              Boardroom-Ready ESG Reports in Minutes.
            </h2>
          </div>

          <p className="text-pretty font-body text-body-lg text-charcoal">
            Compile annual sustainability statements structured around the GHG Protocol scopes,
            complete with branch consumption data, reduction targets, supplier assessments, and
            linked evidence.
          </p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-eco-lg border border-outline-variant bg-white p-4 shadow-sm">
              <HomeIcon name="account_tree" className="h-5 w-5 shrink-0 text-forest-green" />
              <div>
                <div className="font-label text-label-md text-charcoal">GHG Protocol Scopes</div>
                <div className="font-body text-body-sm text-on-surface-variant">
                  Scope 1, 2 &amp; 3 Structure
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-eco-lg border border-outline-variant bg-white p-4 shadow-sm">
              <HomeIcon name="fact_check" className="h-5 w-5 shrink-0 text-forest-green" />
              <div>
                <div className="font-label text-label-md text-charcoal">
                  Evidence &amp; Audit Trail
                </div>
                <div className="font-body text-body-sm text-on-surface-variant">
                  Linked Source Records
                </div>
              </div>
            </div>
          </div>

          <div>
            <button
              type="button"
              onClick={handleDownloadPreview}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-forest-green px-6 font-label text-label-lg text-white transition-colors duration-state-change ease-state-change hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green focus-visible:ring-offset-2"
            >
              <HomeIcon name="description" className="h-5 w-5" />
              <span>Download ESG Report</span>
            </button>
          </div>
        </div>

        {/* Right: Detailed Corporate Document Preview */}
        <div className="lg:col-span-7">
          <div
            role="button"
            tabIndex={0}
            onClick={handleInspectStatement}
            onKeyDown={handleCardKeyDown}
            className="flex cursor-pointer flex-col gap-6 rounded-eco-xl border border-outline-variant bg-white p-6 shadow-xl transition-transform duration-card-hover ease-card-hover hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green focus-visible:ring-offset-2 sm:p-8"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-outline-variant pb-5">
              <div>
                <div className="font-metric text-label-md uppercase text-forest-green">
                  Annual ESG Report · FY 2026
                </div>
                <h3 className="mt-1 font-headline text-headline-md text-charcoal">
                  EcoLedger Global Impact &amp; Carbon Statement
                </h3>
                <p className="mt-1 font-body text-body-sm text-on-surface-variant">
                  Structured around the GHG Protocol scopes · Branches, Targets &amp; Evidence
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sage-green bg-primary-container px-3 py-1.5 font-label text-label-md text-on-primary-container">
                <HomeIcon name="fact_check" className="h-4 w-4" />
                Evidence Linked
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-eco-lg border border-outline-variant bg-warm-ivory p-4">
                <div className="font-label text-label-md text-on-surface-variant">
                  Total Carbon Footprint
                </div>
                <div className="mt-1 font-metric text-title-lg tabular-nums text-charcoal">
                  14,820 tCO₂e
                </div>
                <div className="mt-1 font-metric text-label-md text-success">-24.8% vs FY25</div>
              </div>
              <div className="rounded-eco-lg border border-outline-variant bg-warm-ivory p-4">
                <div className="font-label text-label-md text-on-surface-variant">
                  Clean Energy Ratio
                </div>
                <div className="mt-1 font-metric text-title-lg tabular-nums text-charcoal">
                  84.6%
                </div>
                <div className="mt-1 font-metric text-label-md text-success">+11.2% vs FY25</div>
              </div>
              <div className="rounded-eco-lg border border-outline-variant bg-warm-ivory p-4">
                <div className="font-label text-label-md text-on-surface-variant">
                  Water Circularity
                </div>
                <div className="mt-1 font-metric text-title-lg tabular-nums text-charcoal">
                  62.4%
                </div>
                <div className="mt-1 font-metric text-label-md text-success">+8.9% vs FY25</div>
              </div>
            </div>

            <div className="flex flex-col items-center justify-between gap-4 rounded-eco-lg border border-sage-green bg-pale-sage p-4 sm:flex-row">
              <div className="w-full flex-1">
                <div className="mb-2 font-label text-label-md text-charcoal">
                  5-Year Decarbonization Trajectory
                </div>
                <svg className="h-16 w-full" viewBox="0 0 300 56" fill="none" aria-hidden="true">
                  <rect x="8" y="8" width="40" height="44" rx="4" fill="#91A58C" />
                  <rect x="66" y="14" width="40" height="38" rx="4" fill="#91A58C" />
                  <rect x="124" y="22" width="40" height="30" rx="4" fill="#344B40" />
                  <rect x="182" y="30" width="40" height="22" rx="4" fill="#344B40" />
                  <rect x="240" y="38" width="40" height="14" rx="4" fill="#C3AD86" />
                </svg>
              </div>
              <div className="w-full shrink-0 rounded-eco-md border border-outline-variant bg-white p-3.5 sm:w-56">
                <div className="font-label text-label-md text-on-surface-variant">
                  Evidence &amp; Audit
                </div>
                <div className="mt-1 font-metric text-body-sm text-charcoal">
                  Scope 1, 2 &amp; 3 Linked
                </div>
                <div className="mt-1 font-body text-body-sm font-medium text-success">
                  GHG Protocol Scopes
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
