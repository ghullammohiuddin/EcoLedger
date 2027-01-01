'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Button,
  EmptyState,
  ErrorState,
  Input,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui';
import { apiFetch } from '@/lib/api';

interface Supplier {
  id: string;
  organizationId: string;
  name: string;
  contactEmail: string;
  contactUserId?: string | null;
}

interface Assessment {
  id: string;
  organizationId: string;
  supplierId: string;
  templateId: string;
  answers: Record<string, number>;
  score?: number | null;
  status: 'DRAFT' | 'SUBMITTED' | 'REVIEWED';
  submittedAt?: string | null;
  reviewedById?: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * Computes a rating per supplier from their REVIEWED assessments
 * (average score across all reviewed assessments).
 */
function computeRatings(assessments: Assessment[]): Map<string, number> {
  const scoresBySupplier = new Map<string, number[]>();

  for (const assessment of assessments) {
    if (assessment.status === 'REVIEWED' && typeof assessment.score === 'number') {
      const list = scoresBySupplier.get(assessment.supplierId) ?? [];
      list.push(assessment.score);
      scoresBySupplier.set(assessment.supplierId, list);
    }
  }

  const ratings = new Map<string, number>();
  for (const [supplierId, scores] of scoresBySupplier) {
    ratings.set(
      supplierId,
      scores.reduce((sum, score) => sum + score, 0) / scores.length
    );
  }
  return ratings;
}

export function SuppliersList() {
  const [suppliers, setSuppliers] = useState<Supplier[] | null>(null);
  const [assessments, setAssessments] = useState<Assessment[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [name, setName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const payload = await apiFetch<Supplier[]>('/suppliers?page=1&limit=100');
        if (!cancelled) setSuppliers(payload.data);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load suppliers');
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const payload = await apiFetch<Assessment[]>('/assessments?page=1&limit=100');
        if (!cancelled) setAssessments(payload.data);
      } catch {
        // Assessments are supplementary; ignore load failures here.
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const ratings = useMemo(() => computeRatings(assessments ?? []), [assessments]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      await apiFetch('/suppliers', {
        method: 'POST',
        body: JSON.stringify({ name, contactEmail }),
      });
      setName('');
      setContactEmail('');
      setReloadKey((key) => key + 1);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to add supplier');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="space-y-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <p className="text-sm font-medium text-slate-700">Add a supplier</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label htmlFor="supplier-name" className="text-sm font-medium text-slate-700">
              Name
            </label>
            <Input
              id="supplier-name"
              aria-label="Supplier name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="supplier-email" className="text-sm font-medium text-slate-700">
              Contact email
            </label>
            <Input
              id="supplier-email"
              aria-label="Contact email"
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
            />
          </div>
        </div>
        <Button type="submit" disabled={submitting || !name || !contactEmail}>
          {submitting ? 'Adding…' : 'Add supplier'}
        </Button>
        {formError && <p className="text-sm text-red-600">{formError}</p>}
      </form>

      {error ? (
        <ErrorState
          title="Could not load suppliers"
          description={error}
          onRetry={() => setReloadKey((key) => key + 1)}
        />
      ) : suppliers === null ? (
        <p className="text-sm text-slate-500">Loading suppliers…</p>
      ) : suppliers.length === 0 ? (
        <EmptyState
          title="No suppliers found"
          description="Add a supplier to start tracking their assessments."
        />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Contact Email</TableHead>
              <TableHead>Rating</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {suppliers.map((supplier) => (
              <TableRow key={supplier.id}>
                <TableCell className="font-medium text-slate-900">{supplier.name}</TableCell>
                <TableCell>{supplier.contactEmail}</TableCell>
                <TableCell>{ratings.has(supplier.id) ? ratings.get(supplier.id)!.toFixed(1) : '—'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
