import { useId } from 'react';

interface DiamondIconProps {
  className?: string;
  variant?: 'prism' | 'light';
}

export function DiamondIcon({ className = 'h-4 w-4', variant = 'prism' }: DiamondIconProps) {
  const uid = useId().replace(/:/g, '');
  const tableGradId = `diamond-table-${uid}`;
  const centerGradId = `diamond-center-${uid}`;
  const leftPavId = `diamond-left-${uid}`;
  const rightPavId = `diamond-right-${uid}`;

  const isLight = variant === 'light';

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={tableGradId} x1="6" y1="3" x2="18" y2="10" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor={isLight ? '#e0f2fe' : '#bae6fd'} />
        </linearGradient>
        <linearGradient id={centerGradId} x1="8" y1="9" x2="16" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isLight ? '#ffffff' : '#7dd3fc'} />
          <stop offset="55%" stopColor={isLight ? '#bae6fd' : '#38bdf8'} />
          <stop offset="100%" stopColor={isLight ? '#c4b5fd' : '#6366f1'} />
        </linearGradient>
        <linearGradient id={leftPavId} x1="2" y1="9" x2="12" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isLight ? '#e0f2fe' : '#38bdf8'} />
          <stop offset="100%" stopColor={isLight ? '#7dd3fc' : '#0284c7'} />
        </linearGradient>
        <linearGradient id={rightPavId} x1="22" y1="9" x2="12" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isLight ? '#ede9fe' : '#a5b4fc'} />
          <stop offset="100%" stopColor={isLight ? '#a5b4fc' : '#4f46e5'} />
        </linearGradient>
      </defs>

      {/* Left & Right upper crown bevels */}
      <polygon
        points="6.5,3.5 9.2,9.2 2,9.2"
        fill={isLight ? '#e0f2fe' : '#bae6fd'}
      />
      <polygon
        points="17.5,3.5 22,9.2 14.8,9.2"
        fill={isLight ? '#ede9fe' : '#ddd6fe'}
      />

      {/* Top crown table facet */}
      <polygon
        points="6.5,3.5 17.5,3.5 14.8,9.2 9.2,9.2"
        fill={`url(#${tableGradId})`}
      />

      {/* Pavilion facets */}
      <polygon
        points="2,9.2 9.2,9.2 12,21"
        fill={`url(#${leftPavId})`}
      />
      <polygon
        points="22,9.2 14.8,9.2 12,21"
        fill={`url(#${rightPavId})`}
      />
      <polygon
        points="9.2,9.2 14.8,9.2 12,21"
        fill={`url(#${centerGradId})`}
      />

      {/* Specular girdle & inner facet catchlights */}
      <path
        d="M6.5 3.5H17.5L22 9.2L12 21L2 9.2L6.5 3.5Z"
        stroke={isLight ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.88)'}
        strokeWidth="1.05"
        strokeLinejoin="round"
      />
      <path
        d="M2.4 9.2H21.6M6.7 3.8L9.2 9.2L12 20.4L14.8 9.2L17.3 3.8"
        stroke="rgba(255,255,255,0.85)"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* 4-point sparkle glint */}
      <path
        d="M19.2 1.8 L19.8 3.6 L21.6 4.2 L19.8 4.8 L19.2 6.6 L18.6 4.8 L16.8 4.2 L18.6 3.6 Z"
        fill="#ffffff"
        stroke={isLight ? 'none' : '#7dd3fc'}
        strokeWidth="0.4"
      />
    </svg>
  );
}
