export type HomeIconName =
  | 'eco'
  | 'monitoring'
  | 'verified'
  | 'calculate'
  | 'description'
  | 'bolt'
  | 'water_drop'
  | 'co2'
  | 'solar_power'
  | 'water_ec'
  | 'hub'
  | 'fact_check'
  | 'account_tree'
  | 'apartment'
  | 'local_shipping'
  | 'trending_down'
  | 'verified_user'
  | 'insights'
  | 'task_alt'
  | 'dashboard'
  | 'check_circle'
  | 'menu'
  | 'close';

interface HomeIconProps {
  name: HomeIconName;
  className?: string;
}

export function EcoLedgerLogoMark({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3C7.5 3 4 6.5 4 11C4 16.5 12 21 12 21C12 21 20 16.5 20 11C20 6.5 16.5 3 12 3Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M12 7V16M12 12L15.5 9.5M12 14L8.5 11.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Lightweight inline SVG equivalents for the Material Symbols Outlined glyphs
 * used on the EcoLedger Home Screen. Keeps the bundle dependency-free and
 * prevents icon-font ligature flash (FOUT).
 */
export function HomeIcon({ name, className = 'h-5 w-5' }: HomeIconProps) {
  const baseProps = {
    className,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
  };

  switch (name) {
    case 'eco':
      return (
        <svg {...baseProps}>
          <path d="M17 8C8 10 5.9 16.17 3.82 21.34L5.71 22l1-2.3A4.49 4.49 0 0 0 8 20c4 0 8.5-3.5 9-12Z" />
          <path d="M17 8c-4 1-7 4-9 8" />
        </svg>
      );
    case 'monitoring':
      return (
        <svg {...baseProps}>
          <rect x="3" y="4" width="18" height="14" rx="2" />
          <path d="M7 13l3-3 3 2 4-5" />
          <path d="M8 21h8M12 18v3" />
        </svg>
      );
    case 'verified':
      return (
        <svg {...baseProps}>
          <path d="M12 2l2.4 2.1 3.2-.3 1 3.1 2.9 1.4-1.1 3 1.1 3-2.9 1.4-1 3.1-3.2-.3L12 22l-2.4-2.1-3.2.3-1-3.1-2.9-1.4 1.1-3-1.1-3 2.9-1.4 1-3.1 3.2.3L12 2Z" />
          <path d="M9 12l2 2 4-4" />
        </svg>
      );
    case 'calculate':
      return (
        <svg {...baseProps}>
          <rect x="4" y="3" width="16" height="18" rx="2" />
          <path d="M8 7h8" />
          <path d="M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01" strokeWidth="2.4" />
        </svg>
      );
    case 'description':
      return (
        <svg {...baseProps}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
          <path d="M14 2v6h6M8 13h8M8 17h6" />
        </svg>
      );
    case 'bolt':
      return (
        <svg {...baseProps}>
          <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8Z" />
        </svg>
      );
    case 'water_drop':
      return (
        <svg {...baseProps}>
          <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0Z" />
        </svg>
      );
    case 'co2':
      return (
        <svg {...baseProps}>
          <path d="M7.5 10.5A2.5 2.5 0 0 0 3 12v1a2.5 2.5 0 0 0 4.5 1.5" />
          <rect x="9.5" y="10" width="5" height="5.5" rx="2.5" />
          <path d="M17.5 10.5h2a1.5 1.5 0 0 1 0 3h-2v2h3" />
        </svg>
      );
    case 'solar_power':
      return (
        <svg {...baseProps}>
          <path d="M4 18h16l-2-7H6l-2 7Z" />
          <path d="M12 11v7M8 14.5h8M12 3v3M5.6 5.6l2.1 2.1M18.4 5.6l-2.1 2.1" />
        </svg>
      );
    case 'water_ec':
      return (
        <svg {...baseProps}>
          <path d="M3 8c2-2 4-2 6 0s4 2 6 0 4-2 6 0" />
          <path d="M3 13c2-2 4-2 6 0s4 2 6 0 4-2 6 0" />
          <path d="M3 18c2-2 4-2 6 0s4 2 6 0 4-2 6 0" />
        </svg>
      );
    case 'hub':
      return (
        <svg {...baseProps}>
          <circle cx="12" cy="12" r="2.5" />
          <circle cx="12" cy="4.5" r="1.8" />
          <circle cx="19" cy="16.5" r="1.8" />
          <circle cx="5" cy="16.5" r="1.8" />
          <path d="M12 6.3v3.2M14.2 13.3l3.2 2.2M9.8 13.3l-3.2 2.2" />
        </svg>
      );
    case 'fact_check':
      return (
        <svg {...baseProps}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M7 9.5h4M7 13h4M7 16h2M14 13l1.7 1.7 3.3-3.4" />
        </svg>
      );
    case 'account_tree':
      return (
        <svg {...baseProps}>
          <rect x="3" y="4" width="6" height="5" rx="1" />
          <rect x="15" y="4" width="6" height="5" rx="1" />
          <rect x="15" y="15" width="6" height="5" rx="1" />
          <path d="M9 6.5h6M12 6.5v11h3" />
        </svg>
      );
    case 'apartment':
      return (
        <svg {...baseProps}>
          <path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16" />
          <path d="M14 10h4a2 2 0 0 1 2 2v9M2 21h20" />
          <path d="M8 7h2M8 11h2M8 15h2M17 14h1M17 17h1" />
        </svg>
      );
    case 'local_shipping':
      return (
        <svg {...baseProps}>
          <rect x="2" y="6" width="12" height="10" rx="1" />
          <path d="M14 9h4l3 3v4h-7V9Z" />
          <circle cx="6.5" cy="17.5" r="2" />
          <circle cx="17.5" cy="17.5" r="2" />
        </svg>
      );
    case 'trending_down':
      return (
        <svg {...baseProps}>
          <path d="M3 7l6 6 4-4 8 8" />
          <path d="M15 17h6v-6" />
        </svg>
      );
    case 'verified_user':
      return (
        <svg {...baseProps}>
          <path d="M12 2l8 3.5v6c0 5-3.5 9.2-8 10.5-4.5-1.3-8-5.5-8-10.5v-6L12 2Z" />
          <path d="M9 12l2 2 4-4" />
        </svg>
      );
    case 'insights':
      return (
        <svg {...baseProps}>
          <path d="M4 19V5M4 19h16" />
          <path d="M7 15l4-4 3 3 5-6" />
        </svg>
      );
    case 'task_alt':
      return (
        <svg {...baseProps}>
          <circle cx="12" cy="12" r="9" />
          <path d="M8.5 12.2l2.3 2.3 4.7-4.8" />
        </svg>
      );
    case 'dashboard':
      return (
        <svg {...baseProps}>
          <rect x="3" y="3" width="7" height="8" rx="1.5" />
          <rect x="14" y="3" width="7" height="5" rx="1.5" />
          <rect x="14" y="12" width="7" height="9" rx="1.5" />
          <rect x="3" y="15" width="7" height="6" rx="1.5" />
        </svg>
      );
    case 'check_circle':
      return (
        <svg {...baseProps}>
          <circle cx="12" cy="12" r="9" />
          <path d="M8.5 12l2.5 2.5 4.5-5" />
        </svg>
      );
    case 'menu':
      return (
        <svg {...baseProps}>
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      );
    case 'close':
      return (
        <svg {...baseProps}>
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      );
  }
}
