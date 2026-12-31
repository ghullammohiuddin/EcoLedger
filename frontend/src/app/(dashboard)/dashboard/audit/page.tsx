import { Layout } from '@/components/shared/layout/layout';
import { AuditLogViewer } from '@/features/audit-log/audit-log-viewer';

export default function AuditPage() {
  return (
    <Layout
      title="Audit Logs"
      description="Filter and review audit log entries"
    >
      <AuditLogViewer />
    </Layout>
  );
}
