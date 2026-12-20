import React from 'react';

interface IconProps {
  className?: string;
}

/**
 * Bespoke clinic iconography with a consistent stroke weight
 * and subtle duotone surface tint for Mandriya Dental.
 */

export const IconArrowUpRight: React.FC<IconProps> = ({ className = 'h-4 w-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.85}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M7 17L17 7" />
    <path d="M8.5 7H17V15.5" />
  </svg>
);

export const IconCalendar: React.FC<IconProps> = ({ className = 'h-4 w-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.65}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <rect x="3.5" y="5" width="17" height="15.5" rx="3" fill="currentColor" fillOpacity="0.1" />
    <path d="M8 3.2V6.5M16 3.2V6.5M3.5 9.8H20.5" />
    <path d="M8.5 14.2H11.5M14.5 14.2H15.5" />
  </svg>
);

export const IconInstagram: React.FC<IconProps> = ({ className = 'h-4 w-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.65}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="currentColor" fillOpacity="0.12" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
  </svg>
);

export const IconStar: React.FC<IconProps> = ({ className = 'h-4 w-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M12 2.8L14.76 8.39L20.93 9.29L16.46 13.64L17.52 19.79L12 16.88L6.48 19.79L7.54 13.64L3.07 9.29L9.24 8.39L12 2.8Z" />
  </svg>
);
