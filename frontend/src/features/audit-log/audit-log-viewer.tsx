'use client';

import { useEffect, useState } from 'react';
import {
  EmptyState,
  ErrorState,
  Input,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui';
import { apiFetch } from '@/lib/api';

interface AuditLogItem {
  id: string;
  userId?: string | null;
  action: string;
  entity: string;
  entityId?: string | null;
  meta?: unknown;
  createdAt: string;
}

const ACTION_OPTIONS = [
  'All actions',
  'LOGIN',
  'CREATE',
  'UPDATE',
  'DELETE',
  'DEACTIVATE',
  'SUSPEND',
  'SUBMIT',
  'APPROVE',
  'REJECT',
];

export function AuditLogViewer() {
  const [logs, setLogs] = useState<AuditLogItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [userIdFilter, setUserIdFilter] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [fromFilter, setFromFilter] = useState('');
  const [toFilter, setToFilter] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const params = new URLSearchParams();
        if (userIdFilter) params.set('userId', userIdFilter);
        if (actionFilter) params.set('action', actionFilter);
        if (fromFilter) params.set('from', fromFilter);
        if (toFilter) params.set('to', toFilter);
        const query = params.toString();
        const payload = await apiFetch<AuditLogItem[]>(
          `/audit-logs${query ? `?${query}` : ''}`
        );
        if (!cancelled) setLogs(payload.data);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load audit logs');
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [userIdFilter, actionFilter, fromFilter, toFilter, reloadKey]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <Input
          aria-label="Filter by user"
          placeholder="User ID (UUID)"
          value={userIdFilter}
          onChange={(e) => setUserIdFilter(e.target.value)}
        />
        <Select
          aria-label="Filter by action"
          value={actionFilter || 'All actions'}
          onChange={(e) => setActionFilter(e.target.value === 'All actions' ? '' : e.target.value)}
        >
          {ACTION_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </Select>
        <Input
          type="date"
          aria-label="From date"
          value={fromFilter}
          onChange={(e) => setFromFilter(e.target.value)}
        />
        <Input
          type="date"
          aria-label="To date"
          value={toFilter}
          onChange={(e) => setToFilter(e.target.value)}
        />
      </div>

      {error ? (
        <ErrorState
          title="Could not load audit logs"
          description={error}
          onRetry={() => setReloadKey((key) => key + 1)}
        />
      ) : logs === null ? (
        <p className="text-sm text-slate-500">Loading audit logs…</p>
      ) : logs.length === 0 ? (
        <EmptyState
          title="No audit logs found"
          description="Audit log entries will appear here."
        />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>User</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>Entity</TableHead>
              <TableHead>Entity ID</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logs.map((log) => (
              <TableRow key={log.id}>
                <TableCell>{log.createdAt}</TableCell>
                <TableCell>{log.userId ?? '—'}</TableCell>
                <TableCell>{log.action}</TableCell>
                <TableCell>{log.entity}</TableCell>
                <TableCell>{log.entityId ?? '—'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
