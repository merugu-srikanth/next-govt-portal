import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  color: 'blue' | 'emerald' | 'amber' | 'purple' | 'rose';
}

const colorMap = {
  blue: {
    bg: 'bg-blue-50',
    iconBg: 'bg-blue-600 text-white',
    text: 'text-blue-600',
    border: 'border-blue-100'
  },
  emerald: {
    bg: 'bg-emerald-50',
    iconBg: 'bg-emerald-600 text-white',
    text: 'text-emerald-600',
    border: 'border-emerald-100'
  },
  amber: {
    bg: 'bg-amber-50',
    iconBg: 'bg-amber-600 text-white',
    text: 'text-amber-600',
    border: 'border-amber-100'
  },
  purple: {
    bg: 'bg-purple-50',
    iconBg: 'bg-purple-600 text-white',
    text: 'text-purple-600',
    border: 'border-purple-100'
  },
  rose: {
    bg: 'bg-rose-50',
    iconBg: 'bg-rose-600 text-white',
    text: 'text-rose-600',
    border: 'border-rose-100'
  }
};

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  color
}) => {
  const styles = colorMap[color];

  return (
    <div className={`p-5 rounded-2xl bg-white border ${styles.border} shadow-xs hover:shadow-md transition-all duration-200 space-y-3`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-500">{title}</span>
        <div className={`p-2.5 rounded-xl ${styles.iconBg} shadow-xs`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <div>
        <h3 className="text-2xl font-black text-slate-900 tracking-tight">
          {typeof value === 'number' ? value.toLocaleString() : value}
        </h3>
        {subtitle && (
          <p className="text-[11px] font-semibold text-slate-400 mt-0.5">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
};
