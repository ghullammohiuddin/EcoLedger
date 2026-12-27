'use client';

import { useEffect, useState } from 'react';
import {
  EmptyState,
  ErrorState,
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
}

export function BranchesList() {
  const [branches, setBranches] = useState<Branch[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const payload = await apiFetch<Branch[]>('/branches?page=1&limit=20');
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
  }, [reloadKey]);

  if (branches === null) {
    return <p className="text-sm text-slate-500">Loading branches…</p>;
  }

  if (error) {
    return (
      <ErrorState
        title="Could not load branches"
        description={error}
        onRetry={() => setReloadKey((key) => key + 1)}
      />
    );
  }

  if (branches.length === 0) {
    return (
      <EmptyState
        title="No branches yet"
        description="Branches will appear here once your organization creates them."
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Location</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {branches.map((branch) => (
          <TableRow key={branch.id}>
            <TableCell className="font-medium text-slate-900">{branch.name}</TableCell>
            <TableCell>{branch.location ?? '—'}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
