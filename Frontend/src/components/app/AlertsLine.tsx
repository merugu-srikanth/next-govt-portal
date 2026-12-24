import React from 'react';
import Link from 'next/link';

/** Second choice under a job list or a "Browse jobs" button. */
export default function AlertsLine({ onClick }: { onClick?: () => void }) {
  return (
    <p className="ga-or">
      or <Link href="/job-alerts" onClick={onClick}>register for free matching alerts</Link>
    </p>
  );
}
