import { Layout } from '@/components/shared/layout/layout';
import { ConsumptionList } from '@/features/consumption/consumption-list';

export default function ConsumptionPage() {
  return (
    <Layout
      title="Consumption"
      description="Resource consumption records"
    >
      <ConsumptionList />
    </Layout>
  );
}
