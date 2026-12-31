import { Layout } from '@/components/shared/layout/layout';
import { EmissionFactorsList } from '@/features/emissions-calculator/emission-factors-list';

export default function EmissionFactorsPage() {
  return (
    <Layout
      title="Emission Factors"
      description="Emission factor configuration (sample values are demo data)"
    >
      <EmissionFactorsList />
    </Layout>
  );
}
