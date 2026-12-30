import { Badge } from './badge';

export type EcoStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'VERIFIED'
  | 'REJECTED'
  | 'PENDING'
  | 'REVIEWED'
  | 'APPROVED'
  | 'ACTIVE'
  | 'INACTIVE'
  | 'ON_TRACK'
  | 'AT_RISK';

type BadgeVariant = 'default' | 'secondary' | 'success' | 'warning' | 'destructive' | 'outline';

const STATUS_CONFIG: Record<EcoStatus, { label: string; variant: BadgeVariant }> = {
  DRAFT: { label: 'Draft', variant: 'secondary' },
  SUBMITTED: { label: 'Submitted', variant: 'warning' },
  VERIFIED: { label: 'Verified', variant: 'success' },
  REJECTED: { label: 'Rejected', variant: 'destructive' },
  PENDING: { label: 'Pending', variant: 'warning' },
  REVIEWED: { label: 'Reviewed', variant: 'default' },
  APPROVED: { label: 'Approved', variant: 'success' },
  ACTIVE: { label: 'Active', variant: 'success' },
  INACTIVE: { label: 'Inactive', variant: 'outline' },
  ON_TRACK: { label: 'On Track', variant: 'success' },
  AT_RISK: { label: 'At Risk', variant: 'destructive' },
};

interface StatusBadgeProps {
  status: EcoStatus | string;
  label?: string;
  className?: string;
}

function formatFallbackLabel(raw: string): string {
  return raw
    .toLowerCase()
    .split('_')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  const normalized = status.toUpperCase() as EcoStatus;
  const config = STATUS_CONFIG[normalized];

  return (
    <Badge variant={config?.variant ?? 'outline'} className={className}>
      {label ?? config?.label ?? formatFallbackLabel(status)}
    </Badge>
  );
}

export default StatusBadge;
