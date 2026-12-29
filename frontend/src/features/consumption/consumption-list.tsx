'use client';

import { useEffect, useState } from 'react';
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui';
import { apiFetch } from '@/lib/api';

interface ConsumptionRecordItem {
  id: string;
  resourceType: string;
  quantity: string | number;
  unit: string;
  periodStart: string;
  periodEnd: string;
  status: 'DRAFT' | 'SUBMITTED' | 'VERIFIED' | 'REJECTED';
  branch?: { id: string; name: string } | null;
  department?: { id: string; name: string } | null;
  emissionRecord?: { kgCO2e: string | number; scope: string } | null;
}

export function ConsumptionList() {
  const [records, setRecords] = useState<ConsumptionRecordItem[] | null>(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [resourceFilter, setResourceFilter] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setError(null);
      try {
        const params = new URLSearchParams({ page: '1', limit: '20' });
        if (statusFilter) params.set('status', statusFilter);
        if (resourceFilter) params.set('resourceType', resourceFilter);

        const payload = await apiFetch<ConsumptionRecordItem[]>(
          `/consumption-records?${params.toString()}`
        );
        if (!cancelled) setRecords(payload.data);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load consumption records');
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [statusFilter, resourceFilter, reloadKey]);

  async function handleSubmit(id: string) {
    setSubmittingId(id);
    setError(null);
    try {
      await apiFetch(`/consumption-records/${id}/submit`, { method: 'POST' });
      setReloadKey((k) => k + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit record');
    } finally {
      setSubmittingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <Select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="SUBMITTED">Submitted</option>
          <option value="VERIFIED">Verified</option>
          <option value="REJECTED">Rejected</option>
        </Select>

        <Select
          aria-label="Filter by resource type"
          value={resourceFilter}
          onChange={(e) => setResourceFilter(e.target.value)}
        >
          <option value="">All resources</option>
          <option value="ELECTRICITY">Electricity</option>
          <option value="FUEL">Fuel</option>
          <option value="WATER">Water</option>
          <option value="TRAVEL">Business Travel</option>
          <option value="PURCHASED_GOODS">Purchased Goods</option>
        </Select>
      </div>

      {records === null && !error && (
        <p className="text-sm text-slate-500">Loading consumption records…</p>
      )}

      {error && (
        <ErrorState
          title="Could not load consumption records"
          description={error}
          onRetry={() => setReloadKey((k) => k + 1)}
        />
      )}

      {records !== null && records.length === 0 && !error && (
        <EmptyState
          title="No consumption records found"
          description="Create a consumption record to start tracking resource usage and emissions."
        />
      )}

      {records !== null && records.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Period</TableHead>
              <TableHead>Branch / Dept</TableHead>
              <TableHead>Resource</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Emissions (kgCO₂e)</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {records.map((rec) => (
              <TableRow key={rec.id}>
                <TableCell>{rec.periodStart.slice(0, 7)}</TableCell>
                <TableCell>
                  {rec.branch?.name ?? '—'} / {rec.department?.name ?? '—'}
                </TableCell>
                <TableCell>{rec.resourceType}</TableCell>
                <TableCell>
                  {Number(rec.quantity).toLocaleString()} {rec.unit}
                </TableCell>
                <TableCell>
                  {rec.emissionRecord ? Number(rec.emissionRecord.kgCO2e).toLocaleString() : '—'}
                </TableCell>
                <TableCell>
                  <Badge>{rec.status}</Badge>
                </TableCell>
                <TableCell>
                  {rec.status === 'DRAFT' && (
                    <Button
                      size="sm"
                      disabled={submittingId === rec.id}
                      onClick={() => handleSubmit(rec.id)}
                    >
                      {submittingId === rec.id ? 'Submitting…' : 'Submit'}
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
