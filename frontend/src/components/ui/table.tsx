import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function Table({ className, children }: { className?: string; children?: ReactNode }) {
  return (
    <div className={cn('w-full overflow-x-auto rounded-lg border border-slate-200 bg-white', className)}>
      <table className="w-full text-sm">{children}</table>
    </div>
  );
}

export function TableHeader({ className, children }: { className?: string; children?: ReactNode }) {
  return (
    <thead className={cn('bg-slate-50 text-slate-500', className)}>
      <tr>{children}</tr>
    </thead>
  );
}

export function TableBody({ className, children }: { className?: string; children?: ReactNode }) {
  return (
    <tbody className={cn('divide-y divide-slate-100', className)}>{children}</tbody>
  );
}

export function TableRow({ className, children }: { className?: string; children?: ReactNode }) {
  return <tr className={cn('transition-colors hover:bg-slate-50', className)}>{children}</tr>;
}

export function TableHead({ className, children }: { className?: string; children?: ReactNode }) {
  return (
    <th
      scope="col"
      className={cn(
        'px-4 py-3 text-left font-medium text-slate-600 whitespace-nowrap',
        className
      )}
    >
      {children}
    </th>
  );
}

export function TableCell({ className, children }: { className?: string; children?: ReactNode }) {
  return (
    <td className={cn('px-4 py-3 text-slate-700', className)}>{children}</td>
  );
}

export default Table;
