import React, { useEffect, useState } from 'react';
import { BellRing, CheckCircle2, Loader2, X, AlertCircle } from 'lucide-react';
import { alertService, AlertPreview, AlertSendResult } from '../services/alert.service';

interface Props {
  jobIds: string[];
  onClose: () => void;
}

/**
 * Shows who will get each selected job (matching interests, not sent before) and sends the push alerts.
 * The server sends in small batches; this keeps calling until nothing is left.
 */
export const SendAlertsModal: React.FC<Props> = ({ jobIds, onClose }) => {
  const [preview, setPreview] = useState<AlertPreview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<AlertSendResult | null>(null);

  useEffect(() => {
    alertService
      .preview(jobIds)
      .then((res) => setPreview(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load the preview.'));
  }, [jobIds]);

  const send = async () => {
    setSending(true);
    setError(null);
    const total: AlertSendResult = { sent: 0, failed: 0, removedDevices: 0, remaining: 0 };
    try {
      for (let round = 0; round < 200; round++) {
        const res = await alertService.send(jobIds);
        total.sent += res.data.sent;
        total.failed += res.data.failed;
        total.removedDevices += res.data.removedDevices;
        total.remaining = res.data.remaining;
        setResult({ ...total });
        if (res.data.remaining === 0 || res.data.sent + res.data.failed === 0) break;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sending failed.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <BellRing className="w-5 h-5 text-amber-600" /> Send job alerts to users
          </h2>
          <button type="button" onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100 cursor-pointer" aria-label="Close">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <div className="p-5 overflow-auto space-y-4 text-xs">
          <p className="text-slate-600">
            Each job goes only to subscribers whose qualification, state, department and organization type match. A job
            that was already sent to a subscriber is <strong>never sent to them again</strong>.
          </p>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" /> {error}
            </div>
          )}

          {!preview && !error && (
            <div className="flex items-center gap-2 text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin" /> Checking subscribers…
            </div>
          )}

          {preview && (
            <>
              {!preview.configured && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800">
                  Push notifications are not set up on the server yet (Firebase keys missing).
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 font-semibold">Active subscribers: {preview.subscribers}</span>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 font-bold">Alerts to send now: {preview.toSend}</span>
                {preview.notFound > 0 && (
                  <span className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 font-semibold">
                    {preview.notFound} not live (skipped)
                  </span>
                )}
              </div>
              <table className="w-full text-left border border-slate-100 rounded-xl overflow-hidden">
                <thead className="bg-slate-50 text-[10px] uppercase text-slate-500">
                  <tr>
                    <th className="py-2 px-3">Job</th>
                    <th className="py-2 px-3 text-center">Matching</th>
                    <th className="py-2 px-3 text-center">Already sent</th>
                    <th className="py-2 px-3 text-center">No device</th>
                    <th className="py-2 px-3 text-center">Will send</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {preview.perJob.map((r) => (
                    <tr key={r.jobId}>
                      <td className="py-2 px-3 font-semibold text-slate-800">{r.title}</td>
                      <td className="py-2 px-3 text-center">{r.matched}</td>
                      <td className="py-2 px-3 text-center text-slate-500">{r.alreadySent}</td>
                      <td className="py-2 px-3 text-center text-slate-500">{r.noDevice}</td>
                      <td className="py-2 px-3 text-center font-bold text-emerald-700">{r.toSend}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="text-[11px] text-slate-500">
                "No device" = the subscriber did not allow notifications (email / WhatsApp only).
              </p>
            </>
          )}

          {result && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                Sent {result.sent} alert(s)
                {result.failed ? `, ${result.failed} could not be delivered` : ''}
                {result.removedDevices ? `, removed ${result.removedDevices} expired device(s)` : ''}
                {sending ? '… sending' : result.remaining ? `. ${result.remaining} left: click Send again.` : '. Done.'}
              </span>
            </div>
          )}
        </div>

        <div className="px-5 py-4 border-t border-slate-100 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-xs cursor-pointer">
            Close
          </button>
          <button
            type="button"
            disabled={!preview || !preview.configured || preview.toSend === 0 || sending || (result !== null && result.remaining === 0)}
            onClick={send}
            className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <BellRing className="w-4 h-4" />}
            {sending ? 'Sending…' : `Send ${preview?.toSend ?? ''} alert(s)`}
          </button>
        </div>
      </div>
    </div>
  );
};
