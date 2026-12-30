# EcoLedger UI Kit (base components)

Base, presentational UI primitives shared by all roles. Built with the shared
Tailwind theme (slate neutrals + `brand-*` accents) and no extra dependencies.

Location: `frontend/src/components/ui/`

| Component | File | Purpose |
|---|---|---|
| `Button` | `button.tsx` | Variants: `default`, `secondary`, `outline`, `destructive`; sizes: `default`, `sm`, `lg`, `icon` |
| `Input`, `Textarea`, `Select` | `input.tsx` | Form controls with focus ring in brand color |
| `Badge` | `badge.tsx` | Variants: `default`, `secondary`, `success`, `warning`, `destructive`, `outline` |
| `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter` | `card.tsx` | Card layout primitives |
| `Table`, `TableHeader`, `TableBody`, `TableRow`, `TableHead`, `TableCell` | `table.tsx` | Simple data table primitives |
| `EmptyState` | `empty-state.tsx` | Friendly empty state with optional action |
| `ErrorState` | `error-state.tsx` | Error state with optional retry |
| `LoadingState`, `Spinner`, `Skeleton` | `loading-state.tsx` | Loading indicator, inline spinner, and pulse skeleton primitives |
| `StatusBadge` | `status-badge.tsx` | Workflow/entity status badges (`DRAFT`, `SUBMITTED`, `VERIFIED`, `REJECTED`, `PENDING`, `REVIEWED`, `APPROVED`, `ACTIVE`, `INACTIVE`, `ON_TRACK`, `AT_RISK`) |
| `NotificationBell` | `notification-bell.tsx` | Interactive notification bell connected to `GET /notifications` and `PATCH /notifications/:id/read` |
| `Modal` | `modal.tsx` | Dialog with overlay, Escape/overlay click to close |
| `ToastProvider`, `useToast` | `toast.tsx` | Lightweight toast notifications (default/success/error, auto-dismiss 4s) |

Shared helper: `cn(...)` in `frontend/src/lib/utils.ts` (class merging).

Usage example:

```tsx
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

<Card>
  <CardHeader>
    <CardTitle>Branches</CardTitle>
  </CardHeader>
  <CardContent>
    <Button variant="outline" size="sm">New branch</Button>
  </CardContent>
</Card>
```

Extended UI kit (loading/error/empty states, status badges) will grow here as
Roles B, C and D need more variants.
