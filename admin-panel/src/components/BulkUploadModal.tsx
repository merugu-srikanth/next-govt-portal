import React, { useState } from 'react';
import { X, Upload, Download, FileSpreadsheet, AlertCircle, CheckCircle2 } from 'lucide-react';

export type BulkEntityType = 'jobs' | 'states' | 'pages';

interface BulkUploadModalProps {
  isOpen: boolean;
  entityType: BulkEntityType;
  onClose: () => void;
  onUpload: (items: Array<Record<string, unknown>>) => Promise<number>;
}

const SAMPLE_TEMPLATES: Record<
  BulkEntityType,
  { csv: string; json: string; label: string; hint: string }
> = {
  jobs: {
    label: 'Jobs / Recruitments',
    hint: 'Use semicolons (;) for multi-value columns like state, qualifications, and postNames.',
    csv: `title,organization,department,totalVacancies,qualifications,state,postNames,salary,lastDateToApply,officialApplyUrl,status,metaTitle,metaDescription
"SSC MTS & Havaldar 2026","Staff Selection Commission (SSC)","SSC",4500,"10th Pass","All India","Multi Tasking Staff;Havaldar","₹18,000 - ₹56,900","2026-11-30","https://ssc.gov.in","Open","SSC MTS 2026 Recruitment – 4500 Posts","Apply online for 4500 SSC MTS & Havaldar vacancies."
"TSPSC Group 4 Services 2026","Telangana State Public Service Commission","State PSC",1200,"Graduate","Telangana","Junior Assistant;Junior Accountant","₹24,280 - ₹72,850","2026-12-15","https://www.tspsc.gov.in","Open","",""`,
    json: JSON.stringify(
      [
        {
          title: 'SSC MTS & Havaldar 2026',
          organization: 'Staff Selection Commission (SSC)',
          department: 'SSC',
          totalVacancies: 4500,
          qualifications: ['10th Pass'],
          state: ['All India'],
          postNames: ['Multi Tasking Staff', 'Havaldar'],
          salary: '₹18,000 - ₹56,900',
          lastDateToApply: '2026-11-30',
          officialApplyUrl: 'https://ssc.gov.in',
          status: 'Open',
          seo: {
            metaTitle: 'SSC MTS 2026 Recruitment – 4500 Posts',
            metaDescription: 'Apply online for 4500 SSC MTS & Havaldar vacancies.'
          }
        }
      ],
      null,
      2
    )
  },
  states: {
    label: 'States & UTs',
    hint: 'Use semicolons (;) for keyRecruitments. Region must be South, North, West, East, Central, North-East, or UT.',
    csv: `name,capital,region,isUnionTerritory,pscName,pscFullName,pscWebsite,activeJobsCount,totalVacancies,keyRecruitments,metaTitle,metaDescription
"Goa","Panaji","West",false,"GPSC","Goa Public Service Commission","https://gpsc.goa.gov.in",12,"450+","GPSC Civil Service;Goa Police","Goa Govt Jobs 2026","Latest Goa GPSC and police recruitment notifications."`,
    json: JSON.stringify(
      [
        {
          name: 'Goa',
          capital: 'Panaji',
          region: 'West',
          isUnionTerritory: false,
          pscName: 'GPSC',
          pscFullName: 'Goa Public Service Commission',
          pscWebsite: 'https://gpsc.goa.gov.in',
          activeJobsCount: 12,
          totalVacancies: '450+',
          keyRecruitments: ['GPSC Civil Service', 'Goa Police']
        }
      ],
      null,
      2
    )
  },
  pages: {
    label: 'CMS Pages & Guides',
    hint: 'Provide slug, title, eyebrow, mainHeading, subtitle, and optional metaTitle/metaDescription.',
    csv: `slug,title,pageType,eyebrow,mainHeading,subtitle,quickAnswer,metaTitle,metaDescription
"exam-calendar-2026","Exam Calendar 2026","custom","Annual Schedule","2026 Central & State Exam Calendar","Upcoming UPSC, SSC, RRB, and State PSC dates","Track tentative and confirmed exam schedules in one place.","2026 Govt Exam Calendar","Complete schedule of UPSC, SSC, RRB, and Bank exams in 2026."`,
    json: JSON.stringify(
      [
        {
          slug: 'exam-calendar-2026',
          title: 'Exam Calendar 2026',
          pageType: 'custom',
          eyebrow: 'Annual Schedule',
          mainHeading: '2026 Central & State Exam Calendar',
          subtitle: 'Upcoming UPSC, SSC, RRB, and State PSC dates',
          quickAnswer: 'Track tentative and confirmed exam schedules in one place.',
          seo: {
            metaTitle: '2026 Govt Exam Calendar',
            metaDescription: 'Complete schedule of UPSC, SSC, RRB, and Bank exams in 2026.'
          }
        }
      ],
      null,
      2
    )
  }
};

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function splitMulti(val: string): string[] {
  return val
    .split(/[;|]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function parseCsvText(csvText: string, entityType: BulkEntityType): Array<Record<string, unknown>> {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];

  const headers = parseCsvLine(lines[0]);
  const rows: Array<Record<string, unknown>> = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    const row: Record<string, unknown> = {};
    const seo: Record<string, unknown> = {};

    headers.forEach((h, idx) => {
      const rawVal = cols[idx] ?? '';
      if (!rawVal) return;

      if (h === 'metaTitle' || h === 'metaDescription' || h === 'canonicalUrl') {
        seo[h] = rawVal;
      } else if (h === 'keywords') {
        seo.keywords = splitMulti(rawVal);
      } else if (
        ['qualifications', 'state', 'postNames', 'selectionProcess', 'howToApply', 'keyRecruitments'].includes(h)
      ) {
        row[h] = splitMulti(rawVal);
      } else if (['totalVacancies', 'minAge', 'maxAge', 'activeJobsCount'].includes(h)) {
        row[h] = Number(rawVal) || 0;
      } else if (['isWalkIn', 'isFeatured', 'isNew', 'isUnionTerritory', 'isActive'].includes(h)) {
        row[h] = rawVal.toLowerCase() === 'true' || rawVal === '1';
      } else {
        row[h] = rawVal;
      }
    });

    if (Object.keys(seo).length > 0) {
      row.seo = seo;
    }

    if (entityType === 'jobs' && !row.postNames && row.title) {
      row.postNames = [String(row.title)];
    }

    if (Object.keys(row).length > 0) {
      rows.push(row);
    }
  }

  return rows;
}

export const BulkUploadModal: React.FC<BulkUploadModalProps> = ({
  isOpen,
  entityType,
  onClose,
  onUpload
}) => {
  const [rawInput, setRawInput] = useState('');
  const [parsedItems, setParsedItems] = useState<Array<Record<string, unknown>>>([]);
  const [parseError, setParseError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  if (!isOpen) return null;

  const tpl = SAMPLE_TEMPLATES[entityType];

  const handleParse = (text: string) => {
    setRawInput(text);
    setParseError(null);
    const trimmed = text.trim();
    if (!trimmed) {
      setParsedItems([]);
      return;
    }

    try {
      if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
        const json = JSON.parse(trimmed);
        const list = Array.isArray(json)
          ? json
          : json.jobs || json.states || json.pages || [];
        if (!Array.isArray(list)) {
          throw new Error('JSON must be an array of records.');
        }
        setParsedItems(list);
      } else {
        const rows = parseCsvText(trimmed, entityType);
        if (rows.length === 0) {
          throw new Error('Could not parse CSV rows. Ensure header row + at least 1 data row.');
        }
        setParsedItems(rows);
      }
    } catch (err) {
      setParsedItems([]);
      setParseError(err instanceof Error ? err.message : 'Invalid CSV or JSON format');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      handleParse(String(reader.result || ''));
    };
    reader.readAsText(file);
  };

  const downloadFile = (content: string, filename: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSubmit = async () => {
    if (parsedItems.length === 0) return;
    setUploading(true);
    setParseError(null);
    try {
      await onUpload(parsedItems);
      setRawInput('');
      setParsedItems([]);
      onClose();
    } catch (err) {
      setParseError(err instanceof Error ? err.message : 'Bulk upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-100 text-indigo-700">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm">
                Bulk Upload {tpl.label} (CSV / JSON)
              </h3>
              <p className="text-[11px] text-slate-500">
                Auto-generates slugs &amp; SEO tags • Queues into Pending Admin Approval
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 overflow-y-auto flex-1 text-xs">
          {/* Template Downloads + File Input */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="space-y-0.5">
              <p className="font-bold text-slate-800">1. Upload CSV or JSON File</p>
              <p className="text-[11px] text-slate-500">{tpl.hint}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => downloadFile(tpl.csv, `${entityType}-template.csv`, 'text/csv')}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-blue-600" />
                <span>Sample CSV</span>
              </button>
              <button
                type="button"
                onClick={() => downloadFile(tpl.json, `${entityType}-template.json`, 'application/json')}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-indigo-600" />
                <span>Sample JSON</span>
              </button>
              <label className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>Choose File</span>
                <input
                  type="file"
                  accept=".csv,.json,text/csv,application/json"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Paste Box */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-bold text-slate-700">
                2. Or Paste CSV / JSON Payload Directly
              </label>
              <button
                type="button"
                onClick={() => handleParse(tpl.csv)}
                className="text-[11px] font-bold text-blue-600 hover:underline cursor-pointer"
              >
                Load Sample Data
              </button>
            </div>
            <textarea
              rows={6}
              value={rawInput}
              onChange={(e) => handleParse(e.target.value)}
              placeholder="Paste CSV rows (with header) or JSON array here..."
              className="w-full font-mono text-[11px] px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden bg-slate-50/50"
            />
          </div>

          {parseError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2 text-rose-700 font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{parseError}</span>
            </div>
          )}

          {/* Preview */}
          {parsedItems.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-emerald-700 font-bold">
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  Ready to upload {parsedItems.length} record{parsedItems.length > 1 ? 's' : ''} (will require Admin Approval before going live on Enduser)
                </span>
              </div>
              <div className="border border-slate-200 rounded-2xl overflow-hidden max-h-48 overflow-y-auto">
                <table className="w-full text-left text-[11px]">
                  <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-100">
                    <tr>
                      <th className="py-2 px-3">#</th>
                      <th className="py-2 px-3">Title / Name</th>
                      <th className="py-2 px-3">Details</th>
                      <th className="py-2 px-3">Approval</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {parsedItems.slice(0, 10).map((item, idx) => (
                      <tr key={idx}>
                        <td className="py-2 px-3 text-slate-400 font-mono">{idx + 1}</td>
                        <td className="py-2 px-3 font-bold text-slate-900">
                          {String(item.title || item.name || item.slug || 'Untitled')}
                        </td>
                        <td className="py-2 px-3 text-slate-600">
                          {String(
                            item.organization ||
                              item.pscName ||
                              item.mainHeading ||
                              item.department ||
                              ''
                          )}
                        </td>
                        <td className="py-2 px-3">
                          <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 font-bold text-[10px]">
                            Pending Approval
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={parsedItems.length === 0 || uploading}
            onClick={handleSubmit}
            className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md disabled:opacity-50 cursor-pointer"
          >
            {uploading
              ? 'Uploading...'
              : `Upload ${parsedItems.length} Record${parsedItems.length === 1 ? '' : 's'} to Queue`}
          </button>
        </div>
      </div>
    </div>
  );
};
