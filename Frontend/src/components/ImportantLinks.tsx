import React from 'react';
import { ExternalLink, FileDown, ShieldCheck, AlertTriangle } from 'lucide-react';
import { JobNotification } from '@/types/job';

interface ImportantLinksProps {
  job: JobNotification;
}

export default function ImportantLinks({ job }: ImportantLinksProps) {
  const links = [
    {
      title: 'Apply Online (Official Application Portal)',
      url: job.officialApplyUrl,
      btnLabel: 'Click Here to Apply',
      isPrimary: true,
      badge: 'Official Portal'
    },
    {
      title: 'Download Detailed Notification PDF',
      url: job.officialNotificationPdf,
      btnLabel: 'Download PDF',
      isPrimary: false,
      badge: 'Official Gazette/PDF'
    }
  ];

  return (
    <div className="space-y-4 my-8">
      <div className="flex items-center gap-2">
        <ShieldCheck className="w-5 h-5 text-emerald-600" />
        <h3 className="text-lg font-bold text-slate-900 tracking-tight">
          Important Verified Official Links
        </h3>
      </div>

      <div className="bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden divide-y divide-slate-200">
        {links.map((item, idx) => (
          <div
            key={idx}
            className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white transition"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  {item.badge}
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  {job.organization}
                </span>
              </div>
              <p className="font-bold text-slate-900 text-sm sm:text-base">
                {item.title}
              </p>
            </div>

            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition shadow-xs ${
                item.isPrimary
                  ? 'bg-blue-600 hover:bg-blue-700 text-white'
                  : 'bg-white hover:bg-slate-100 text-slate-800 border border-slate-300'
              }`}
            >
              {item.isPrimary ? (
                <ExternalLink className="w-4 h-4" />
              ) : (
                <FileDown className="w-4 h-4 text-rose-600" />
              )}
              <span>{item.btnLabel}</span>
            </a>
          </div>
        ))}
      </div>

      {/* Safety Notice */}
      <div className="p-3.5 bg-amber-50/80 border border-amber-200/80 rounded-xl flex items-start gap-2.5 text-xs text-amber-900">
        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <span>
          <strong>Advisory for Candidates:</strong> Never share OTPs, credit/debit card PINs, or pay registration fees on unauthorized third-party domains. Always verify that the destination URL belongs to an authentic government or PSU portal ({job.sourceAuthorityName}).
        </span>
      </div>
    </div>
  );
}
