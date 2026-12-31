import { Layout } from '@/components/shared/layout/layout';
import { DepartmentsList } from '@/features/organization-structure/departments-list';

export default function DepartmentsPage() {
  return (
    <Layout
      title="Departments"
      description="Organization departments"
    >
      <DepartmentsList />
    </Layout>
  );
}
