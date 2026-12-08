import React from 'react';
import { ogImages } from '@/lib/og';
import { Metadata } from 'next';
import Link from 'next/link';
import {
  Building2,
  Briefcase,
  Users,
  ShieldCheck,
  ArrowRight,
  Train,
  Landmark,
  Shield,
  GraduationCap
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Breadcrumbs from '@/components/Breadcrumbs';
import EditorialGuideSection from '@/components/EditorialGuideSection';
import SiteStructuredData from '@/components/SiteStructuredData';
import {
  buildAbsoluteUrl,
  computeTaxonomies,
  fetchPublicJobs,
  fetchPublicSettings
} from '@/lib/api-client';
import { getDepartmentsDirectoryEditorialGuide } from '@/lib/editorial-content';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await fetchPublicSettings();
  const canonical = buildAbsoluteUrl(settings.seo.siteUrl, '/jobs-by-department');
  return {
    title: 'Govt Jobs by Department & Ministry 2026',
    description:
      'Browse Central and State Government vacancies by department: Railways (RRB), Banking (SBI/IBPS/RBI), UPSC, SSC, Defence & Police, Teaching, Healthcare, and PSUs.',
    alternates: { canonical },
    openGraph: {
      title: `Government Jobs by Department 2026 | ${settings.branding.brandName}`,
      description: 'Explore sector-wise government job opportunities across India’s top ministries and public sector organizations.',
      url: canonical,
      siteName: settings.branding.brandName,
      type: 'website', images: ogImages(settings)
    }
  };
}

export default async function DepartmentsDirectoryPage() {
  const allJobs = await fetchPublicJobs({ limit: 250 });
  const { departments } = computeTaxonomies(allJobs);
  const guide = getDepartmentsDirectoryEditorialGuide(departments.length);

  const departmentIcons: Record<string, React.ComponentType<{ className?: string }>> = {
    railway: Train,
    bank: Landmark,
    defencepolice: Shield,
    'state-psc': Building2,
    ssc: Briefcase,
    upsc: Building2,
    education: GraduationCap,
    health: Users
  };

  return (
    <div className="min-h-screen flex flex-col text-slate-900" style={{ backgroundColor: 'var(--bg-page, #f4f7fb)' }}>
      <SiteStructuredData
        pageTitle="Government Jobs by Department & Ministry 2026"
        pageDescription="Browse Central and State government job vacancies categorized by sector and ministry."
        pagePath="/jobs-by-department"
        faqs={guide.faqs}
        itemList={departments.map((d) => ({
          name: `${d.name} Recruitment 2026`,
          url: `/jobs-by-department/${d.slug}`
        }))}
      />

      <Header />

      <main className="flex-1 max-w-6xl mx-auto px-4 py-6 w-full space-y-6">
        <Breadcrumbs
          items={[
            { label: 'Govt Jobs', href: '/govt-jobs' },
            { label: 'Jobs by Department' }
          ]}
        />

        <section className="relative overflow-hidden bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-black px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
              <Building2 className="w-3.5 h-3.5" /> Ministry &amp; Department Directory
            </span>
            <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
              <ShieldCheck className="w-3.5 h-3.5 inline mr-1 text-emerald-600" />
              Verified Sector Openings
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
            Government Jobs by Department &amp; Ministry 2026
          </h1>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-4xl">
            Explore verified recruitments across India’s central ministries, defence &amp; police forces, public sector banks, railway recruitment boards, autonomous scientific institutes, and State PSCs.
          </p>
        </section>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {departments.map((dept) => {
            const Icon = departmentIcons[dept.slug] || Building2;
            const deptJobs = allJobs.filter((j) =>
              j.department.toLowerCase() === dept.name.toLowerCase()
            );
            const totalVacancies = deptJobs.reduce((acc, j) => acc + (j.totalVacancies || 0), 0);

            return (
              <Link
                key={dept.slug}
                href={`/jobs-by-department/${dept.slug}`}
                className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs hover:shadow-md hover:border-blue-400 hover:-translate-y-1 transition-all flex flex-col justify-between space-y-3 group"
              >
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200/60">
                    {dept.count} Notifications
                  </span>
                </div>

                <div>
                  <h2 className="font-extrabold text-slate-900 text-base group-hover:text-blue-600 transition-colors">
                    {dept.name}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {totalVacancies > 0 ? `${totalVacancies.toLocaleString('en-IN')} Posts Tracked` : 'Recruitments Indexed'}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-blue-600">
                  <span>View All Openings</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>

        <EditorialGuideSection guide={guide} />
      </main>

      <Footer />
    </div>
  );
}
