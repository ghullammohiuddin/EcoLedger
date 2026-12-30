import { Layout } from '@/components/shared/layout/layout';

export default function SupplierDashboardPage() {
  return (
    <Layout
      role="supplier"
      title="Supplier Dashboard"
      description="Submit environmental information and assessment records."
    >
      <div className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm">
        Dashboard shell is live. Module pages will plug in from their roles.
      </div>
    </Layout>
  );
}
