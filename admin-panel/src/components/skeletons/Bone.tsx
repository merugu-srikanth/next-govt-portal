import React from 'react';
import './skeletons.css';

/** One grey moving block. Size and shape come from the class names. */
export const Bone: React.FC<{ className?: string; style?: React.CSSProperties }> = ({ className = 'h-3 w-full', style }) => (
  <span aria-hidden className={`sk-bone block rounded ${className}`} style={style} />
);

/** Tells screen readers that the area is loading; the blocks themselves are silent. */
export const Loading: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <div role="status" aria-label="Loading" className={className}>
    {children}
  </div>
);

export const times = <T,>(n: number, make: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => make(i));
