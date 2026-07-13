import type { CSSProperties } from 'react';

export const label: CSSProperties = {
  display: 'block',
  fontSize: '12.5px',
  fontWeight: 600,
  color: 'var(--text-secondary)',
  marginBottom: '6px',
};

export const input: CSSProperties = {
  width: '100%',
  padding: '9px 12px',
  borderRadius: '9px',
  border: '1px solid var(--border)',
  background: 'var(--surface)',
  color: 'var(--text-primary)',
  fontSize: '13.5px',
  outline: 'none',
  transition: `border-color var(--dur-fast) var(--ease-out-expo), box-shadow var(--dur-fast) var(--ease-out-expo)`,
};

export const inputFocused: CSSProperties = {
  ...input,
  borderColor: 'var(--accent)',
  boxShadow: '0 0 0 3px var(--accent-soft)',
};

export const primaryButton: CSSProperties = {
  padding: '9px 18px',
  borderRadius: '9px',
  border: 'none',
  background: 'var(--accent)',
  color: 'var(--accent-contrast)',
  fontWeight: 600,
  fontSize: '13.5px',
  transition: `background var(--dur-fast) var(--ease-out-expo), transform var(--dur-fast) var(--ease-spring)`,
};

export const secondaryButton: CSSProperties = {
  padding: '9px 18px',
  borderRadius: '9px',
  border: '1px solid var(--border)',
  background: 'transparent',
  color: 'var(--text-secondary)',
  fontWeight: 600,
  fontSize: '13.5px',
  transition: `background var(--dur-fast) var(--ease-out-expo), color var(--dur-fast) var(--ease-out-expo)`,
};

export const skeletonRow: CSSProperties = {
  height: '14px',
  width: '100%',
  borderRadius: '4px',
  background: 'linear-gradient(90deg, var(--surface-hover) 25%, var(--border) 50%, var(--surface-hover) 75%)',
  backgroundSize: '200% 100%',
  animation: 'shimmer 1.4s ease-in-out infinite',
};
