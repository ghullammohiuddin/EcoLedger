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

type ResourceType =
  | 'ELECTRICITY'
  | 'FUEL'
  | 'WATER'
  | 'TRAVEL'
  | 'PURCHASED_GOODS';

type EmissionScope = 'SCOPE_1' | 'SCOPE_2' | 'SCOPE_3';

type Role =
  | 'PLATFORM_ADMIN'
  | 'ORG_ADMIN'
  | 'SUSTAINABILITY_MANAGER'
  | 'DEPT_MANAGER'
  | 'SUPPLIER'
  | 'AUDITOR';

const RESOURCE_TYPE_VALUES: ResourceType[] = [
  'ELECTRICITY',
  'FUEL',
  'WATER',
  'TRAVEL',
  'PURCHASED_GOODS',
];

const SCOPE_VALUES: EmissionScope[] = ['SCOPE_1', 'SCOPE_2', 'SCOPE_3'];

const MANAGE_ROLES: Role[] = [
  'PLATFORM_ADMIN',
  'ORG_ADMIN',
  'SUSTAINABILITY_MANAGER',
];

const RESOURCE_TYPE_LABELS: Record<ResourceType, string> = {
  ELECTRICITY: 'Electricity',
  FUEL: 'Fuel',
  WATER: 'Water',
  TRAVEL: 'Business travel',
  PURCHASED_GOODS: 'Purchased goods',
};

const SCOPE_LABELS: Record<EmissionScope, string> = {
  SCOPE_1: 'Scope 1',
  SCOPE_2: 'Scope 2',
  SCOPE_3: 'Scope 3',
};

interface EmissionFactor {
  id: string;
  organizationId: string | null;
  resourceType: ResourceType;
  unit: string;
  kgCO2ePerUnit: string | number;
  scope: EmissionScope;
  sourceLabel: string;
  validFrom: string;
  createdAt?: string;
  updatedAt?: string;
}

interface CurrentUser {
  id: string;
  email: string;
  role: Role;
  organizationId: string | null;
}

interface EmissionFactorFormValues {
  resourceType: ResourceType;
  unit: string;
  kgCO2ePerUnit: string;
  scope: EmissionScope;
  sourceLabel: string;
  validFrom: string;
}

const EMPTY_FORM: EmissionFactorFormValues = {
  resourceType: 'ELECTRICITY',
  unit: 'kWh',
  kgCO2ePerUnit: '0.45',
  scope: 'SCOPE_2',
  sourceLabel: 'Sample (demo data)',
  validFrom: '',
};

export function EmissionFactorsList() {
  const [factors, setFactors] = useState<EmissionFactor[] | null>(null);
  const [user, setUser] = useState<CurrentUser | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [resourceTypeFilter, setResourceTypeFilter] = useState('');
  const [scopeFilter, setScopeFilter] = useState('');
  const [includeGlobal, setIncludeGlobal] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  // Feedback / errors
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Create / Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<EmissionFactor | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState<EmissionFactorFormValues>(EMPTY_FORM);

  const canManage = user !== null && MANAGE_ROLES.includes(user.role);

  useEffect(() => {
    let cancelled = false;

    async function loadUser() {
      try {
        const payload = await apiFetch<CurrentUser>('/auth/me');
        if (!cancelled) setUser(payload.data);
      } catch {
        // Leave user null; create/edit/delete actions stay hidden.
      }
    }

    loadUser();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setError(null);
      try {
        const params = new URLSearchParams({ page: '1', limit: '100' });
        if (resourceTypeFilter) params.set('resourceType', resourceTypeFilter);
        if (scopeFilter) params.set('scope', scopeFilter);
        if (!includeGlobal) params.set('includeGlobal', 'false');

        const payload = await apiFetch<EmissionFactor[]>(
          `/emission-factors?${params.toString()}`
        );
        if (!cancelled) setFactors(payload.data);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load emission factors');
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [resourceTypeFilter, scopeFilter, includeGlobal, reloadKey]);

  function updateForm(patch: Partial<EmissionFactorFormValues>) {
    setForm((current) => ({ ...current, ...patch }));
  }

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setModalOpen(true);
  }

  function openEdit(factor: EmissionFactor) {
    setEditing(factor);
    setForm({
      resourceType: factor.resourceType,
      unit: factor.unit,
      kgCO2ePerUnit: String(factor.kgCO2ePerUnit),
      scope: factor.scope,
      sourceLabel: factor.sourceLabel,
      validFrom: factor.validFrom.slice(0, 10),
    });
    setFormError(null);
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const trimmedUnit = form.unit.trim();
    const trimmedSource = form.sourceLabel.trim();
    const kg = Number(form.kgCO2ePerUnit);

    if (trimmedUnit.length < 1) {
      setFormError('Unit is required.');
      return;
    }
    if (!Number.isFinite(kg) || kg <= 0) {
      setFormError('kgCO2ePerUnit must be a number greater than zero.');
      return;
    }
    if (trimmedSource.length < 2) {
      setFormError('Source label must be at least 2 characters.');
      return;
    }
    if (form.validFrom && Number.isNaN(new Date(form.validFrom).getTime())) {
      setFormError('Valid from must be a valid date.');
      return;
    }

    setSaving(true);
    setFormError(null);

    try {
      if (editing) {
        const patch = {
          unit: trimmedUnit,
          kgCO2ePerUnit: kg,
          scope: form.scope,
          sourceLabel: trimmedSource,
          ...(form.validFrom ? { validFrom: new Date(form.validFrom) } : {}),
        };
        await apiFetch(`/emission-factors/${editing.id}`, {
          method: 'PATCH',
          body: JSON.stringify(patch),
        });
        setFeedback(`Updated emission factor for ${RESOURCE_TYPE_LABELS[form.resourceType]}.`);
      } else {
        const body = {
          resourceType: form.resourceType,
          unit: trimmedUnit,
          kgCO2ePerUnit: kg,
          scope: form.scope,
          sourceLabel: trimmedSource,
          ...(form.validFrom ? { validFrom: new Date(form.validFrom) } : {}),
        };
        await apiFetch('/emission-factors', {
          method: 'POST',
          body: JSON.stringify(body),
        });
        setFeedback(`Created emission factor for ${RESOURCE_TYPE_LABELS[form.resourceType]}.`);
      }
      setModalOpen(false);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save emission factor');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(factor: EmissionFactor) {
    setDeletingId(factor.id);
    setError(null);
    setFeedback(null);
    try {
      await apiFetch(`/emission-factors/${factor.id}`, { method: 'DELETE' });
      setFeedback(`Deleted emission factor for ${RESOURCE_TYPE_LABELS[factor.resourceType]}.`);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete emission factor');
    } finally {
      setDeletingId(null);
    }
  }

  function canEditFactor(factor: EmissionFactor): boolean {
    if (!canManage || !user) return false;
    if (factor.organizationId === null) {
      return user.role === 'PLATFORM_ADMIN';
    }
    return factor.organizationId === user.organizationId;
  }

  function isSampleData(sourceLabel: string): boolean {
    return sourceLabel.startsWith('Sample (demo data)');
  }

  const searchTerm = search.trim().toLowerCase();
  const visibleFactors = (factors ?? []).filter((factor) => {
    if (searchTerm) {
      const haystack = [
        factor.resourceType,
        factor.unit,
        factor.sourceLabel,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(searchTerm)) return false;
    }
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <Input
            aria-label="Search emission factors"
            placeholder="Search factors"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-64"
          />
          <Select
            aria-label="Filter by resource type"
            value={resourceTypeFilter}
            onChange={(e) => setResourceTypeFilter(e.target.value)}
          >
            <option value="">All resources</option>
            {RESOURCE_TYPE_VALUES.map((value) => (
              <option key={value} value={value}>
                {RESOURCE_TYPE_LABELS[value]}
              </option>
            ))}
          </Select>
          <Select
            aria-label="Filter by scope"
            value={scopeFilter}
            onChange={(e) => setScopeFilter(e.target.value)}
          >
            <option value="">All scopes</option>
            {SCOPE_VALUES.map((value) => (
              <option key={value} value={value}>
                {SCOPE_LABELS[value]}
              </option>
            ))}
          </Select>
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={includeGlobal}
              onChange={(e) => setIncludeGlobal(e.target.checked)}
              className="rounded border-slate-300"
            />
            Include global defaults
          </label>
        </div>
        {canManage && <Button onClick={openCreate}>New factor</Button>}
      </div>

      {feedback && (
        <div className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-800">
          {feedback}
        </div>
      )}

      {error && (
        <ErrorState
          title="Could not load emission factors"
          description={error}
          onRetry={() => setReloadKey((k) => k + 1)}
        />
      )}

      {!error && factors === null && (
        <p className="text-sm text-slate-500">Loading emission factors...</p>
      )}

      {!error && factors !== null && visibleFactors.length === 0 && (
        <EmptyState
          title="No emission factors found"
          description="Create an emission factor to define how resource usage becomes kgCO2e."
        />
      )}

      {!error && visibleFactors.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Resource type</TableHead>
              <TableHead>Scope</TableHead>
              <TableHead>Unit</TableHead>
              <TableHead>kgCO2ePerUnit</TableHead>
              <TableHead>Source label</TableHead>
              <TableHead>Valid from</TableHead>
              <TableHead>Origin</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleFactors.map((factor) => (
              <TableRow key={factor.id}>
                <TableCell className="font-medium text-slate-900">
                  {RESOURCE_TYPE_LABELS[factor.resourceType]}
                </TableCell>
                <TableCell>{SCOPE_LABELS[factor.scope]}</TableCell>
                <TableCell>{factor.unit}</TableCell>
                <TableCell>{String(factor.kgCO2ePerUnit)}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <span>{factor.sourceLabel}</span>
                    {isSampleData(factor.sourceLabel) && (
                      <Badge variant="secondary">Sample (demo data)</Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell>{factor.validFrom.slice(0, 10)}</TableCell>
                <TableCell>
                  {factor.organizationId === null
                    ? 'Global default'
                    : 'Organization override'}
                </TableCell>
                <TableCell className="text-right">
                  <div className="inline-flex gap-2">
                    {canEditFactor(factor) && (
                      <Button variant="outline" size="sm" onClick={() => openEdit(factor)}>
                        Edit
                      </Button>
                    )}
                    {canEditFactor(factor) && (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={deletingId === factor.id}
                        onClick={() => handleDelete(factor)}
                      >
                        {deletingId === factor.id ? 'Deleting...' : 'Delete'}
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit emission factor' : 'New emission factor'}
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="emission-factor-form" disabled={saving}>
              {saving ? 'Saving...' : editing ? 'Save changes' : 'Create factor'}
            </Button>
          </>
        }
      >
        <form id="emission-factor-form" onSubmit={handleSave} className="space-y-4">
          {formError && (
            <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {formError}
            </p>
          )}
          <div className="space-y-1">
            <label htmlFor="factor-resource-type" className="text-sm font-medium text-slate-700">
              Resource type
            </label>
            <Select
              id="factor-resource-type"
              value={form.resourceType}
              onChange={(e) => updateForm({ resourceType: e.target.value as ResourceType })}
            >
              {RESOURCE_TYPE_VALUES.map((value) => (
                <option key={value} value={value}>
                  {RESOURCE_TYPE_LABELS[value]}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1">
            <label htmlFor="factor-unit" className="text-sm font-medium text-slate-700">
              Unit
            </label>
            <Input
              id="factor-unit"
              value={form.unit}
              onChange={(e) => updateForm({ unit: e.target.value })}
              placeholder="e.g. kWh"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="factor-kgco2e" className="text-sm font-medium text-slate-700">
              kgCO2ePerUnit
            </label>
            <Input
              id="factor-kgco2e"
              type="number"
              step="any"
              min="0"
              value={form.kgCO2ePerUnit}
              onChange={(e) => updateForm({ kgCO2ePerUnit: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="factor-scope" className="text-sm font-medium text-slate-700">
              Scope
            </label>
            <Select
              id="factor-scope"
              value={form.scope}
              onChange={(e) => updateForm({ scope: e.target.value as EmissionScope })}
            >
              {SCOPE_VALUES.map((value) => (
                <option key={value} value={value}>
                  {SCOPE_LABELS[value]}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1">
            <label htmlFor="factor-source" className="text-sm font-medium text-slate-700">
              Source label
            </label>
            <Input
              id="factor-source"
              value={form.sourceLabel}
              onChange={(e) => updateForm({ sourceLabel: e.target.value })}
              placeholder="e.g. Sample (demo data) - grid electricity average"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="factor-valid-from" className="text-sm font-medium text-slate-700">
              Valid from (optional)
            </label>
            <Input
              id="factor-valid-from"
              type="date"
              value={form.validFrom}
              onChange={(e) => updateForm({ validFrom: e.target.value })}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
