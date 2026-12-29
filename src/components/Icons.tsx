import React from 'react';
import type { CatalogItem } from '../types';

interface IconProps {
  className?: string;
  size?: number;
  strokeWidth?: number;
}

const baseProps = (size = 18, strokeWidth = 1.5, className = '') => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  className,
  'aria-hidden': true,
});

/** Faceted glacial crystal "F" emblem for the FLEX wordmark */
export const FlexCrystalMark: React.FC<{ size?: number; className?: string }> = ({
  size = 20,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M6.5 3.5H19L16.2 7.2H10.3V10.6H15.4L13.4 13.8H10.3V20.5H6.5V3.5Z"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    <path
      d="M6.5 3.5L10.3 7.2H16.2"
      stroke="#7DD3FC"
      strokeWidth="1.1"
      strokeOpacity="0.8"
    />
    <path
      d="M6.5 13.8L10.3 10.6"
      stroke="#7DD3FC"
      strokeWidth="1"
      strokeOpacity="0.45"
    />
  </svg>
);

export const IconDeck: React.FC<IconProps> = ({ size, strokeWidth, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <rect x="6" y="4" width="12" height="16" rx="2.5" />
    <path d="M9 2h6" strokeOpacity="0.55" />
    <path d="M9.5 10h5" />
    <path d="M9.5 13.5h3" />
  </svg>
);

export const IconVault: React.FC<IconProps> = ({ size, strokeWidth, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <rect x="3" y="4" width="18" height="16" rx="2.5" />
    <circle cx="12" cy="12" r="3.2" />
    <path d="M12 8.8V7.2" />
    <path d="M12 16.8v-1.6" />
    <path d="M8.8 12H7.2" />
    <path d="M16.8 12h-1.6" />
  </svg>
);

export const IconScan: React.FC<IconProps> = ({ size, strokeWidth, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <path d="M4 8V6a2 2 0 0 1 2-2h2" />
    <path d="M16 4h2a2 2 0 0 1 2 2v2" />
    <path d="M20 16v2a2 2 0 0 1-2 2h-2" />
    <path d="M8 20H6a2 2 0 0 1-2-2v-2" />
    <path d="M7 12h10" />
  </svg>
);

export const IconCard: React.FC<IconProps> = ({ size, strokeWidth, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
    <path d="M3 10h18" />
    <path d="M7 14.5h4" />
  </svg>
);

export const IconSettings: React.FC<IconProps> = ({ size, strokeWidth, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.09a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.09a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.09a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);

export const IconX: React.FC<IconProps> = ({ size, strokeWidth, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </svg>
);

export const IconPlus: React.FC<IconProps> = ({ size, strokeWidth, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <path d="M12 5v14" />
    <path d="M5 12h14" />
  </svg>
);

export const IconMinus: React.FC<IconProps> = ({ size, strokeWidth, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <path d="M5 12h14" />
  </svg>
);

export const IconCheck: React.FC<IconProps> = ({ size, strokeWidth, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <path d="m5 12 5 5L20 7" />
  </svg>
);

export const IconUndo: React.FC<IconProps> = ({ size, strokeWidth, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <path d="M3 7v6h6" />
    <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" />
  </svg>
);

export const IconTrash: React.FC<IconProps> = ({ size, strokeWidth, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <path d="M3 6h18" />
    <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
  </svg>
);

export const IconSearch: React.FC<IconProps> = ({ size, strokeWidth, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

export const IconDownload: React.FC<IconProps> = ({ size, strokeWidth, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <path d="M12 3v12" />
    <path d="m7 10 5 5 5-5" />
    <path d="M5 20h14" />
  </svg>
);

export const IconCopy: React.FC<IconProps> = ({ size, strokeWidth, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <rect x="9" y="9" width="11" height="11" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

export const IconUpload: React.FC<IconProps> = ({ size, strokeWidth, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <path d="M12 15V3" />
    <path d="m7 8 5-5 5 5" />
    <path d="M5 20h14" />
  </svg>
);

export const IconSliders: React.FC<IconProps> = ({ size, strokeWidth, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <path d="M4 7h10" />
    <circle cx="17" cy="7" r="2" />
    <path d="M20 17H10" />
    <circle cx="7" cy="17" r="2" />
  </svg>
);

export const IconRefresh: React.FC<IconProps> = ({ size, strokeWidth, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <path d="M21 12a9 9 0 1 1-2.64-6.36" />
    <path d="M21 3v6h-6" />
  </svg>
);

export const IconShield: React.FC<IconProps> = ({ size, strokeWidth, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <path d="M12 3l7 3v5c0 5-3.4 8.6-7 10-3.6-1.4-7-5-7-10V6l7-3Z" />
    <path d="m9.5 12 1.8 1.8 3.4-3.6" />
  </svg>
);

export const IconChevronRight: React.FC<IconProps> = ({ size, strokeWidth, className }) => (
  <svg {...baseProps(size, strokeWidth, className)}>
    <path d="m9 18 6-6-6-6" />
  </svg>
);

/** Crisp geometric vector motif rendered inside playing cards & vault rows */
export const ItemMotifIcon: React.FC<{
  motif: CatalogItem['motif'];
  size?: number;
  className?: string;
}> = ({ motif, size = 40, className = '' }) => {
  switch (motif) {
    case 'glacier':
      return (
        <svg {...baseProps(size, 1.25, className)}>
          <polygon points="12 2 20 8.5 17 20 7 20 4 8.5 12 2" />
          <path d="M12 2v18" strokeOpacity="0.45" />
          <path d="M4 8.5h16" strokeOpacity="0.45" />
          <path d="M12 9 7 20" strokeOpacity="0.35" />
          <path d="M12 9 17 20" strokeOpacity="0.35" />
        </svg>
      );
    case 'rifle':
      return (
        <svg {...baseProps(size, 1.25, className)}>
          <path d="M3 14h14l2-2h2v3h-3l-2 2h-4l-1 3H8l1-3H5l-2 2v-5Z" />
          <path d="M9 11h5" strokeOpacity="0.65" />
          <path d="M11 9v2" strokeOpacity="0.65" />
        </svg>
      );
    case 'flame':
      return (
        <svg {...baseProps(size, 1.25, className)}>
          <path d="M12 3c2 3.5 5 6 5 10a5 5 0 1 1-10 0c0-2.5 1.4-4.6 3-6.5.2 2 1.2 3 2 3.5 0-3 0-5 0-7Z" />
        </svg>
      );
    case 'crown':
      return (
        <svg {...baseProps(size, 1.25, className)}>
          <path d="M3 18h18l-1.5-10-4.5 4-3-6-3 6-4.5-4L3 18Z" />
          <path d="M5 21h14" strokeOpacity="0.5" />
        </svg>
      );
    case 'wing':
      return (
        <svg {...baseProps(size, 1.25, className)}>
          <path d="M3 18c2-8 7-13 18-14-1 5-4 9-8 11 2 0 4-.5 6-1.5-2 4-6 6-11 6H3Z" />
          <path d="M7 16c2.5-3 6-5.5 10-7" strokeOpacity="0.5" />
        </svg>
      );
    case 'armor':
      return (
        <svg {...baseProps(size, 1.25, className)}>
          <path d="M7 4h10l3 4-3 3v9H7v-9L4 8l3-4Z" />
          <path d="M12 4v16" strokeOpacity="0.35" />
          <path d="M7 11h10" strokeOpacity="0.35" />
        </svg>
      );
    case 'car':
      return (
        <svg {...baseProps(size, 1.25, className)}>
          <path d="M4 15l2-5.5A2 2 0 0 1 7.9 8h8.2a2 2 0 0 1 1.9 1.5L20 15" />
          <rect x="3" y="13" width="18" height="4.5" rx="1.5" />
          <circle cx="7.5" cy="17.5" r="1.8" />
          <circle cx="16.5" cy="17.5" r="1.8" />
        </svg>
      );
    case 'helm':
      return (
        <svg {...baseProps(size, 1.25, className)}>
          <path d="M5 13a7 7 0 0 1 14 0v4a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-4Z" />
          <path d="M8 12.5h8" />
          <path d="M12 12.5V19" strokeOpacity="0.5" />
        </svg>
      );
    case 'paw':
      return (
        <svg {...baseProps(size, 1.25, className)}>
          <circle cx="12" cy="14" r="3.5" />
          <circle cx="7.5" cy="9.5" r="1.5" />
          <circle cx="12" cy="7.5" r="1.5" />
          <circle cx="16.5" cy="9.5" r="1.5" />
        </svg>
      );
    case 'badge':
      return (
        <svg {...baseProps(size, 1.25, className)}>
          <path d="M12 3l6.5 3.5v5.5c0 4.2-2.7 7.6-6.5 9-3.8-1.4-6.5-4.8-6.5-9V6.5L12 3Z" />
          <polygon points="12 7.5 13.4 10.6 16.8 11 14.2 13.2 15 16.5 12 14.7 9 16.5 9.8 13.2 7.2 11 10.6 10.6 12 7.5" />
        </svg>
      );
    case 'clock':
      return (
        <svg {...baseProps(size, 1.25, className)}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7.5V12l3 2" />
        </svg>
      );
    case 'crystal':
    default:
      return (
        <svg {...baseProps(size, 1.25, className)}>
          <polygon points="12 2.5 19 9.5 12 21.5 5 9.5 12 2.5" />
          <path d="M5 9.5h14" strokeOpacity="0.45" />
          <path d="M12 2.5v19" strokeOpacity="0.35" />
        </svg>
      );
  }
};
