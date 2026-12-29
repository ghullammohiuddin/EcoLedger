'use client';

import { useState } from 'react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ErrorState,
  Input,
  Select,
} from '@/components/ui';
import { apiFetch } from '@/lib/api';

type ResourceType = 'ELECTRICITY' | 'FUEL' | 'WATER' | 'TRAVEL' | 'PURCHASED_GOODS';

interface CalculationPreview {
  kgCO2e: number;
  scope: string;
  convertedQuantity: number;
  canonicalUnit: string;
  factorSnapshot: {
    unit: string;
    kgCO2ePerUnit: number;
    sourceLabel: string;
  };
}

const DEFAULT_UNITS: Record<ResourceType, string[]> = {
  ELECTRICITY: ['kWh', 'MWh', 'Wh'],
  FUEL: ['liters', 'gallons', 'mL'],
  WATER: ['cubic meters', 'liters'],
  TRAVEL: ['kilometers', 'miles', 'meters'],
  PURCHASED_GOODS: ['USD'],
};

export function EmissionsCalculator() {
  const [resourceType, setResourceType] = useState<ResourceType>('ELECTRICITY');
  const [quantity, setQuantity] = useState('1000');
  const [unit, setUnit] = useState('kWh');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CalculationPreview | null>(null);

  function handleResourceChange(next: ResourceType) {
    setResourceType(next);
    setUnit(DEFAULT_UNITS[next][0]);
    setResult(null);
    setError(null);
  }

  async function handleCalculate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const payload = await apiFetch<CalculationPreview>('/emissions/calculate', {
        method: 'POST',
        body: JSON.stringify({
          resourceType,
          quantity: Number(quantity),
          unit,
        }),
      });
      setResult(payload.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to calculate emissions');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Carbon Footprint Calculator</CardTitle>
        <CardDescription>
          Preview estimated emissions without saving a consumption record. Factors labelled
          &quot;Sample (demo data)&quot; are for demonstration only.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <form onSubmit={handleCalculate} className="grid gap-4 md:grid-cols-4 md:items-end">
          <div className="space-y-1">
            <label htmlFor="calc-resource" className="text-sm font-medium text-slate-700">
              Resource type
            </label>
            <Select
              id="calc-resource"
              value={resourceType}
              onChange={(e) => handleResourceChange(e.target.value as ResourceType)}
            >
              <option value="ELECTRICITY">Electricity (Scope 2)</option>
              <option value="FUEL">Fuel (Scope 1)</option>
              <option value="WATER">Water (Scope 3)</option>
              <option value="TRAVEL">Business Travel (Scope 3)</option>
              <option value="PURCHASED_GOODS">Purchased Goods (Scope 3)</option>
            </Select>
          </div>

          <div className="space-y-1">
            <label htmlFor="calc-quantity" className="text-sm font-medium text-slate-700">
              Quantity
            </label>
            <Input
              id="calc-quantity"
              type="number"
              min="0.0001"
              step="any"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="calc-unit" className="text-sm font-medium text-slate-700">
              Unit
            </label>
            <Select id="calc-unit" value={unit} onChange={(e) => setUnit(e.target.value)}>
              {DEFAULT_UNITS[resourceType].map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </Select>
          </div>

          <Button type="submit" disabled={loading}>
            {loading ? 'Calculating…' : 'Calculate'}
          </Button>
        </form>

        {error && (
          <ErrorState
            title="Calculation failed"
            description={error}
            onRetry={() => setError(null)}
          />
        )}

        {result && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-emerald-900">Estimated Emissions</p>
              <Badge>{result.scope.replace('_', ' ')}</Badge>
            </div>
            <p className="text-3xl font-semibold text-emerald-950">
              {result.kgCO2e.toLocaleString()} kgCO₂e
            </p>
            <p className="text-xs text-emerald-800">
              Converted quantity: {result.convertedQuantity} {result.canonicalUnit} ×{' '}
              {result.factorSnapshot.kgCO2ePerUnit} kgCO₂e/{result.factorSnapshot.unit} (
              {result.factorSnapshot.sourceLabel})
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
