import { Layout } from '@/components/shared/layout/layout';

export default function SustainabilityManagerDashboardPage() {
  return (
    <Layout
      role="sustainability-manager"
      title="Sustainability Manager Dashboard"
      description="Oversee emissions tracking, targets and ESG reporting."
    >
      <div className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm">
        Dashboard shell is live. Module pages will plug in from their roles.
      </div>
    </Layout>
  );
}
