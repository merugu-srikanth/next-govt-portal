import React from 'react';

/** One grey block. Numbers are pixels. */
export function Bone({ w = '100%', h = 14, r = 8, className = '' }: { w?: number | string; h?: number; r?: number; className?: string }) {
  return <i className={`sk ${className}`} style={{ width: w, height: h, borderRadius: r }} />;
}

/** The same piece several times. */
export function Repeat({ n, children }: { n: number; children: React.ReactNode }) {
  return <>{Array.from({ length: n }, (_, i) => <React.Fragment key={i}>{children}</React.Fragment>)}</>;
}
