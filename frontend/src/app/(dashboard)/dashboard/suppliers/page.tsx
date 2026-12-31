import { Layout } from '@/components/shared/layout/layout';
import { SuppliersList } from '@/features/suppliers/suppliers-list';

export default function SuppliersPage() {
  return (
    <Layout
      title="Suppliers"
      description="Supplier management"
    >
      <SuppliersList />
    </Layout>
  );
}
