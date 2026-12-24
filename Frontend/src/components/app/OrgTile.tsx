import React from 'react';
import { Building2, Factory, FlaskConical, Gavel, Hospital, Landmark, School, ShieldCheck, TrainFront } from 'lucide-react';

const KINDS: [RegExp, React.ComponentType<{ 'aria-hidden'?: boolean }>, number][] = [
  [/rail/i, TrainFront, 1],
  [/bank|insurance/i, Landmark, 0],
  [/police|defen[cs]e/i, ShieldCheck, 3],
  [/medical|health/i, Hospital, 2],
  [/teach|educat|universit|institute/i, School, 3],
  [/research|science|space/i, FlaskConical, 1],
  [/judici/i, Gavel, 4],
  [/psu|engineer|aviation|corporation/i, Factory, 2]
];

/** Small coloured icon for a job row on phones, chosen by department. */
export default function OrgTile({ department = '' }: { department?: string }) {
  const [, Icon, tone] = KINDS.find(([re]) => re.test(department)) ?? [null, Building2, department.length % 5];
  return <span className={`ga-org ga-t${tone}`}><Icon aria-hidden /></span>;
}
