'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SocialLinks from './SocialLinks';
import Breadcrumbs from '@/components/Breadcrumbs';
import { Mail, Clock, Send, CheckCircle2, MessageSquare, AlertCircle, ShieldCheck } from 'lucide-react';
import Dropdown from '@/components/app/Dropdown';
import { SITE_CONFIG } from '@/lib/site-config';
import { useSiteSettings } from '@/components/SiteSettingsProvider';

export default function ContactClient() {
  const { settings } = useSiteSettings();
  const { branding, theme } = settings;
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    topic: 'Job Correction',
    message: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) return;
    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch(`${SITE_CONFIG.apiUrl}/public/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || 'Unable to submit your message right now.');
      }
      setFormSubmitted(true);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? `${err.message} You can also reach our editorial desk directly at ${branding.editorialEmail}.`
          : `Could not reach the backend server. Please email ${branding.editorialEmail} directly.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col text-slate-900"
      style={{ backgroundColor: theme.pageBg || '#f4f7fb' }}
    >
      <div className="shrink-0 z-40 w-full contents">
        <Header />
      </div>

      <main className="flex-1 max-w-4xl mx-auto px-4 py-8 w-full">
        <Breadcrumbs items={[{ label: 'Contact Us' }]} />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 my-6">
          <div className="md:col-span-1 space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs space-y-4">
              <span className="text-xs font-bold text-blue-700 uppercase tracking-wider">
                Support &amp; Corrections
              </span>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight leading-snug">
                Get in Touch with Our Editorial Team
              </h1>
              <p className="text-xs text-slate-600 leading-relaxed">
                Found a changed deadline, typo in a vacancy table, or broken official PDF link? Let us know and our editors will verify and update it quickly.
              </p>
              <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
                <strong>Please note:</strong> we are an information website only. We do not offer jobs, internships or apprenticeships, and we cannot accept
                applications or check application status. Apply and ask about your application on the official website of the recruiting organisation.
              </p>

              <div className="space-y-3 pt-2 text-xs text-slate-700">
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                  <div>
                    <strong className="block text-slate-900">Editorial &amp; Corrections:</strong>
                    <span className="text-slate-600 break-all">{branding.editorialEmail}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                  <div>
                    <strong className="block text-slate-900">General Support &amp; Privacy:</strong>
                    <span className="text-slate-600 break-all">{branding.supportEmail}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                  <div>
                    <strong className="block text-slate-900">Website &amp; Job Updates:</strong>
                    <span className="text-slate-600">{branding.editorialHours}</span>
                  </div>
                </div>
                <SocialLinks title="Follow us" />
              </div>
            </div>

            <div className="bg-blue-50/70 rounded-2xl border border-blue-200 p-4 text-xs text-blue-900 space-y-1.5">
              <strong className="block font-bold">Important Notice for Candidates:</strong>
              <p className="leading-relaxed">
                {branding.brandName} is an independent informational portal. We <strong>cannot</strong> edit submitted government forms, issue admit cards, or process exam fee refunds. Please contact the official recruiting board directly for application grievances.
              </p>
            </div>
          </div>

          <div className="md:col-span-2">
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs">
              {formSubmitted ? (
                <div className="py-12 text-center space-y-3">
                  <div className="w-14 h-14 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">Message Received</h2>
                  <p className="text-xs sm:text-sm text-slate-600 max-w-sm mx-auto">
                    Thank you, <strong>{formData.name}</strong>. Our editorial desk has logged your note regarding &ldquo;{formData.topic}&rdquo; and aims to review submissions within 24 hours.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setFormSubmitted(false);
                      setFormData({ name: '', email: '', topic: 'Job Correction', message: '' });
                    }}
                    className="mt-2 text-xs font-bold text-blue-700 hover:underline cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-blue-600" />
                    <span>Send Feedback or Report a Correction</span>
                  </h2>

                  {submitError && (
                    <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="contact-name" className="text-xs font-bold text-slate-700">
                        Your Full Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        placeholder="e.g. Rahul Sharma"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="contact-email" className="text-xs font-bold text-slate-700">
                        Email Address
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        placeholder="you@example.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-slate-700">
                      Subject / Category
                    </span>
                    <Dropdown
                      id="contact-topic"
                      label="Subject / Category"
                      value={formData.topic}
                      onChange={(topic) => setFormData({ ...formData, topic })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm"
                      options={[
                        { value: 'Job Correction', label: 'Report Error or Corrigendum in Notification' },
                        { value: 'Broken Link', label: 'Broken Official PDF or Apply Link' },
                        { value: 'Suggestion', label: 'Feature or Exam Guide Suggestion' },
                        { value: 'Privacy Request', label: 'Privacy or Data Removal Request' },
                        { value: 'Other', label: 'General Feedback' }
                      ]}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contact-message" className="text-xs font-bold text-slate-700">
                      Message / Details
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      required
                      placeholder="Please include the notification title, official reference link, or details you want us to review..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500 resize-y"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 bg-slate-900 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-md disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                    <span>{submitting ? 'Submitting Message...' : 'Submit Message to Editorial Desk'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Helpful Support & Policy Guidance Section */}
        <section className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-6 mt-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-emerald-700 font-bold text-xs uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>How We Handle Candidate Feedback &amp; Corrections</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              Transparent Communication &amp; Rapid Corrigendum Review
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              Public sector recruitment dates change frequently—commissions routinely extend registration deadlines, revise category-wise vacancy counts, or update official application URLs. Reader reports help keep {SITE_CONFIG.brandName} accurate for thousands of students preparing across India.
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">
              When you report a discrepancy, our editorial team cross-checks the claim directly against the recruiting authority’s primary `.gov.in` or `.nic.in` press release before updating the notification table and timestamp. For more information about how we handle data or verify sources, please review our{' '}
              <Link href="/editorial-policy" className="font-bold text-blue-700 hover:underline">
                Editorial Policy
              </Link>
              ,{' '}
              <Link href="/privacy-policy" className="font-bold text-blue-700 hover:underline">
                Privacy Policy
              </Link>
              , and{' '}
              <Link href="/disclaimer" className="font-bold text-blue-700 hover:underline">
                Legal Disclaimer
              </Link>
              .
            </p>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100">
            <h3 className="text-lg font-bold text-slate-900">What to Include When Reporting a Notification Update</h3>
            <p className="text-sm text-slate-700 leading-relaxed">
              To help our editors verify your request quickly, please include the exact recruitment title, the name of the commission or board (for example, SSC, RRB, IBPS, TSPSC, APPSC, or UPPSC), what detail needs updating (such as an extended last date, revised exam schedule, or broken official PDF link), and if possible the official press note or corrigendum URL.
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">
              Please remember that we never ask candidates for personal passwords, OTPs, bank account numbers, or Aadhaar details when resolving support tickets. Never attach sensitive financial documents or confidential identity scans to general feedback messages.
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">
              We also welcome feedback from teachers, coaching mentors, and student communities regarding missing state-level exams, confusing age-relaxation tables, or accessibility improvements on mobile devices. Every notification guide on {SITE_CONFIG.brandName} is built to be practical on low-bandwidth smartphones as well as desktop browsers, so if any page feels hard to read or navigate on your phone, please let us know.
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">
              If you represent an educational institution or want to inquire about content partnerships, copyright attributions, or privacy compliance under India’s Digital Personal Data Protection Act, reach our editorial and support desk directly using the email contacts listed on this page. Genuine inquiries are logged, reviewed by a human team member, and answered thoughtfully without automated canned responses.
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">
              Before writing in about application eligibility, age calculation formulas, or state domicile certificates, you may also want to inspect the detailed Frequently Asked Questions on the relevant recruitment guide or State PSC directory page. Many common doubts—such as whether other-state candidates can apply under the open General quota, how financial-year validity works for OBC-NCL or EWS certificates, and where to verify official payment reconciliation—are answered step by step right inside each guide. When official commissions issue fresh corrigenda extending deadlines or revising exam centers, our team updates both the notification summary table and the editorial review date promptly.
            </p>
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-100">
            <h3 className="text-lg font-bold text-slate-900">Frequently Asked Support Questions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm text-slate-700">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <p className="font-bold text-slate-900">Can Govt Career Alerts fix a mistake in my submitted exam form?</p>
                <p className="leading-relaxed">
                  No. Because we are an independent information portal, we have zero access to official government databases. To edit submitted forms, use the official commission’s candidate login correction window or contact their official helpdesk directly.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <p className="font-bold text-slate-900">How fast are broken links or wrong dates fixed?</p>
                <p className="leading-relaxed">
                  Verified link errors and deadline extensions are prioritized during our daily editorial review cycle and typically updated within 24 hours.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <p className="font-bold text-slate-900">How can I suggest a State PSC or PSU notification to list?</p>
                <p className="leading-relaxed">
                  Choose &ldquo;Feature or Exam Guide Suggestion&rdquo; above and share the official `.gov.in` advertisement URL. Once verified, our editors will publish a structured eligibility and salary guide.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <p className="font-bold text-slate-900">How do I unsubscribe or remove my alert email?</p>
                <p className="leading-relaxed">
                  Select &ldquo;Privacy or Data Removal Request&rdquo; in the form above or write to {SITE_CONFIG.supportEmail} from your registered email address for prompt deletion.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
