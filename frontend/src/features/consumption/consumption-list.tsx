'use client';

import { useEffect, useState } from 'react';
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  Input,
  Modal,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui';
import { apiFetch } from '@/lib/api';
import {
  ConsumptionForm,
  type BranchOption,
  type ConsumptionFormValues,
  type DepartmentOption,
  type ResourceType,
} from './consumption-form';

interface ConsumptionRecordItem {
  id: string;
  branchId?: string | null;
  departmentId?: string | null;
  resourceType: ResourceType;
  quantity: string | number;
  unit: string;
  periodStart: string;
  periodEnd: string;
  status: 'DRAFT' | 'SUBMITTED' | 'VERIFIED' | 'REJECTED';
  branch?: { id: string; name: string } | null;
  department?: { id: string; name: string } | null;
  emissionRecord?: {
    kgCO2e: string | number;
    scope: string;
    factorSnapshot?: { sourceLabel?: string } | null;
  } | null;
}

export function ConsumptionList() {
  const [records, setRecords] = useState<ConsumptionRecordItem[] | null>(null);
  const [branches, setBranches] = useState<BranchOption[]>([]);
  const [departments, setDepartments] = useState<DepartmentOption[]>([]);

  // Filters
  const [branchFilter, setBranchFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [resourceFilter, setResourceFilter] = useState('');
  const [fromFilter, setFromFilter] = useState('');
  const [toFilter, setToFilter] = useState('');

  // Status & feedback
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Create / Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ConsumptionRecordItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadOptions() {
      try {
        const [branchesPayload, deptsPayload] = await Promise.all([
          apiFetch<BranchOption[]>('/branches?page=1&limit=100'),
          apiFetch<DepartmentOption[]>('/departments?page=1&limit=100'),
        ]);
        if (!cancelled) {
          setBranches(branchesPayload.data);
          setDepartments(deptsPayload.data);
        }
      } catch {
        // Non-blocking; selects remain empty if lookups fail
      }
    }

    loadOptions();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setError(null);
      try {
        const params = new URLSearchParams({ page: '1', limit: '50' });
        if (branchFilter) params.set('branchId', branchFilter);
        if (departmentFilter) params.set('departmentId', departmentFilter);
        if (statusFilter) params.set('status', statusFilter);
        if (resourceFilter) params.set('resourceType', resourceFilter);
        if (fromFilter) params.set('from', fromFilter);
        if (toFilter) params.set('to', toFilter);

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
  }, [
    branchFilter,
    departmentFilter,
    statusFilter,
    resourceFilter,
    fromFilter,
    toFilter,
    reloadKey,
  ]);

  function openCreate() {
    setEditing(null);
    setFormError(null);
    setModalOpen(true);
  }

  function openEdit(record: ConsumptionRecordItem) {
    setEditing(record);
    setFormError(null);
    setModalOpen(true);
  }

  async function handleSave(values: ConsumptionFormValues) {
    setSaving(true);
    setFormError(null);
    setFeedback(null);

    const qty = Number(values.quantity);
    if (!Number.isFinite(qty) || qty <= 0) {
      setFormError('Quantity must be greater than zero.');
      setSaving(false);
      return;
    }
    if (values.periodEnd < values.periodStart) {
      setFormError('Period end must be on or after period start.');
      setSaving(false);
      return;
    }

    const body = {
      ...(values.branchId ? { branchId: values.branchId } : {}),
      ...(values.departmentId ? { departmentId: values.departmentId } : {}),
      resourceType: values.resourceType,
      quantity: qty,
      unit: values.unit,
      periodStart: values.periodStart,
      periodEnd: values.periodEnd,
    };

    try {
      if (editing) {
        await apiFetch(`/consumption-records/${editing.id}`, {
          method: 'PATCH',
          body: JSON.stringify(body),
        });
        setFeedback('Consumption record updated and emissions recalculated.');
      } else {
        await apiFetch('/consumption-records', {
          method: 'POST',
          body: JSON.stringify(body),
        });
        setFeedback('Consumption record created as DRAFT.');
      }
      setModalOpen(false);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save consumption record');
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmitRecord(id: string) {
    setSubmittingId(id);
    setError(null);
    setFeedback(null);
    try {
      await apiFetch(`/consumption-records/${id}/submit`, { method: 'POST' });
      setFeedback('Consumption record submitted for auditor verification.');
      setReloadKey((k) => k + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit record');
    } finally {
      setSubmittingId(null);
    }
  }

  const visibleDepartments = branchFilter
    ? departments.filter((d) => d.branchId === branchFilter)
    : departments;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-3">
          <Select
            aria-label="Filter by branch"
            value={branchFilter}
            onChange={(e) => {
              setBranchFilter(e.target.value);
              setDepartmentFilter('');
            }}
          >
            <option value="">All branches</option>
            {branches.map((branch) => (
              <option key={branch.id} value={branch.id}>
                {branch.name}
              </option>
            ))}
          </Select>

          <Select
            aria-label="Filter by department"
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
          >
            <option value="">All departments</option>
            {visibleDepartments.map((dept) => (
              <option key={dept.id} value={dept.id}>
                {dept.name}
              </option>
            ))}
          </Select>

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

          <Input
            aria-label="Filter from date"
            type="date"
            value={fromFilter}
            onChange={(e) => setFromFilter(e.target.value)}
          />
          <Input
            aria-label="Filter to date"
            type="date"
            value={toFilter}
            onChange={(e) => setToFilter(e.target.value)}
          />
        </div>

        <Button onClick={openCreate}>New record</Button>
      </div>

      {feedback && (
        <div className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-800">
          {feedback}
        </div>
      )}

      {!error && records === null && (
        <p className="text-sm text-slate-500">Loading consumption records…</p>
      )}

      {error && (
        <ErrorState
          title="Could not load consumption records"
          description={error}
          onRetry={() => setReloadKey((k) => k + 1)}
        />
      )}

      {!error && records !== null && records.length === 0 && (
        <EmptyState
          title="No consumption records found"
          description="Create a consumption record to start tracking resource usage and emissions."
        />
      )}

      {!error && records !== null && records.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Period</TableHead>
              <TableHead>Branch / Dept</TableHead>
              <TableHead>Resource</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Emissions (kgCO₂e)</TableHead>
              <TableHead>Scope</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {records.map((rec) => {
              const canEdit = rec.status === 'DRAFT' || rec.status === 'REJECTED';
              const canSubmit = rec.status === 'DRAFT';
              return (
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
                    <div>
                      {rec.emissionRecord
                        ? Number(rec.emissionRecord.kgCO2e).toLocaleString()
                        : '—'}
                    </div>
                    {rec.emissionRecord?.factorSnapshot?.sourceLabel && (
                      <div className="text-xs text-slate-500">
                        {rec.emissionRecord.factorSnapshot.sourceLabel}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    {rec.emissionRecord ? (
                      <Badge>{rec.emissionRecord.scope.replace('_', ' ')}</Badge>
                    ) : (
                      '—'
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge>{rec.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex gap-2">
                      {canEdit && (
                        <Button variant="outline" size="sm" onClick={() => openEdit(rec)}>
                          Edit
                        </Button>
                      )}
                      {canSubmit && (
                        <Button
                          size="sm"
                          disabled={submittingId === rec.id}
                          onClick={() => handleSubmitRecord(rec.id)}
                        >
                          {submittingId === rec.id ? 'Submitting…' : 'Submit'}
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit consumption record' : 'New consumption record'}
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="consumption-form" disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Create record'}
            </Button>
          </>
        }
      >
        <ConsumptionForm
          key={editing?.id ?? 'new'}
          id="consumption-form"
          branches={branches}
          departments={departments}
          error={formError}
          initialValues={
            editing
              ? {
                  branchId: editing.branchId ?? '',
                  departmentId: editing.departmentId ?? '',
                  resourceType: editing.resourceType,
                  quantity: String(editing.quantity),
                  unit: editing.unit,
                  periodStart: editing.periodStart.slice(0, 10),
                  periodEnd: editing.periodEnd.slice(0, 10),
                }
              : undefined
          }
          onSubmit={handleSave}
        />
      </Modal>
    </div>
  );
}
