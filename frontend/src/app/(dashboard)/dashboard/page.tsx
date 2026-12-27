import { Layout } from '@/components/shared/layout/layout';

export default function DashboardPage() {
  return (
    <Layout
      title="Dashboard"
      description="Role-aware workspace shell for EcoLedger dashboards"
    >
      <div className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm">
        Dashboard shell is live. Module pages (branches, consumption, emissions,
        reports) will plug in from their roles.
      </div>
    </Layout>
  );
}
