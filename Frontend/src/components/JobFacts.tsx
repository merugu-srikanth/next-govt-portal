import React from 'react';
import { Users, CalendarDays, GraduationCap, Clock, IndianRupee, Wallet, BookOpen, MapPin } from 'lucide-react';
import { JobNotification } from '@/types/job';
import { formatDate } from '@/lib/job-format';

/** Only facts the notification actually has are listed. */
export default function JobFacts({ job }: { job: JobNotification }) {
  const facts = [
    { label: 'Vacancies', value: job.totalVacancies ? job.totalVacancies.toLocaleString('en-IN') : '', icon: Users },
    { label: 'Last date', value: formatDate(job.lastDateToApply), icon: CalendarDays },
    { label: 'Qualification', value: job.qualifications.join(', '), icon: GraduationCap },
    { label: 'Age limit', value: job.ageLimit, icon: Clock },
    { label: 'Pay', value: job.salary, icon: Wallet },
    { label: 'Application fee', value: job.applicationFee, icon: IndianRupee },
    { label: 'Exam date', value: formatDate(job.examDate), icon: BookOpen },
    { label: 'Location', value: job.jobLocation || job.state.join(', '), icon: MapPin }
  ].filter((f) => Boolean(f.value));

  return (
    <dl className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200">
      {facts.map(({ label, value, icon: Icon }, i) => (
        <div
          key={label}
          className={`flex items-start gap-3 bg-white p-4 ${facts.length % 2 && i === facts.length - 1 ? 'min-[420px]:col-span-2' : ''}`}
        >
          <span className="rounded-xl bg-blue-50 p-2 text-blue-700">
            <Icon className="h-4 w-4" aria-hidden />
          </span>
          <div className="min-w-0">
            <dt className="text-xs font-medium text-slate-500">{label}</dt>
            <dd className="break-words text-[15px] font-semibold leading-snug text-slate-900">{value}</dd>
          </div>
        </div>
      ))}
    </dl>
  );
}
