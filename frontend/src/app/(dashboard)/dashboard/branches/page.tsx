import { Layout } from '@/components/shared/layout/layout';
import { BranchesList } from '@/features/organization-structure/branches-list';

export default function BranchesPage() {
  return (
    <Layout
      title="Branches"
      description="Organization branches"
    >
      <BranchesList />
    </Layout>
  );
}
