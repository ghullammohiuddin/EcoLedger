export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center px-6 py-20 text-center">
      <span className="mb-4 inline-flex items-center rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-brand-700">
        Phase 0 Scaffold
      </span>
      <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
        EcoLedger
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-slate-600">
        Carbon Footprint &amp; Sustainability Management — measure resource usage,
        calculate emissions with factor snapshots, verify evidence, and produce
        environmental ESG reports.
      </p>
      <div className="mt-8 rounded-lg border border-slate-200 bg-white px-6 py-4 text-sm text-slate-600 shadow-sm">
        Public site, auth screens, and role-based dashboards will plug into this
        App Router shell in the next steps.
      </div>
    </main>
  );
}
