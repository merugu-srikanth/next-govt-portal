import React from 'react';
import { departmentIcon } from '@/lib/portal-icons';

/** Small 3D icon for a job row, chosen by department. */
export default function OrgTile({ department = '' }: { department?: string }) {
  return (
    <span className={`ga-org ga-t${department.length % 5}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={departmentIcon(department)} alt="" width={34} height={34} loading="lazy" decoding="async" />
    </span>
  );
}
