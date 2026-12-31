import { Layout } from '@/components/shared/layout/layout';
import { AdminLists } from './AdminLists';

export default function AdminPage() {
  return (
    <Layout
      title="Admin"
      description="Platform Admin: organizations and users"
    >
      <AdminLists />
    </Layout>
  );
}
