import { Layout } from '@/components/shared/layout/layout';
import { EmissionsCalculator } from '@/features/emissions-calculator/emissions-calculator';

export default function CalculatorPage() {
  return (
    <Layout
      title="Carbon Footprint Calculator"
      description="What-if emissions preview without saving"
    >
      <EmissionsCalculator />
    </Layout>
  );
}
