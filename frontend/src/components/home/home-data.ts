import type { HomeIconName } from './home-icons';

export interface NavLinkItem {
  label: string;
  href: string;
}

export interface TrustIndicator {
  icon: HomeIconName;
  label: string;
}

export interface ImpactStat {
  icon: HomeIconName;
  delta: string;
  deltaTone: 'primary' | 'secondary';
  value: string;
  title: string;
  description: string;
  footnote: string;
}

export interface AboutHighlight {
  value: string;
  label: string;
}

export interface AboutPillar {
  icon: HomeIconName;
  title: string;
  description: string;
}

export interface CapabilityModule {
  icon: HomeIconName;
  title: string;
  description: string;
  metaLeft: string;
  metaRight: string;
}

export interface WorkflowStep {
  number: string;
  icon: HomeIconName;
  title: string;
  description: string;
}

export type FiscalPeriod = 'FY2026' | 'FY2025';

export interface DashboardPeriodData {
  emissionsValue: string;
  emissionsDelta: string;
  emissionsTarget: string;
  renewableValue: string;
  renewableDelta: string;
  renewableSubtext: string;
  waterValue: string;
  waterDelta: string;
  waterSubtext: string;
  readinessValue: string;
  readinessGrade: string;
  readinessSubtext: string;
}

export interface DashboardTabItem {
  icon: HomeIconName;
  label: string;
}

export interface ScopeBreakdownItem {
  label: string;
  amount: string;
  barClassName: string;
}

export interface FacilityRow {
  facility: string;
  renewable: string;
  carbonDelta: string;
  status: 'Verified' | 'In Review';
}

export interface FooterColumn {
  heading: string;
  links: NavLinkItem[];
}

export const NAV_LINKS: NavLinkItem[] = [
  { label: 'Impact', href: '#impact' },
  { label: 'Platform', href: '#about' },
  { label: 'Capabilities', href: '#capabilities' },
  { label: 'Analytics', href: '#analytics' },
  { label: 'ESG Reports', href: '#esg-reporting' },
];

export const TRUST_INDICATORS: TrustIndicator[] = [
  { icon: 'verified', label: 'GHG Protocol Scopes' },
  { icon: 'calculate', label: 'Scope 1 · 2 · 3 Calculator' },
  { icon: 'description', label: 'ESG Reports & Audit' },
];

export const IMPACT_STATS: ImpactStat[] = [
  {
    icon: 'co2',
    delta: '-28.4% YoY',
    deltaTone: 'primary',
    value: '2.4M tCO₂e',
    title: 'Carbon Emissions Reduced',
    description: 'Tracked Scope 1 & 2 abatement across branch locations.',
    footnote: 'Illustrative Benchmark',
  },
  {
    icon: 'solar_power',
    delta: '+19.2% YoY',
    deltaTone: 'primary',
    value: '84.6%',
    title: 'Renewable Energy Share',
    description: 'Clean electricity and on-site solar consumption tracking.',
    footnote: 'Illustrative Benchmark',
  },
  {
    icon: 'water_ec',
    delta: '+34.0% YoY',
    deltaTone: 'secondary',
    value: '42.1M m³',
    title: 'Water Use Tracked',
    description: 'Branch-level water consumption monitoring.',
    footnote: 'Illustrative Benchmark',
  },
  {
    icon: 'hub',
    delta: '99.8% SLA',
    deltaTone: 'secondary',
    value: '318 GWh',
    title: 'Grid Load Optimized',
    description: 'Automated peak-shaving during high-carbon grid hours.',
    footnote: 'Illustrative Benchmark',
  },
];

export const ABOUT_HIGHLIGHTS: AboutHighlight[] = [
  { value: 'Branches', label: 'Site Tracking' },
  { value: 'Scope 1·2·3', label: 'GHG Calculator' },
  { value: 'Evidence', label: 'Audit Trail' },
];

export const ABOUT_PILLARS: AboutPillar[] = [
  {
    icon: 'calculate',
    title: 'Scope 1, 2 & 3 Carbon Calculator',
    description:
      'Calculate emissions across direct fuel, purchased electricity, and value-chain activities structured around the GHG Protocol scopes.',
  },
  {
    icon: 'fact_check',
    title: 'Evidence & Audit Trail',
    description:
      'Attach utility bills, meter records, and calculation notes to every entry so teams can review and verify figures easily.',
  },
  {
    icon: 'account_tree',
    title: 'Supplier Assessments & Targets',
    description:
      'Evaluate upstream vendor sustainability practices and track branch-level reduction targets against your annual goals.',
  },
];

export const CAPABILITY_MODULES: CapabilityModule[] = [
  {
    icon: 'calculate',
    title: 'Scope 1, 2 & 3 Calculator',
    description:
      'Calculate emissions from electricity, natural gas, fleet fuel, and value-chain activity structured around the GHG Protocol scopes.',
    metaLeft: 'GHG Protocol Scopes',
    metaRight: 'Carbon Calculator',
  },
  {
    icon: 'apartment',
    title: 'Branches & Consumption Tracking',
    description:
      'Organize operating branches and track monthly electricity, fuel, and water consumption across every site.',
    metaLeft: 'Multi-Branch',
    metaRight: 'Consumption Logs',
  },
  {
    icon: 'water_drop',
    title: 'Water & Resource Tracking',
    description:
      'Track electricity, fuel, and water use across every branch in one organized view.',
    metaLeft: 'Resource Tracking',
    metaRight: 'Branch Usage',
  },
  {
    icon: 'local_shipping',
    title: 'Supplier Assessments',
    description:
      'Evaluate supplier sustainability practices and gather upstream emissions data with structured assessment workflows.',
    metaLeft: 'Value Chain',
    metaRight: 'Guided Reviews',
  },
  {
    icon: 'trending_down',
    title: 'Targets & Reduction Tracking',
    description:
      'Set annual carbon reduction targets and monitor branch progress against your sustainability goals.',
    metaLeft: 'Reduction Goals',
    metaRight: 'Progress Tracking',
  },
  {
    icon: 'verified_user',
    title: 'Evidence, Audit & ESG Reports',
    description:
      'Attach supporting evidence for internal audit and export ESG reports structured around the GHG Protocol scopes.',
    metaLeft: 'Evidence & Audit',
    metaRight: 'ESG Reports',
  },
];

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    number: '01',
    icon: 'apartment',
    title: 'Log Branch Consumption',
    description:
      'Set up your operating branches and record electricity, fuel, and water consumption in one structured ledger.',
  },
  {
    number: '02',
    icon: 'calculate',
    title: 'Run Scope 1/2/3 Calculator',
    description:
      'Convert activity records into CO₂e totals structured around the GHG Protocol scopes.',
  },
  {
    number: '03',
    icon: 'insights',
    title: 'Assess Suppliers & Targets',
    description:
      'Complete supplier assessments, attach supporting evidence, and track progress toward reduction targets.',
  },
  {
    number: '04',
    icon: 'task_alt',
    title: 'Audit & Publish ESG Reports',
    description:
      'Review linked evidence and audit logs, then export ESG reports structured around the GHG Protocol scopes.',
  },
];

export const DASHBOARD_TABS: DashboardTabItem[] = [
  { icon: 'dashboard', label: 'Executive Overview' },
  { icon: 'co2', label: 'Carbon Accounting' },
  { icon: 'bolt', label: 'Energy & Grid Mix' },
  { icon: 'water_drop', label: 'Water & Resource Tracking' },
  { icon: 'description', label: 'ESG Reports' },
];

export const DASHBOARD_PERIOD_DATA: Record<FiscalPeriod, DashboardPeriodData> = {
  FY2026: {
    emissionsValue: '14,820 tCO₂e',
    emissionsDelta: '-24.8%',
    emissionsTarget: 'Target: 15,500 tCO₂e',
    renewableValue: '84.6%',
    renewableDelta: '+11.2%',
    renewableSubtext: '349.1 MWh Clean',
    waterValue: '1.42 m³',
    waterDelta: '-16.4%',
    waterSubtext: 'Per $1k Revenue',
    readinessValue: '92 / 100',
    readinessGrade: 'Grade A',
    readinessSubtext: 'Evidence & Audit Ready',
  },
  FY2025: {
    emissionsValue: '19,708 tCO₂e',
    emissionsDelta: '-14.1%',
    emissionsTarget: 'Target: 19,200 tCO₂e',
    renewableValue: '73.4%',
    renewableDelta: '+6.8%',
    renewableSubtext: '302.4 MWh Clean',
    waterValue: '1.70 m³',
    waterDelta: '-9.2%',
    waterSubtext: 'Per $1k Revenue',
    readinessValue: '85 / 100',
    readinessGrade: 'Grade B+',
    readinessSubtext: 'Evidence & Audit Ready',
  },
};

export const SCOPE_BREAKDOWN: ScopeBreakdownItem[] = [
  {
    label: 'Scope 1 · Direct Operations',
    amount: '2,371 tCO₂e (16%)',
    barClassName: 'w-1/6 bg-forest-green',
  },
  {
    label: 'Scope 2 · Purchased Electricity',
    amount: '4,149 tCO₂e (28%)',
    barClassName: 'w-1/3 bg-sage-green',
  },
  {
    label: 'Scope 3 · Supply Chain',
    amount: '8,300 tCO₂e (56%)',
    barClassName: 'w-3/5 bg-soft-sand',
  },
];

export const FACILITY_ROWS: FacilityRow[] = [
  {
    facility: 'Zurich R&D Campus',
    renewable: '96.4%',
    carbonDelta: '-34.2%',
    status: 'Verified',
  },
  {
    facility: 'Munich Assembly Hub',
    renewable: '88.1%',
    carbonDelta: '-27.9%',
    status: 'Verified',
  },
  {
    facility: 'Singapore Logistics Port',
    renewable: '79.5%',
    carbonDelta: '-19.4%',
    status: 'In Review',
  },
  {
    facility: 'Toronto Bioprocessing',
    renewable: '91.8%',
    carbonDelta: '-29.1%',
    status: 'Verified',
  },
];

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    heading: 'Platform',
    links: [
      { label: 'Impact Metrics', href: '#impact' },
      { label: 'Capabilities', href: '#capabilities' },
      { label: 'Analytics Suite', href: '#analytics' },
    ],
  },
  {
    heading: 'Framework',
    links: [
      { label: 'GHG Protocol Scopes', href: '#esg-reporting' },
      { label: 'Scope 1, 2 & 3 Calculator', href: '#capabilities' },
      { label: 'Evidence & Audit', href: '#esg-reporting' },
    ],
  },
  {
    heading: 'Company',
    links: [
      { label: 'Methodology', href: '#about' },
      { label: 'ESG Reports', href: '#esg-reporting' },
      { label: 'Back to Top', href: '#top' },
    ],
  },
];
