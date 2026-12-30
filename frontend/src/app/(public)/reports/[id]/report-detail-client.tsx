'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ErrorState,
} from '@/components/ui';
import type { PublicReportItem } from '../reports-client';

function formatDateRange(startIso: string, endIso: string): string {
  const start = new Date(startIso);
  const end = new Date(endIso);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return 'Reporting period';
  }
  const fmt = new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  return `${fmt.format(start)} – ${fmt.format(end)}`;
}

function getNumericMetric(
  snapshot: Record<string, unknown> | null,
  keys: string[]
): number | null {
  if (!snapshot) return null;
  for (const key of keys) {
    const val = snapshot[key];
    if (typeof val === 'number' && Number.isFinite(val)) {
      return val;
    }
  }
  return null;
}

export function ReportDetailClient({ id }: { id: string }) {
  const [report, setReport] = useState<PublicReportItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadReport = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiFetch<PublicReportItem>(`/public/reports/${id}`);
      setReport(response.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'This sustainability report could not be found or is not public.'
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadReport();
  }, [loadReport]);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-32 animate-pulse rounded-lg border border-outline-variant bg-white" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="h-28 animate-pulse rounded-lg border border-outline-variant bg-white" />
          <div className="h-28 animate-pulse rounded-lg border border-outline-variant bg-white" />
          <div className="h-28 animate-pulse rounded-lg border border-outline-variant bg-white" />
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="space-y-4">
        <ErrorState
          title="Report unavailable"
          description={error ?? 'This report does not exist or is not published.'}
          onRetry={() => void loadReport()}
        />
        <Link
          href="/reports"
          className="inline-flex font-label text-label-md text-forest-green hover:underline"
        >
          ← Back to all published reports
        </Link>
      </div>
    );
  }

  const snapshot = report.snapshot;
  const totalKgCO2e = getNumericMetric(snapshot, ['totalKgCO2e', 'totalEmissionsKgCO2e']);
  const scope1 = getNumericMetric(snapshot, ['scope1KgCO2e', 'scope1']);
  const scope2 = getNumericMetric(snapshot, ['scope2KgCO2e', 'scope2']);
  const scope3 = getNumericMetric(snapshot, ['scope3KgCO2e', 'scope3']);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/reports"
          className="font-label text-label-md text-forest-green hover:underline"
        >
          ← Back to Sustainability Reports
        </Link>
        {report.fileUrl ? (
          <a
            href={report.fileUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-10 items-center justify-center rounded-full bg-forest-green px-5 font-label text-label-md text-white hover:bg-secondary"
          >
            Download PDF Report
          </a>
        ) : null}
      </div>

      <Card className="border-outline-variant bg-white">
        <CardHeader>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge variant="success">Verified &amp; Published</Badge>
            <Badge variant="outline">
              {formatDateRange(report.periodStart, report.periodEnd)}
            </Badge>
          </div>
          <CardTitle className="font-display text-headline-lg text-forest-green">
            {report.title}
          </CardTitle>
          <CardDescription className="text-on-surface-variant">
            {report.organization.name}
            {report.organization.industry ? ` · ${report.organization.industry}` : ''}
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Verified Emissions', value: totalKgCO2e },
          { label: 'Scope 1 · Direct', value: scope1 },
          { label: 'Scope 2 · Electricity', value: scope2 },
          { label: 'Scope 3 · Value Chain', value: scope3 },
        ].map((metric) => (
          <Card key={metric.label} className="border-outline-variant bg-white">
            <CardHeader>
              <CardDescription className="font-label text-label-md text-on-surface-variant">
                {metric.label}
              </CardDescription>
              <CardTitle className="font-metric text-headline-md tabular-nums text-forest-green">
                {metric.value !== null
                  ? `${metric.value.toLocaleString()} kg CO₂e`
                  : 'Not provided'}
              </CardTitle>
            </CardHeader>
          </Card>
        ))}
      </div>

      <Card className="border-outline-variant bg-white">
        <CardHeader>
          <CardTitle className="font-title text-forest-green">
            Published Snapshot Summary
          </CardTitle>
          <CardDescription className="text-on-surface-variant">
            Immutable JSON snapshot recorded at the time this report was published.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {snapshot && Object.keys(snapshot).length > 0 ? (
            <pre className="max-h-96 overflow-auto rounded-eco-md border border-outline-variant bg-warm-ivory p-4 font-mono text-xs text-charcoal">
              {JSON.stringify(snapshot, null, 2)}
            </pre>
          ) : (
            <p className="font-body text-body-sm text-on-surface-variant">
              No additional snapshot breakdown was included in this report.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
