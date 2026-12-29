import { useId } from 'react';

interface LogoMarkProps {
  size?: number;
  className?: string;
}

export function LogoMark({ size = 26, className }: LogoMarkProps) {
  const rawId = useId();
  const gradientId = `logo-gradient-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradientId} x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop stopColor="#DAFD92" />
          <stop offset="0.55" stopColor="#ADF270" />
          <stop offset="1" stopColor="#60E2D0" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="17" fill={`url(#${gradientId})`} />
      <path
        d="M41.5 17H28.5A7.5 7.5 0 0 0 28.5 32H35.5A7.5 7.5 0 0 1 35.5 47H22.5"
        stroke="#0A1018"
        strokeWidth="6.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
