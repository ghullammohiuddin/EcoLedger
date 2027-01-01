'use client';

import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { apiFetch } from '@/lib/api';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  ErrorState,
} from '@/components/ui';

interface SummaryBucket {
  key: string;
  label: string;
  kgCO2e: number;
  recordCount: number;
}

interface EmissionsSummary {
  groupBy: string;
  verifiedOnly: boolean;
  totalKgCO2e: number;
  recordCount: number;
  buckets: SummaryBucket[];
}

export function EmissionsSummary() {
  const [summary, setSummary] = useState<EmissionsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const payload = await apiFetch<EmissionsSummary>(
          '/emissions/summary?groupBy=scope&verifiedOnly=true'
        );
        if (!cancelled) setSummary(payload.data);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load emissions summary');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  if (loading) {
    return <p className="text-sm text-slate-500">Loading emissions summary...</p>;
  }

  if (error) {
    return (
      <ErrorState
        title="Could not load emissions summary"
        description={error}
        onRetry={() => setReloadKey((key) => key + 1)}
      />
    );
  }

  if (!summary || summary.buckets.length === 0) {
    return (
      <EmptyState
        title="No verified emissions yet"
        description="Verified emission records will appear here."
      />
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Emissions by Scope (verified)</CardTitle>
        <CardDescription>
          Total: {summary.totalKgCO2e} kgCO2e across {summary.recordCount} verified record
          {summary.recordCount === 1 ? '' : 's'}.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={summary.buckets} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="label" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="kgCO2e" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
