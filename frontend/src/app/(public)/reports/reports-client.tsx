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
  EmptyState,
  ErrorState,
  Input,
} from '@/components/ui';

export interface PublicReportItem {
  id: string;
  title: string;
  periodStart: string;
  periodEnd: string;
  snapshot: Record<string, unknown> | null;
  fileUrl: string | null;
  isPublic: boolean;
  createdAt: string;
  organization: {
    name: string;
    industry: string | null;
  };
}

function formatPeriod(startIso: string, endIso: string): string {
  const start = new Date(startIso);
  const end = new Date(endIso);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return 'Reporting period';
  }
  const fmt = new Intl.DateTimeFormat(undefined, { month: 'short', year: 'numeric' });
  return `${fmt.format(start)} – ${fmt.format(end)}`;
}

export function ReportsListClient() {
  const [reports, setReports] = useState<PublicReportItem[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadReports = useCallback(async (query: string) => {
    setLoading(true);
    setError(null);
    try {
      const qs = query.trim()
        ? `?search=${encodeURIComponent(query.trim())}&page=1&limit=20`
        : '?page=1&limit=20';
      const response = await apiFetch<PublicReportItem[]>(`/public/reports${qs}`);
      setReports(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load published sustainability reports.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReports('');
  }, [loadReports]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Input
          type="search"
          aria-label="Search published sustainability reports"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              void loadReports(search);
            }
          }}
          placeholder="Search by report title or organization..."
          className="sm:max-w-md"
        />
        <button
          type="button"
          onClick={() => void loadReports(search)}
          className="inline-flex h-9 items-center justify-center rounded-full bg-forest-green px-5 font-label text-label-md text-white hover:bg-secondary"
        >
          Search Reports
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-gutter-lg md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-48 animate-pulse rounded-lg border border-outline-variant bg-white"
            />
          ))}
        </div>
      ) : error ? (
        <ErrorState
          title="Could not load published reports"
          description={error}
          onRetry={() => void loadReports(search)}
        />
      ) : reports.length === 0 ? (
        <EmptyState
          title="No published ESG reports yet"
          description="Published organization reports marked public will appear here once released."
        />
      ) : (
        <div className="grid grid-cols-1 gap-gutter-lg md:grid-cols-2 lg:grid-cols-3">
          {reports.map((report) => (
            <Card
              key={report.id}
              className="flex flex-col border-outline-variant bg-white transition-all duration-card-hover hover:-translate-y-1 hover:border-forest-green"
            >
              <CardHeader>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <Badge variant="success">Published</Badge>
                  <span className="font-metric text-label-md text-on-surface-variant">
                    {formatPeriod(report.periodStart, report.periodEnd)}
                  </span>
                </div>
                <CardTitle className="font-title text-charcoal">{report.title}</CardTitle>
                <CardDescription className="text-on-surface-variant">
                  {report.organization.name}
                  {report.organization.industry ? ` · ${report.organization.industry}` : ''}
                </CardDescription>
              </CardHeader>
              <CardContent className="mt-auto flex items-center justify-between border-t border-outline-variant pt-4">
                <Link
                  href={`/reports/${report.id}`}
                  className="font-label text-label-md text-forest-green hover:underline"
                >
                  View Report Details →
                </Link>
                {report.fileUrl ? (
                  <a
                    href={report.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-label text-label-md text-on-surface-variant hover:text-forest-green"
                  >
                    PDF
                  </a>
                ) : null}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
