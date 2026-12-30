import { Layout } from '@/components/shared/layout/layout';

export default function OrganizationAdminDashboardPage() {
  return (
    <Layout
      role="organization-admin"
      title="Organization Admin Dashboard"
      description="Control branches, departments and organization settings."
    >
      <div className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm">
        Dashboard shell is live. Module pages will plug in from their roles.
      </div>
    </Layout>
  );
}
