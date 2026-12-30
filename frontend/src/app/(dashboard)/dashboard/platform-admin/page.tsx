import { Layout } from '@/components/shared/layout/layout';

export default function PlatformAdminDashboardPage() {
  return (
    <Layout
      role="platform-admin"
      title="Platform Admin Dashboard"
      description="Manage the platform, organizations, users and permissions."
    >
      <div className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm">
        Dashboard shell is live. Module pages will plug in from their roles.
      </div>
    </Layout>
  );
}
