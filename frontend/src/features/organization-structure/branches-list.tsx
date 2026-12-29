'use client';

import { useEffect, useState } from 'react';
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  Input,
  Modal,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui';
import { apiFetch } from '@/lib/api';

interface Branch {
  id: string;
  name: string;
  location?: string | null;
  isActive?: boolean;
}

export function BranchesList() {
  const [branches, setBranches] = useState<Branch[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [includeInactive, setIncludeInactive] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  // Create / Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Branch | null>(null);
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Deactivate state
  const [deactivatingId, setDeactivatingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setError(null);
      try {
        const params = new URLSearchParams({
          page: '1',
          limit: '50',
          includeInactive: includeInactive ? 'true' : 'false',
        });
        if (search.trim()) params.set('search', search.trim());

        const payload = await apiFetch<Branch[]>(`/branches?${params.toString()}`);
        if (!cancelled) setBranches(payload.data);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load branches');
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [search, includeInactive, reloadKey]);

  function openCreate() {
    setEditing(null);
    setName('');
    setLocation('');
    setFormError(null);
    setModalOpen(true);
  }

  function openEdit(branch: Branch) {
    setEditing(branch);
    setName(branch.name);
    setLocation(branch.location ?? '');
    setFormError(null);
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    setFeedback(null);

    try {
      const trimmedName = name.trim();
      const trimmedLocation = location.trim();

      if (trimmedName.length < 2) {
        setFormError('Branch name must be at least 2 characters.');
        return;
      }

      if (editing) {
        await apiFetch(`/branches/${editing.id}`, {
          method: 'PATCH',
          body: JSON.stringify({
            name: trimmedName,
            location: trimmedLocation || null,
          }),
        });
        setFeedback(`Updated branch "${trimmedName}".`);
      } else {
        await apiFetch('/branches', {
          method: 'POST',
          body: JSON.stringify({
            name: trimmedName,
            ...(trimmedLocation ? { location: trimmedLocation } : {}),
          }),
        });
        setFeedback(`Created branch "${trimmedName}".`);
      }

      setModalOpen(false);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save branch');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeactivate(branch: Branch) {
    setDeactivatingId(branch.id);
    setError(null);
    setFeedback(null);
    try {
      await apiFetch(`/branches/${branch.id}`, { method: 'DELETE' });
      setFeedback(`Deactivated branch "${branch.name}".`);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to deactivate branch');
    } finally {
      setDeactivatingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <Input
            aria-label="Search branches"
            placeholder="Search branches…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-64"
          />
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={includeInactive}
              onChange={(e) => setIncludeInactive(e.target.checked)}
              className="rounded border-slate-300"
            />
            Show inactive
          </label>
        </div>
        <Button onClick={openCreate}>New branch</Button>
      </div>

      {feedback && (
        <div className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-800">
          {feedback}
        </div>
      )}

      {error && (
        <ErrorState
          title="Could not load branches"
          description={error}
          onRetry={() => setReloadKey((k) => k + 1)}
        />
      )}

      {!error && branches === null && (
        <p className="text-sm text-slate-500">Loading branches…</p>
      )}

      {!error && branches !== null && branches.length === 0 && (
        <EmptyState
          title="No branches yet"
          description="Create your first branch to organize departments and resource consumption."
        />
      )}

      {!error && branches !== null && branches.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {branches.map((branch) => {
              const isActive = branch.isActive !== false;
              return (
                <TableRow key={branch.id}>
                  <TableCell className="font-medium text-slate-900">{branch.name}</TableCell>
                  <TableCell>{branch.location ?? '—'}</TableCell>
                  <TableCell>
                    <Badge>{isActive ? 'ACTIVE' : 'INACTIVE'}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => openEdit(branch)}>
                        Edit
                      </Button>
                      {isActive && (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={deactivatingId === branch.id}
                          onClick={() => handleDeactivate(branch)}
                        >
                          {deactivatingId === branch.id ? 'Deactivating…' : 'Deactivate'}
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
        title={editing ? 'Edit branch' : 'New branch'}
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="branch-form" disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Create branch'}
            </Button>
          </>
        }
      >
        <form id="branch-form" onSubmit={handleSave} className="space-y-4">
          {formError && (
            <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {formError}
            </p>
          )}
          <div className="space-y-1">
            <label htmlFor="branch-name" className="text-sm font-medium text-slate-700">
              Branch name
            </label>
            <Input
              id="branch-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. North Plant"
              required
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="branch-location" className="text-sm font-medium text-slate-700">
              Location (optional)
            </label>
            <Input
              id="branch-location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. 789 Windmill Industrial Park"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
