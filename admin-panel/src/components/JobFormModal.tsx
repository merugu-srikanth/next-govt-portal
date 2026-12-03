import React, { useState, useEffect } from 'react';
import { X, Save, AlertCircle } from 'lucide-react';
import { JobNotification } from '../types';
import { jobService } from '../services/job.service';

interface JobFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  jobToEdit?: JobNotification | null;
}

const DEPARTMENTS = [
  'Bank',
  'UPSC',
  'SSC',
  'Railway',
  'Defence/Police',
  'PSU',
  'State PSC',
  'Teaching',
  'Medical',
  'Post Office'
];

const QUALIFICATIONS = [
  '10th Pass',
  '12th/10+2',
  'ITI',
  'Diploma',
  'Graduate',
  'Post-Graduate',
  'B.Tech/BE',
  'Medical/MBBS'
];

export const JobFormModal: React.FC<JobFormModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  jobToEdit
}) => {
  const [title, setTitle] = useState('');
  const [organization, setOrganization] = useState('');
  const [department, setDepartment] = useState('Railway');
  const [totalVacancies, setTotalVacancies] = useState<number>(100);
  const [selectedQualifications, setSelectedQualifications] = useState<string[]>(['Graduate']);
  const [stateStr, setStateStr] = useState('All India');
  const [salaryDisplay, setSalaryDisplay] = useState('Level 5 (₹29,200 - ₹92,300)');
  const [lastDateToApply, setLastDateToApply] = useState('2026-10-31');
  const [officialApplyUrl, setOfficialApplyUrl] = useState('https://www.rrbapply.gov.in/');
  const [status, setStatus] = useState<'Open' | 'Upcoming' | 'Closed'>('Open');
  const [isWalkIn, setIsWalkIn] = useState(false);
  const [overview, setOverview] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (jobToEdit) {
      setTitle(jobToEdit.title);
      setOrganization(jobToEdit.organization);
      setDepartment(jobToEdit.department);
      setTotalVacancies(jobToEdit.totalVacancies);
      setSelectedQualifications(jobToEdit.qualifications || ['Graduate']);
      setStateStr(jobToEdit.state ? jobToEdit.state.join(', ') : 'All India');
      setSalaryDisplay(jobToEdit.salaryDisplay || '');
      setLastDateToApply(jobToEdit.lastDateToApply || '');
      setOfficialApplyUrl(jobToEdit.officialApplyUrl || '');
      setStatus(jobToEdit.status || 'Open');
      setIsWalkIn(Boolean(jobToEdit.isWalkIn));
      setOverview(jobToEdit.overview || '');
    } else {
      // Default empty form
      setTitle('');
      setOrganization('');
      setDepartment('Railway');
      setTotalVacancies(500);
      setSelectedQualifications(['Graduate']);
      setStateStr('All India');
      setSalaryDisplay('₹35,400 - ₹1,12,400');
      setLastDateToApply('2026-10-30');
      setOfficialApplyUrl('https://ssc.gov.in');
      setStatus('Open');
      setIsWalkIn(false);
      setOverview('');
    }
    setError(null);
  }, [jobToEdit, isOpen]);

  if (!isOpen) return null;

  const toggleQual = (q: string) => {
    if (selectedQualifications.includes(q)) {
      setSelectedQualifications(selectedQualifications.filter((item) => item !== q));
    } else {
      setSelectedQualifications([...selectedQualifications, q]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const states = stateStr
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload: Partial<JobNotification> = {
      title,
      organization,
      department,
      totalVacancies: Number(totalVacancies),
      qualifications: selectedQualifications,
      state: states.length > 0 ? states : ['All India'],
      postNames: [title],
      salaryDisplay,
      notificationDate: new Date().toISOString().split('T')[0],
      lastDateToApply,
      officialApplyUrl,
      status,
      isWalkIn,
      overview: overview || `${organization} has published notification for ${totalVacancies} vacancies.`
    };

    try {
      if (jobToEdit) {
        await jobService.updateJob(jobToEdit.id, payload);
      } else {
        await jobService.createJob(payload);
      }
      onSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div>
            <h3 className="font-extrabold text-slate-900 text-sm">
              {jobToEdit ? 'Edit Recruitment Notification' : 'Create New Recruitment Notification'}
            </h3>
            <p className="text-[11px] text-slate-400">
              Published directly to BharatRojgar portal and live API feeds
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1 custom-scrollbar">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Title */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">Notification Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. SSC CGL Recruitment 2026 for 17,727 Posts"
              className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
            />
          </div>

          {/* Org & Dept */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Hiring Organization *</label>
              <input
                type="text"
                required
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="e.g. Staff Selection Commission"
                className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Department *</label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden bg-white"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Vacancies & Salary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Total Vacancies *</label>
              <input
                type="number"
                required
                min={1}
                value={totalVacancies}
                onChange={(e) => setTotalVacancies(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Pay Scale / Salary Display</label>
              <input
                type="text"
                value={salaryDisplay}
                onChange={(e) => setSalaryDisplay(e.target.value)}
                placeholder="e.g. ₹35,400 - ₹1,12,400"
                className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              />
            </div>
          </div>

          {/* Qualifications Pills */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">Eligible Qualifications *</label>
            <div className="flex flex-wrap gap-1.5">
              {QUALIFICATIONS.map((q) => {
                const isSelected = selectedQualifications.includes(q);
                return (
                  <button
                    key={q}
                    type="button"
                    onClick={() => toggleQual(q)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                      isSelected
                        ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {q}
                  </button>
                );
              })}
            </div>
          </div>

          {/* States & Last Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Posting States (Comma-separated)</label>
              <input
                type="text"
                value={stateStr}
                onChange={(e) => setStateStr(e.target.value)}
                placeholder="All India or Telangana, Andhra Pradesh"
                className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Last Date to Apply *</label>
              <input
                type="text"
                required
                value={lastDateToApply}
                onChange={(e) => setLastDateToApply(e.target.value)}
                placeholder="2026-10-31"
                className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              />
            </div>
          </div>

          {/* Official Apply URL */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">Official Application URL *</label>
            <input
              type="url"
              required
              value={officialApplyUrl}
              onChange={(e) => setOfficialApplyUrl(e.target.value)}
              placeholder="https://..."
              className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
            />
          </div>

          {/* Status & Walk-In options */}
          <div className="flex items-center gap-6 pt-1">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'Open' | 'Upcoming' | 'Closed')}
                className="px-3 py-1.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value="Open">Open</option>
                <option value="Upcoming">Upcoming</option>
                <option value="Closed">Closed</option>
              </select>
            </div>

            <label className="flex items-center gap-2 pt-4 text-xs font-bold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isWalkIn}
                onChange={(e) => setIsWalkIn(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span>Is Walk-in Interview Recruitment</span>
            </label>
          </div>

          {/* Overview */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">Overview / Brief Description</label>
            <textarea
              rows={2}
              value={overview}
              onChange={(e) => setOverview(e.target.value)}
              placeholder="Enter summary of notification..."
              className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
            />
          </div>

          {/* Modal Footer */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{loading ? 'Saving...' : jobToEdit ? 'Save Changes' : 'Publish Job'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
