import React from 'react';
import { Users, Calendar, GraduationCap, Clock, IndianRupee, BookOpen } from 'lucide-react';
import { JobNotification } from '@/types/job';

interface JobFactsProps {
  job: JobNotification;
}

export default function JobFacts({ job }: JobFactsProps) {
  const facts = [
    {
      label: 'Total Vacancies',
      value: `${job.totalVacancies.toLocaleString()} Posts`,
      icon: Users,
      color: 'text-blue-600 bg-blue-50'
    },
    {
      label: 'Last Date to Apply',
      value: job.lastDateToApply,
      icon: Calendar,
      color: 'text-rose-600 bg-rose-50'
    },
    {
      label: 'Essential Qualification',
      value: job.qualifications.join(', '),
      icon: GraduationCap,
      color: 'text-indigo-600 bg-indigo-50'
    },
    {
      label: 'Prescribed Age Limit',
      value: job.ageLimit,
      icon: Clock,
      color: 'text-amber-600 bg-amber-50'
    },
    {
      label: 'Application Fee',
      value: job.applicationFee,
      icon: IndianRupee,
      color: 'text-emerald-600 bg-emerald-50'
    },
    {
      label: 'Examination Date',
      value: job.examDate || 'To be announced soon',
      icon: BookOpen,
      color: 'text-purple-600 bg-purple-50'
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5 my-6">
      {facts.map((item, idx) => {
        const Icon = item.icon;
        return (
          <div
            key={idx}
            className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-2 hover:border-slate-300 transition"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500 font-medium">{item.label}</span>
              <div className={`p-2 rounded-xl ${item.color}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>
            <p className="font-bold text-slate-900 text-sm sm:text-base leading-tight">
              {item.value}
            </p>
          </div>
        );
      })}
    </div>
  );
}
