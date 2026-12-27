'use client';

import { useState } from 'react';
import {
  DASHBOARD_PERIOD_DATA,
  DASHBOARD_TABS,
  FACILITY_ROWS,
  SCOPE_BREAKDOWN,
  type FiscalPeriod,
} from './home-data';
import { HomeIcon } from './home-icons';

export function AnalyticsSection() {
  const [period, setPeriod] = useState<FiscalPeriod>('FY2026');
  const [activeTab, setActiveTab] = useState<string>(DASHBOARD_TABS[0].label);

  const metrics = DASHBOARD_PERIOD_DATA[period];

  return (
    <section
      id="analytics"
      className="border-b border-outline-variant bg-warm-ivory py-16 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-gutter-md lg:px-page-margin">
        {/* Header & Period Switcher */}
        <div className="mb-10 flex flex-col justify-between gap-gutter-md md:flex-row md:items-end">
          <div>
            <span className="font-label text-label-md uppercase tracking-wider text-forest-green">
              Command Center
            </span>
            <h2 className="mt-1 font-display text-display-lg-mobile text-forest-green md:text-display-lg">
              Commercial-Grade Environmental Analytics.
            </h2>
          </div>

          <div className="flex items-center gap-2" role="group" aria-label="Select fiscal year">
            {(['FY2026', 'FY2025'] as FiscalPeriod[]).map((year) => {
              const isActive = period === year;
              return (
                <button
                  key={year}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setPeriod(year)}
                  className={
                    isActive
                      ? 'h-10 rounded-full bg-forest-green px-4 font-label text-label-md text-white transition-colors duration-state-change'
                      : 'h-10 rounded-full border border-outline-variant bg-white px-4 font-label text-label-md text-charcoal transition-colors duration-state-change hover:bg-pale-sage'
                  }
                >
                  {year === 'FY2026' ? 'FY 2026' : 'FY 2025'}
                </button>
              );
            })}
          </div>
        </div>

        {/* Enterprise Dashboard Interface */}
        <div className="grid grid-cols-1 overflow-hidden rounded-eco-xl border border-outline-variant bg-white shadow-xl lg:grid-cols-12">
          {/* Sidebar */}
          <aside className="flex flex-col justify-between gap-6 bg-forest-green p-5 text-white lg:col-span-3">
            <div>
              <div className="flex items-center gap-2.5 border-b border-secondary pb-5">
                <span className="flex h-9 w-9 items-center justify-center rounded-eco-md bg-primary-container font-metric text-label-lg text-on-primary-container">
                  EL
                </span>
                <div>
                  <div className="font-title text-title-md text-white">EcoLedger Cloud</div>
                  <div className="font-body text-body-sm text-pale-sage">Global Enterprise</div>
                </div>
              </div>

              <nav
                aria-label="Dashboard Sidebar"
                className="mt-5 flex flex-row gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0"
              >
                {DASHBOARD_TABS.map((tab) => {
                  const isActive = activeTab === tab.label;
                  return (
                    <button
                      key={tab.label}
                      type="button"
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => setActiveTab(tab.label)}
                      className={
                        isActive
                          ? 'flex shrink-0 items-center gap-3 whitespace-nowrap rounded-eco-md bg-secondary px-3.5 py-2.5 text-left font-label text-label-lg text-white lg:w-full lg:whitespace-normal'
                          : 'flex shrink-0 items-center gap-3 whitespace-nowrap rounded-eco-md px-3.5 py-2.5 text-left font-label text-label-lg text-pale-sage transition-colors duration-state-change hover:bg-secondary hover:text-white lg:w-full lg:whitespace-normal'
                      }
                    >
                      <HomeIcon name={tab.icon} className="h-4 w-4 shrink-0" />
                      {tab.label}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="rounded-eco-lg border border-sage-green bg-secondary p-4">
              <div className="font-label text-label-md text-pale-sage">Active View</div>
              <div className="mt-0.5 font-title text-title-md text-white">{activeTab}</div>
              <div className="mt-1 font-body text-body-sm text-pale-sage">
                All Branches &amp; Sites
              </div>
            </div>
          </aside>

          {/* Main Dashboard Content */}
          <div className="flex flex-col gap-5 bg-warm-ivory p-5 lg:col-span-9 lg:p-6">
            {/* Top KPI Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-eco-lg border border-outline-variant bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-on-surface-variant">
                    Net Emissions
                  </span>
                  <span className="font-metric text-label-md text-success">
                    {metrics.emissionsDelta}
                  </span>
                </div>
                <div className="mt-1 font-metric text-headline-md tabular-nums text-charcoal">
                  {metrics.emissionsValue}
                </div>
                <div className="mt-0.5 font-body text-body-sm text-on-surface-variant">
                  {metrics.emissionsTarget}
                </div>
              </div>

              <div className="rounded-eco-lg border border-outline-variant bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-on-surface-variant">
                    Renewable Share
                  </span>
                  <span className="font-metric text-label-md text-success">
                    {metrics.renewableDelta}
                  </span>
                </div>
                <div className="mt-1 font-metric text-headline-md tabular-nums text-charcoal">
                  {metrics.renewableValue}
                </div>
                <div className="mt-0.5 font-body text-body-sm text-on-surface-variant">
                  {metrics.renewableSubtext}
                </div>
              </div>

              <div className="rounded-eco-lg border border-outline-variant bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-on-surface-variant">
                    Water Intensity
                  </span>
                  <span className="font-metric text-label-md text-success">
                    {metrics.waterDelta}
                  </span>
                </div>
                <div className="mt-1 font-metric text-headline-md tabular-nums text-charcoal">
                  {metrics.waterValue}
                </div>
                <div className="mt-0.5 font-body text-body-sm text-on-surface-variant">
                  {metrics.waterSubtext}
                </div>
              </div>

              <div className="rounded-eco-lg border border-outline-variant bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-on-surface-variant">
                    ESG Readiness
                  </span>
                  <span className="font-metric text-label-md text-forest-green">
                    {metrics.readinessGrade}
                  </span>
                </div>
                <div className="mt-1 font-metric text-headline-md tabular-nums text-forest-green">
                  {metrics.readinessValue}
                </div>
                <div className="mt-0.5 font-body text-body-sm text-on-surface-variant">
                  {metrics.readinessSubtext}
                </div>
              </div>
            </div>

            {/* Charts Row: A. Line Chart + B. Bar Chart */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
              <div className="flex flex-col justify-between gap-4 rounded-eco-lg border border-outline-variant bg-white p-5 shadow-sm xl:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-title text-title-md text-charcoal">
                      Monthly Carbon Emissions vs. Target
                    </h3>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      Metric tons CO₂e across Scope 1, 2 &amp; 3
                    </p>
                  </div>
                  <div className="flex items-center gap-3 font-label text-label-md">
                    <span className="inline-flex items-center gap-1.5 text-charcoal">
                      <span className="h-2.5 w-2.5 rounded-full bg-forest-green" />
                      Actual
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-on-surface-variant">
                      <span className="h-2.5 w-2.5 rounded-full bg-soft-sand" />
                      Target
                    </span>
                  </div>
                </div>

                <svg
                  className="h-48 w-full"
                  viewBox="0 0 460 160"
                  fill="none"
                  role="img"
                  aria-label="Monthly carbon emissions line chart"
                >
                  <line x1="34" y1="20" x2="450" y2="20" stroke="#DCE5D8" strokeWidth="1" />
                  <line x1="34" y1="55" x2="450" y2="55" stroke="#DCE5D8" strokeWidth="1" />
                  <line x1="34" y1="90" x2="450" y2="90" stroke="#DCE5D8" strokeWidth="1" />
                  <line x1="34" y1="125" x2="450" y2="125" stroke="#DCE5D8" strokeWidth="1" />
                  <text x="2" y="24" fill="#5A665F" fontSize="10" fontFamily="Inter, sans-serif">
                    2.0k
                  </text>
                  <text x="2" y="59" fill="#5A665F" fontSize="10" fontFamily="Inter, sans-serif">
                    1.5k
                  </text>
                  <text x="2" y="94" fill="#5A665F" fontSize="10" fontFamily="Inter, sans-serif">
                    1.0k
                  </text>
                  <text x="2" y="129" fill="#5A665F" fontSize="10" fontFamily="Inter, sans-serif">
                    0.5k
                  </text>
                  <path
                    d="M44 42 L110 50 L176 58 L242 68 L308 78 L374 86 L440 94"
                    stroke="#C3AD86"
                    strokeWidth="2"
                    strokeDasharray="5 4"
                  />
                  <path
                    d="M44 36 L110 46 L176 62 L242 74 L308 92 L374 104 L440 112 L440 125 L44 125 Z"
                    fill="#DCE5D8"
                    fillOpacity="0.55"
                  />
                  <path
                    d="M44 36 L110 46 L176 62 L242 74 L308 92 L374 104 L440 112"
                    stroke="#344B40"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="440" cy="112" r="4.5" fill="#344B40" />
                  <text x="38" y="146" fill="#5A665F" fontSize="10" fontFamily="Inter, sans-serif">
                    JAN
                  </text>
                  <text x="104" y="146" fill="#5A665F" fontSize="10" fontFamily="Inter, sans-serif">
                    MAR
                  </text>
                  <text x="170" y="146" fill="#5A665F" fontSize="10" fontFamily="Inter, sans-serif">
                    MAY
                  </text>
                  <text x="236" y="146" fill="#5A665F" fontSize="10" fontFamily="Inter, sans-serif">
                    JUL
                  </text>
                  <text x="302" y="146" fill="#5A665F" fontSize="10" fontFamily="Inter, sans-serif">
                    SEP
                  </text>
                  <text x="368" y="146" fill="#5A665F" fontSize="10" fontFamily="Inter, sans-serif">
                    NOV
                  </text>
                  <text x="430" y="146" fill="#5A665F" fontSize="10" fontFamily="Inter, sans-serif">
                    DEC
                  </text>
                </svg>
              </div>

              <div className="flex flex-col justify-between gap-4 rounded-eco-lg border border-outline-variant bg-white p-5 shadow-sm xl:col-span-5">
                <div>
                  <h3 className="font-title text-title-md text-charcoal">
                    Energy &amp; Water Analytics
                  </h3>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Quarterly MWh vs. m³ reclaimed
                  </p>
                </div>

                <svg
                  className="h-48 w-full"
                  viewBox="0 0 320 160"
                  fill="none"
                  role="img"
                  aria-label="Grouped bar chart of energy and water metrics"
                >
                  <line x1="20" y1="125" x2="310" y2="125" stroke="#C2C8C3" strokeWidth="1" />
                  <rect x="36" y="34" width="20" height="91" rx="4" fill="#344B40" />
                  <rect x="60" y="64" width="20" height="61" rx="4" fill="#C3AD86" />
                  <text x="48" y="144" fill="#5A665F" fontSize="10" fontFamily="Inter, sans-serif">
                    Q1
                  </text>
                  <rect x="106" y="28" width="20" height="97" rx="4" fill="#344B40" />
                  <rect x="130" y="52" width="20" height="73" rx="4" fill="#C3AD86" />
                  <text x="118" y="144" fill="#5A665F" fontSize="10" fontFamily="Inter, sans-serif">
                    Q2
                  </text>
                  <rect x="176" y="22" width="20" height="103" rx="4" fill="#344B40" />
                  <rect x="200" y="42" width="20" height="83" rx="4" fill="#C3AD86" />
                  <text x="188" y="144" fill="#5A665F" fontSize="10" fontFamily="Inter, sans-serif">
                    Q3
                  </text>
                  <rect x="246" y="16" width="20" height="109" rx="4" fill="#344B40" />
                  <rect x="270" y="32" width="20" height="93" rx="4" fill="#C3AD86" />
                  <text x="258" y="144" fill="#5A665F" fontSize="10" fontFamily="Inter, sans-serif">
                    Q4
                  </text>
                </svg>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-outline-variant pt-2 font-label text-label-md">
                  <span className="inline-flex items-center gap-1.5 text-charcoal">
                    <span className="h-2.5 w-2.5 rounded-sm bg-forest-green" />
                    Clean Energy (MWh)
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-charcoal">
                    <span className="h-2.5 w-2.5 rounded-sm bg-soft-sand" />
                    Reclaimed Water (m³)
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom Row: C. Carbon Breakdown + D. Facility Performance Table */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
              <div className="flex flex-col gap-4 rounded-eco-lg border border-outline-variant bg-white p-5 shadow-sm xl:col-span-5">
                <h3 className="font-title text-title-md text-charcoal">
                  Carbon Emissions Breakdown
                </h3>

                <div className="flex flex-col gap-3">
                  {SCOPE_BREAKDOWN.map((scope) => (
                    <div key={scope.label}>
                      <div className="mb-1 flex justify-between gap-2 font-body text-body-sm">
                        <span className="font-medium text-charcoal">{scope.label}</span>
                        <span className="shrink-0 font-metric tabular-nums text-charcoal">
                          {scope.amount}
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-pale-sage">
                        <div className={`h-full rounded-full ${scope.barClassName}`} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-3 rounded-eco-lg border border-outline-variant bg-white p-5 shadow-sm xl:col-span-7">
                <div className="flex items-center justify-between">
                  <h3 className="font-title text-title-md text-charcoal">
                    Facility Environmental Performance
                  </h3>
                  <span className="font-label text-label-md text-on-surface-variant">
                    Top 4 Sites
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="border-b border-outline-variant font-label text-label-md text-on-surface-variant">
                        <th scope="col" className="py-2 pr-3">
                          Facility
                        </th>
                        <th scope="col" className="px-3 py-2">
                          Renewable
                        </th>
                        <th scope="col" className="px-3 py-2">
                          Carbon Delta
                        </th>
                        <th scope="col" className="py-2 pl-3 text-right">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant font-body text-body-sm">
                      {FACILITY_ROWS.map((row) => (
                        <tr key={row.facility}>
                          <td className="whitespace-nowrap py-2.5 pr-3 font-medium text-charcoal">
                            {row.facility}
                          </td>
                          <td className="px-3 py-2.5 font-metric tabular-nums">{row.renewable}</td>
                          <td className="px-3 py-2.5 font-metric tabular-nums text-success">
                            {row.carbonDelta}
                          </td>
                          <td className="whitespace-nowrap py-2.5 pl-3 text-right">
                            <span
                              className={
                                row.status === 'Verified'
                                  ? 'rounded-full bg-primary-container px-2.5 py-0.5 font-label text-label-md text-on-primary-container'
                                  : 'rounded-full bg-secondary-container px-2.5 py-0.5 font-label text-label-md text-on-secondary-container'
                              }
                            >
                              {row.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
