// Role-aware navigation config for the dashboard shells.
// NAV_ITEMS is the full list of module links. NAV_BY_ROLE filters them
// according to the role permissions table in PROJECT_CONTEXT.md (section 7).

export type DashboardNavItem = {
  label: string;
  href: string;
};

export type DashboardRole =
  | 'platform-admin'
  | 'organization-admin'
  | 'sustainability-manager'
  | 'department-manager'
  | 'supplier'
  | 'auditor';

export const NAV_ITEMS: DashboardNavItem[] = [
  { label: 'Dashboard', href: '/' },
  { label: 'Branches', href: '/dashboard/branches' },
  { label: 'Departments', href: '/dashboard/departments' },
  { label: 'Consumption', href: '/dashboard/consumption' },
  { label: 'Calculator', href: '/dashboard/calculator' },
  { label: 'Emission Factors', href: '/dashboard/emission-factors' },
  { label: 'Emissions', href: '/dashboard/emissions' },
  { label: 'Targets', href: '/dashboard/targets' },
  { label: 'Reports', href: '/dashboard/reports' },
  { label: 'Suppliers', href: '/dashboard/suppliers' },
  { label: 'Assessments', href: '/dashboard/assessments' },
  { label: 'Evidence', href: '/dashboard/verification' },
  { label: 'Audit', href: '/dashboard/audit' },
];

// Which nav items each role may see, following PROJECT_CONTEXT.md section 7.
const ROLE_ALLOWED: Record<DashboardRole, string[]> = {
  // Platform Admin: manage everything.
  'platform-admin': NAV_ITEMS.map((item) => item.label),

  // Org Admin: manage branches/departments, suppliers/assessments,
  // view the rest, and audit their own org only.
  'organization-admin': [
    'Dashboard',
    'Branches',
    'Departments',
    'Consumption',
    'Calculator',
    'Emission Factors',
    'Emissions',
    'Targets',
    'Reports',
    'Suppliers',
    'Assessments',
    'Evidence',
    'Audit',
  ],

  // Sustainability Manager: view branches/departments/consumption/evidence,
  // manage emissions, targets and reports, review suppliers/assessments.
  'sustainability-manager': [
    'Dashboard',
    'Branches',
    'Departments',
    'Consumption',
    'Calculator',
    'Emission Factors',
    'Emissions',
    'Targets',
    'Reports',
    'Suppliers',
    'Assessments',
    'Evidence',
  ],

  // Department Manager: own department's consumption, view own branches/
  // departments/emissions/targets, view own evidence status.
  'department-manager': [
    'Dashboard',
    'Branches',
    'Departments',
    'Consumption',
    'Calculator',
    'Emission Factors',
    'Emissions',
    'Targets',
    'Evidence',
  ],

  // Supplier: submit own supplier/assessment records.
  supplier: ['Dashboard', 'Suppliers', 'Assessments', 'Calculator'],

  // Auditor: view branches/departments/consumption/emissions/targets/reports,
  // evidence and audit log (own org only).
  auditor: [
    'Dashboard',
    'Branches',
    'Departments',
    'Consumption',
    'Calculator',
    'Emission Factors',
    'Emissions',
    'Targets',
    'Reports',
    'Evidence',
    'Audit',
  ],
};

export const NAV_BY_ROLE: Record<DashboardRole, DashboardNavItem[]> = Object.fromEntries(
  Object.entries(ROLE_ALLOWED).map(([role, labels]) => [
    role,
    NAV_ITEMS.filter((item) => labels.includes(item.label)),
  ])
) as Record<DashboardRole, DashboardNavItem[]>;

export function navItemsForRole(role: DashboardRole | undefined): DashboardNavItem[] {
  if (!role) return NAV_ITEMS;
  return NAV_BY_ROLE[role] ?? NAV_ITEMS;
}
