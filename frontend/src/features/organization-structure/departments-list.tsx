'use client';

import { useEffect, useState } from 'react';
import {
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

interface BranchOption {
  id: string;
  name: string;
}

interface Department {
  id: string;
  branchId: string;
  name: string;
  branch?: { id: string; name: string } | null;
}

export function DepartmentsList() {
  const [departments, setDepartments] = useState<Department[] | null>(null);
  const [branches, setBranches] = useState<BranchOption[]>([]);
  const [branchFilter, setBranchFilter] = useState('');
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Create / Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);
  const [name, setName] = useState('');
  const [selectedBranchId, setSelectedBranchId] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadBranches() {
      try {
        const payload = await apiFetch<BranchOption[]>('/branches?page=1&limit=100');
        if (!cancelled) setBranches(payload.data);
      } catch {
        // Non-blocking; filter/select will remain empty if branches fail
      }
    }

    loadBranches();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadDepartments() {
      setError(null);
      try {
        const params = new URLSearchParams({ page: '1', limit: '50' });
        if (branchFilter) params.set('branchId', branchFilter);
        if (search.trim()) params.set('search', search.trim());

        const payload = await apiFetch<Department[]>(`/departments?${params.toString()}`);
        if (!cancelled) setDepartments(payload.data);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load departments');
        }
      }
    }

    loadDepartments();
    return () => {
      cancelled = true;
    };
  }, [branchFilter, search, reloadKey]);

  function openCreate() {
    setEditing(null);
    setName('');
    setSelectedBranchId(branchFilter || branches[0]?.id || '');
    setFormError(null);
    setModalOpen(true);
  }

  function openEdit(dept: Department) {
    setEditing(dept);
    setName(dept.name);
    setSelectedBranchId(dept.branchId);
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
      if (trimmedName.length < 2) {
        setFormError('Department name must be at least 2 characters.');
        return;
      }
      if (!selectedBranchId) {
        setFormError('Please select a branch.');
        return;
      }

      if (editing) {
        await apiFetch(`/departments/${editing.id}`, {
          method: 'PATCH',
          body: JSON.stringify({
            name: trimmedName,
            branchId: selectedBranchId,
          }),
        });
        setFeedback(`Updated department "${trimmedName}".`);
      } else {
        await apiFetch('/departments', {
          method: 'POST',
          body: JSON.stringify({
            name: trimmedName,
            branchId: selectedBranchId,
          }),
        });
        setFeedback(`Created department "${trimmedName}".`);
      }

      setModalOpen(false);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save department');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(dept: Department) {
    setDeletingId(dept.id);
    setError(null);
    setFeedback(null);
    try {
      await apiFetch(`/departments/${dept.id}`, { method: 'DELETE' });
      setFeedback(`Deleted department "${dept.name}".`);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete department');
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <Input
            aria-label="Search departments"
            placeholder="Search departments…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-60"
          />
          <Select
            aria-label="Filter by branch"
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
          >
            <option value="">All branches</option>
            {branches.map((branch) => (
              <option key={branch.id} value={branch.id}>
                {branch.name}
              </option>
            ))}
          </Select>
        </div>
        <Button onClick={openCreate}>New department</Button>
      </div>

      {feedback && (
        <div className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-800">
          {feedback}
        </div>
      )}

      {error && (
        <ErrorState
          title="Could not load departments"
          description={error}
          onRetry={() => setReloadKey((k) => k + 1)}
        />
      )}

      {!error && departments === null && (
        <p className="text-sm text-slate-500">Loading departments…</p>
      )}

      {!error && departments !== null && departments.length === 0 && (
        <EmptyState
          title="No departments found"
          description="Add a department under a branch to start tracking consumption."
        />
      )}

      {!error && departments !== null && departments.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Department</TableHead>
              <TableHead>Branch</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {departments.map((dept) => (
              <TableRow key={dept.id}>
                <TableCell className="font-medium text-slate-900">{dept.name}</TableCell>
                <TableCell>{dept.branch?.name ?? '—'}</TableCell>
                <TableCell className="text-right">
                  <div className="inline-flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => openEdit(dept)}>
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={deletingId === dept.id}
                      onClick={() => handleDelete(dept)}
                    >
                      {deletingId === dept.id ? 'Deleting…' : 'Delete'}
                    </Button>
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
        title={editing ? 'Edit department' : 'New department'}
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="department-form" disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Create department'}
            </Button>
          </>
        }
      >
        <form id="department-form" onSubmit={handleSave} className="space-y-4">
          {formError && (
            <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {formError}
            </p>
          )}
          <div className="space-y-1">
            <label htmlFor="dept-branch" className="text-sm font-medium text-slate-700">
              Branch
            </label>
            <Select
              id="dept-branch"
              value={selectedBranchId}
              onChange={(e) => setSelectedBranchId(e.target.value)}
              required
            >
              <option value="">Select branch…</option>
              {branches.map((branch) => (
                <option key={branch.id} value={branch.id}>
                  {branch.name}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1">
            <label htmlFor="dept-name" className="text-sm font-medium text-slate-700">
              Department name
            </label>
            <Input
              id="dept-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Manufacturing"
              required
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
