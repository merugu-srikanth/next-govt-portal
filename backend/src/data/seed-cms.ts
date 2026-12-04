import { CmsPageContent, SiteSettingsData } from '../types/common.types';

export const DEFAULT_SITE_SETTINGS: SiteSettingsData = {
  branding: {
    brandName: 'Sarkari Job Hub',
    shortBrand: 'SJH',
    tagline: 'Verified Government Jobs, Exam Guides & Official Career Updates',
    headerQuote: 'Small Steps Today, Big Success Tomorrow',
    logoUrl: '',
    faviconUrl: '/favicon.ico',
    ogImageUrl: '/opengraph-image',
    supportEmail: 'support@sarkarijobhub.local',
    editorialEmail: 'editorial@sarkarijobhub.local',
    privacyEmail: 'privacy@sarkarijobhub.local',
    editorialTeamName: 'Sarkari Job Hub Editorial Desk',
    editorialHours: 'Mon–Sat (10 AM – 6 PM IST)'
  },
  theme: {
    primaryNavy: '#0b2545',
    primaryBlue: '#1d4ed8',
    accentSaffron: '#f97316',
    accentGreen: '#15803d',
    pageBg: '#f4f7fb',
    surfaceBg: '#ffffff',
    headerBg: '#ffffff',
    footerBg: '#0f172a',
    textPrimary: '#0f172a',
    tickerBgStart: '#0b2545',
    tickerBgEnd: '#1d4ed8'
  },
  hero: {
    quote: 'Sarkari Naukri Se Secure Bhavishya',
    badgeText: 'Source-Verified Official Notifications',
    titlePrefix: 'Your Dream Government Job',
    titleHighlight: 'Starts with Clear Information',
    subtitle:
      'Explore Central and State Government notifications, eligibility checklists, salary breakdowns, and direct official links across all 28 States & 8 Union Territories.',
    hotTags: [
      { label: 'SSC CGL', href: '/jobs-by-department/ssc', colorTheme: 'indigo' },
      { label: 'RRB Railways', href: '/jobs-by-department/railway', colorTheme: 'emerald' },
      { label: 'Banking (SBI/IBPS)', href: '/jobs-by-department/bank', colorTheme: 'blue' },
      { label: 'Police & Defence', href: '/jobs-by-department/defencepolice', colorTheme: 'rose' }
    ],
    popularSearchKeywords: ['TS Police', 'SSC CGL', 'RRB', 'UPSC', 'SBI PO', '10th Pass'],
    sidebarPromoTitle: 'Prepare Today',
    sidebarPromoSubtitle: 'For a Better Tomorrow',
    sidebarPromoCta: 'Explore Active Jobs'
  },
  headerNav: [
    { label: 'Home', href: '/', icon: 'Home' },
    { label: 'All Jobs', href: '/govt-jobs', icon: 'Briefcase' },
    { label: 'State Jobs', href: '/jobs-by-state', icon: 'Building' },
    { label: 'Central Jobs', href: '/jobs-by-department', icon: 'Building2' },
    { label: 'Walk-in Jobs', href: '/walk-in-jobs', icon: 'Briefcase' }
  ],
  leftSidebarLinks: [
    { label: 'Home', href: '/', icon: 'Home' },
    { label: 'All Jobs', href: '/govt-jobs', icon: 'Briefcase' },
    { label: 'State Wise Jobs', href: '/jobs-by-state', icon: 'MapPin' },
    { label: 'Central Government', href: '/jobs-by-department', icon: 'Building2' },
    { label: 'Walk-in Jobs', href: '/walk-in-jobs', icon: 'Briefcase' },
    { label: 'Railway Jobs', href: '/jobs-by-department/railway', icon: 'Train' },
    { label: 'Banking Jobs', href: '/jobs-by-department/bank', icon: 'Landmark' },
    { label: 'Police & Defence', href: '/jobs-by-department/defencepolice', icon: 'ShieldCheck' }
  ],
  rightQuickLinks: [
    { label: 'All Jobs', href: '/govt-jobs', icon: 'FileText', color: 'text-rose-600 bg-rose-50' },
    { label: 'State Jobs', href: '/jobs-by-state', icon: 'Building', color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Central Jobs', href: '/jobs-by-department', icon: 'Building2', color: 'text-purple-600 bg-purple-50' },
    { label: 'Railway Jobs', href: '/jobs-by-department/railway', icon: 'Train', color: 'text-blue-600 bg-blue-50' },
    { label: 'Banking Jobs', href: '/jobs-by-department/bank', icon: 'Landmark', color: 'text-amber-600 bg-amber-50' },
    { label: 'Police Jobs', href: '/jobs-by-department/defencepolice', icon: 'ShieldCheck', color: 'text-indigo-600 bg-indigo-50' },
    { label: 'Walk-in Jobs', href: '/walk-in-jobs', icon: 'CheckCircle', color: 'text-pink-600 bg-pink-50' },
    { label: '10th Pass Jobs', href: '/jobs-by-qualification/10th-pass', icon: 'Globe', color: 'text-sky-600 bg-sky-50' },
    { label: 'Graduate Jobs', href: '/jobs-by-qualification/graduate', icon: 'CheckCircle', color: 'text-emerald-600 bg-emerald-50' }
  ],
  footer: {
    disclaimerTitle: 'Independent Educational Portal — Non-Government Affiliation Disclaimer',
    disclaimerText:
      'is an independent educational career-information platform built to organize publicly released Central and State government recruitment notices, syllabus outlines, and exam dates. This portal is NOT affiliated with, authorized by, or an official agency of the Government of India, UPSC, SSC, RRB, IBPS, State PSCs, or any ministry. Always verify critical eligibility rules, fees, and deadlines directly on the official recruiting website before applying.',
    brandDescription:
      'Student-first Indian government job discovery and exam preparation guides. Clear eligibility tables, direct official notification PDFs, and state-wise career roadmaps across India.',
    copyrightText: 'Built for Indian aspirants. All Rights Reserved.',
    hubLinks: [
      { label: 'Latest Govt Jobs 2026', href: '/govt-jobs' },
      { label: 'State-Wise Recruitments', href: '/jobs-by-state' },
      { label: 'Central Department Jobs', href: '/jobs-by-department' },
      { label: 'Graduate Career Opportunities', href: '/jobs-by-qualification/graduate' },
      { label: 'Walk-in Interviews & Apprenticeships', href: '/walk-in-jobs' }
    ],
    categoryLinks: [
      { label: 'Railway Recruitment (RRB / RPF)', href: '/jobs-by-department/railway' },
      { label: 'Banking Jobs (SBI, IBPS, RBI)', href: '/jobs-by-department/bank' },
      { label: 'UPSC Civil Services & Defence', href: '/jobs-by-department/upsc' },
      { label: 'SSC CGL, CHSL, GD & MTS', href: '/jobs-by-department/ssc' },
      { label: '10th Pass Govt Jobs', href: '/jobs-by-qualification/10th-pass' },
      { label: '12th / Intermediate Jobs', href: '/jobs-by-qualification/12th102' }
    ],
    policyLinks: [
      { label: 'About the Portal', href: '/about' },
      { label: 'Editorial & Fact-Check Policy', href: '/editorial-policy' },
      { label: 'Legal Disclaimer & Non-Affiliation', href: '/disclaimer' },
      { label: 'Privacy & Cookie Policy', href: '/privacy-policy' },
      { label: 'Terms & Conditions', href: '/terms-and-conditions' },
      { label: 'Contact & Corrections Desk', href: '/contact' },
      { label: 'XML Sitemap', href: '/sitemap.xml' }
    ]
  },
  seo: {
    siteUrl: 'https://bharatrojgar-portal.in',
    titleTemplate: '%s | Sarkari Job Hub',
    defaultTitle: 'Sarkari Job Hub – Verified Govt Jobs, Exam Dates & Career Guides 2026',
    defaultDescription:
      'Discover verified Central and State Government job notifications across SSC, UPSC, Railways, Banking, Police, and State PSCs with clear eligibility, salary, syllabus, and official apply links.',
    defaultKeywords: [
      'sarkari jobs 2026',
      'latest government jobs india',
      'central govt recruitment',
      'state psc notifications',
      '10th pass govt jobs',
      'graduate sarkari naukri',
      'railway rrb jobs',
      'ssc cgl chsl notification',
      'bank po clerk recruitment',
      'walk in govt jobs'
    ],
    googleSiteVerification: '',
    adsenseClientId: '',
    adsTxtContent: '# Configure your publisher ads.txt entries from Admin Panel -> Branding & SEO',
    robotsAllowAll: true,
    robotsDisallowPaths: ['/api/', '/_next/', '/search', '/login', '/admin']
  }
};

const nowIso = '2026-12-01T00:00:00.000Z';

const basePages: Array<Omit<CmsPageContent, 'publishedSnapshot'>> = [
  {
    id: 'page-home',
    slug: 'home',
    title: 'Home Page Editorial & SEO',
    pageType: 'home',
    eyebrow: '2026 Career & Sarkari Naukri Roadmap',
    mainHeading: 'Your Complete Human-Verified Guide to Cracking Central & State Government Jobs in 2026',
    subtitle: 'Central & State recruitment drives, exam dates, and official PDF portals.',
    quickAnswerTitle: 'Quick Summary for Aspirants (At a Glance)',
    quickAnswer:
      'Sarkari Job Hub tracks verified recruitment drives across Central Ministries, Railways, Banking, SSC, UPSC, Defence, and State PSCs. Every listing links straight to the official recruitment authority and notification PDF so you can verify eligibility, age cutoffs, exam dates, and application fees in seconds.',
    lastReviewed: 'Updated December 2026',
    keywords: [
      'Latest Govt Jobs 2026',
      'Sarkari Naukri Updates',
      'Central & State PSC Notifications',
      'SSC CGL & CHSL 2026',
      'RRB Railway Recruitment',
      'Bank PO & Clerk Alerts'
    ],
    sections: [
      {
        heading: 'Why Students Struggle with Official Notifications — And How We Fix It',
        paragraphs: [
          'Important details like category-wise vacancies, age relaxation rules, physical standards, and fee exemptions are often buried inside dense official PDFs.',
          'Our editors read each original employment gazette and organize every active notification into clear tables: exact post names, pay scale level, minimum qualification, application start and closing dates, and unshortened links to the official registration portal.'
        ],
        tip: 'Bookmark the official commission website after checking our summary, and always download a PDF copy of your submitted application form and fee receipt.'
      },
      {
        heading: 'How to Choose the Right Government Exam Track for Your Qualification',
        paragraphs: [
          'Grouping your applications around two or three aligned exam families dramatically improves your selection odds because the core preparation compounds over time.'
        ],
        bullets: [
          '10th & 12th Pass Track: SSC CHSL, SSC MTS, Constable, India Post GDS, Agniveer, and Railway Apprentice drives.',
          'ITI & Diploma Track: RRB ALP & Technician, DRDO CEPTAM, IOCL Apprentices, and PSU Junior Engineer openings.',
          'Graduate & Post-Graduate Track: UPSC Civil Services, SSC CGL, IBPS/SBI Banking, RBI Grade B, and State PSC Services.',
          'Technical & Healthcare Track: ISRO Scientist/Engineer, PSU GATE recruitments, AIIMS Nursing Officer, and Medical Officers.'
        ]
      }
    ],
    checklistTitle: '5-Minute Pre-Apply Verification Checklist for Every Student',
    checklist: [
      'Confirm the cutoff date for minimum and maximum age limits in the official PDF.',
      'Verify that your final result was declared on or before the closing date if final-year students are restricted.',
      'Keep OBC-NCL / EWS / SC / ST certificates valid for the exact financial year stated by the board.',
      'Pay application fees only through the official .gov.in or .nic.in recruitment payment gateway.'
    ],
    faqs: [
      {
        question: 'Is Sarkari Job Hub an official government website?',
        answer:
          'No. Sarkari Job Hub is an independent educational and career guidance portal that summarizes publicly released notifications and links directly to official government portals.'
      },
      {
        question: 'Do I have to pay any fee to browse notifications or download guides here?',
        answer:
          'Never. Every job summary, eligibility breakdown, exam guide, and official PDF link on our portal is 100% free.'
      }
    ],
    seo: {
      metaTitle: 'Sarkari Job Hub – Latest Government Jobs 2026 | Exam Guides & Official Links',
      metaDescription:
        'Search verified Central and State Government job notifications across SSC, UPSC, Railways, Banking, Police, and State PSCs with clear eligibility, salary tables, syllabus tips, and direct official links.',
      keywords: ['latest government jobs 2026', 'sarkari naukri', 'state psc', 'ssc cgl', 'rrb railway'],
      canonicalUrl: '/'
    },
    isActive: true,
    approvalStatus: 'approved',
    submittedBy: 'system',
    submittedAt: nowIso,
    approvedBy: 'admin@bharatrojgar.in',
    approvedAt: nowIso,
    updatedAt: nowIso
  },
  {
    id: 'page-about',
    slug: 'about',
    title: 'About Us',
    pageType: 'policy',
    eyebrow: 'About Our Portal',
    mainHeading: 'Making Government Career Information Honest, Readable & Student-First',
    subtitle:
      'An independent educational career guide built to help Indian students decode lengthy recruitment PDFs while avoiding misleading clickbait.',
    lastReviewed: 'December 2026',
    highlightCards: [
      {
        title: 'Source-Checked Notices',
        description:
          'Every vacancy tally, deadline, qualification rule, and exam fee is cross-checked against official commission notifications before publishing.',
        icon: 'ShieldCheck',
        theme: 'blue'
      },
      {
        title: 'Zero Clickbait Policy',
        description:
          'We do not publish rumored vacancies or unverified WhatsApp forwards without an authentic gazette or official portal reference.',
        icon: 'Target',
        theme: 'emerald'
      },
      {
        title: 'Pan-India Coverage',
        description:
          'Structured directories covering Central UPSC/SSC/RRB drives alongside State PSC and Police recruitments across all 28 States & 8 UTs.',
        icon: 'Users',
        theme: 'amber'
      }
    ],
    sections: [
      {
        heading: 'Our Editorial Commitment',
        paragraphs: [
          'Every live job guide goes through our verification workflow: checking official domain authenticity (.gov.in, .nic.in, or official PSU portals), verifying category-wise vacancy counts, and clearly separating official apply links from editorial summaries.'
        ]
      }
    ],
    faqs: [
      {
        question: 'Who runs this portal?',
        answer:
          'This portal is operated by an independent team of career researchers, editors, and developers dedicated to organizing public sector recruitment information clearly for students across India.'
      },
      {
        question: 'Is this portal affiliated with any Indian government body?',
        answer:
          'No. We are a strictly independent educational platform with zero official affiliation to the Government of India, State Governments, UPSC, SSC, RRB, IBPS, or any State PSC.'
      }
    ],
    seo: {
      metaTitle: 'About Us – Mission, Verification Process & Student-First Values',
      metaDescription:
        'Learn how we help Indian students discover verified Central and State government job notifications, understand complex gazettes, and prepare effectively.',
      keywords: ['about sarkari job hub', 'editorial standards', 'verified govt jobs'],
      canonicalUrl: '/about'
    },
    isActive: true,
    approvalStatus: 'approved',
    submittedBy: 'system',
    submittedAt: nowIso,
    approvedBy: 'admin@bharatrojgar.in',
    approvedAt: nowIso,
    updatedAt: nowIso
  },
  {
    id: 'page-editorial-policy',
    slug: 'editorial-policy',
    title: 'Editorial & Fact-Checking Policy',
    pageType: 'policy',
    eyebrow: 'Editorial Standards & E-E-A-T',
    mainHeading: 'Editorial, Fact-Checking & Corrections Policy',
    subtitle: 'Last reviewed: December 2026 • How we ensure every career guide is human-verified and rumor-free.',
    lastReviewed: 'December 2026',
    sections: [
      {
        heading: '1. Primary Source Rule (No Rumors or Viral Clickbait)',
        paragraphs: [
          'We do not publish speculative vacancy claims from unverified forwarding chains. Every live recruitment entry is grounded in primary documents issued by official portals.'
        ],
        bullets: [
          'Official Central Recruitment Portals (upsc.gov.in, ssc.gov.in, rrbapply.gov.in, ibps.in, sbi.co.in).',
          'Official State Public Service Commissions & Police Boards (TSPSC, APPSC, UPPSC, MPSC, BPSC, KPSC, TNPSC, etc.).',
          'Official Employment News / Rozgar Samachar notices and authorized PSU career portals.'
        ]
      },
      {
        heading: '2. Four-Step Human Verification Workflow',
        paragraphs: [
          'Before any recruitment guide goes live, editors verify the official PDF URL, cross-check category vacancies & age relaxation rules, confirm application fee & deadlines, and run a final admin approval check.'
        ]
      }
    ],
    faqs: [],
    seo: {
      metaTitle: 'Editorial & Fact-Checking Policy',
      metaDescription:
        'See how we verify official government notifications, avoid fake job rumors, format eligibility tables, and process student corrections.',
      keywords: ['editorial policy', 'fact checking govt jobs', 'verification workflow'],
      canonicalUrl: '/editorial-policy'
    },
    isActive: true,
    approvalStatus: 'approved',
    submittedBy: 'system',
    submittedAt: nowIso,
    approvedBy: 'admin@bharatrojgar.in',
    approvedAt: nowIso,
    updatedAt: nowIso
  },
  {
    id: 'page-disclaimer',
    slug: 'disclaimer',
    title: 'Legal Disclaimer',
    pageType: 'policy',
    eyebrow: 'Statutory Information Notice',
    mainHeading: 'Legal Disclaimer & Non-Affiliation Declaration',
    subtitle: 'Published in good faith for educational transparency and publisher compliance.',
    lastReviewed: 'December 2026',
    sections: [
      {
        heading: '1. Strict Non-Government Affiliation Declaration',
        paragraphs: [
          'This website is an independently owned and operated career information platform. We are NOT affiliated, associated, authorized, endorsed by, or officially connected in any manner with the Government of India, any State Government, UPSC, SSC, RRB, IBPS, NTA, or any State Public Service Commission or Ministry.'
        ]
      },
      {
        heading: '2. Purpose of Published Information',
        paragraphs: [
          'All recruitment summaries, eligibility charts, exam preparation guides, salary tables, and timelines are compiled strictly for general educational and informational convenience. Always verify final rules on the official recruiting website before applying.'
        ]
      }
    ],
    faqs: [],
    seo: {
      metaTitle: 'Legal Disclaimer & Non-Affiliation Declaration',
      metaDescription:
        'Read the independent non-government affiliation disclosure, accuracy policy, and safe-application guidelines.',
      keywords: ['disclaimer', 'non affiliation notice', 'official govt job guidelines'],
      canonicalUrl: '/disclaimer'
    },
    isActive: true,
    approvalStatus: 'approved',
    submittedBy: 'system',
    submittedAt: nowIso,
    approvedBy: 'admin@bharatrojgar.in',
    approvedAt: nowIso,
    updatedAt: nowIso
  },
  {
    id: 'page-privacy-policy',
    slug: 'privacy-policy',
    title: 'Privacy Policy',
    pageType: 'policy',
    eyebrow: 'Privacy & Compliance',
    mainHeading: 'Privacy Policy & Cookie Disclosure',
    subtitle: 'Aligned with India’s Digital Personal Data Protection (DPDP) Act, 2023 and Publisher Advertising Standards.',
    lastReviewed: 'December 2026',
    sections: [
      {
        heading: '1. Our Privacy-First Approach',
        paragraphs: [
          'You can browse every job listing, state directory, syllabus overview, and official link freely without creating a user account or submitting sensitive identity numbers such as Aadhaar, PAN, passport numbers, or bank details.',
          'We never ask candidates to upload mark sheets, caste certificates, or application fees to our platform.'
        ]
      },
      {
        heading: '2. Information We May Collect Voluntarily',
        paragraphs: [
          'Contact & Correction Submissions: Name, email, topic, and message purely to respond to inquiries.',
          'Optional Job Alert Subscriptions: Email address and preferred states/qualifications solely to send recruitment updates.'
        ]
      }
    ],
    faqs: [],
    seo: {
      metaTitle: 'Privacy Policy & Cookie Disclosures',
      metaDescription:
        'Read our privacy practices, Google AdSense cookie disclosures, analytics transparency, and data rights under India DPDP Act, 2023.',
      keywords: ['privacy policy', 'cookie policy', 'dpdp compliance'],
      canonicalUrl: '/privacy-policy'
    },
    isActive: true,
    approvalStatus: 'approved',
    submittedBy: 'system',
    submittedAt: nowIso,
    approvedBy: 'admin@bharatrojgar.in',
    approvedAt: nowIso,
    updatedAt: nowIso
  },
  {
    id: 'page-terms',
    slug: 'terms-and-conditions',
    title: 'Terms & Conditions',
    pageType: 'policy',
    eyebrow: 'User Agreement',
    mainHeading: 'Terms & Conditions of Use',
    subtitle: 'Applies to all visitors browsing recruitment guides and career resources.',
    lastReviewed: 'December 2026',
    sections: [
      {
        heading: '1. Acceptance of Terms',
        paragraphs: [
          'By accessing or reading content on this portal, you agree to follow these Terms & Conditions along with our Privacy Policy and Legal Disclaimer.'
        ]
      },
      {
        heading: '2. Nature of Service',
        paragraphs: [
          'This portal operates strictly as an educational career information platform. We do not conduct recruitment examinations, collect official application forms, issue admit cards, or make hiring decisions.'
        ]
      }
    ],
    faqs: [],
    seo: {
      metaTitle: 'Terms & Conditions of Use',
      metaDescription:
        'Read the Terms and Conditions governing informational usage, intellectual property, acceptable behavior, and liability limits.',
      keywords: ['terms and conditions', 'user agreement'],
      canonicalUrl: '/terms-and-conditions'
    },
    isActive: true,
    approvalStatus: 'approved',
    submittedBy: 'system',
    submittedAt: nowIso,
    approvedBy: 'admin@bharatrojgar.in',
    approvedAt: nowIso,
    updatedAt: nowIso
  },
  {
    id: 'page-contact',
    slug: 'contact',
    title: 'Contact & Corrections Desk',
    pageType: 'policy',
    eyebrow: 'Candidate Support & Corrections',
    mainHeading: 'Contact & Corrections Desk',
    subtitle: 'Report an expired link, request a notification review, or send feedback to our editorial desk.',
    lastReviewed: 'December 2026',
    sections: [
      {
        heading: 'How Our Corrections Desk Works',
        paragraphs: [
          'We review every student correction message within 24 to 48 business hours. Please include the official notification URL or corrigendum reference when reporting date or vacancy updates.'
        ]
      }
    ],
    faqs: [
      {
        question: 'Can I submit an official recruitment notice for listing?',
        answer: 'Yes! Share the official .gov.in or PSU notification PDF URL via the contact form and our team will verify and publish it after review.'
      }
    ],
    seo: {
      metaTitle: 'Contact & Corrections Desk – Report Updates or Feedback',
      metaDescription:
        'Reach out to our editorial desk to report notification corrections, broken official links, or career guide questions.',
      keywords: ['contact govt jobs portal', 'report job correction'],
      canonicalUrl: '/contact'
    },
    isActive: true,
    approvalStatus: 'approved',
    submittedBy: 'system',
    submittedAt: nowIso,
    approvedBy: 'admin@bharatrojgar.in',
    approvedAt: nowIso,
    updatedAt: nowIso
  },
  {
    id: 'page-govt-jobs',
    slug: 'govt-jobs',
    title: 'Latest Government Jobs Hub',
    pageType: 'hub',
    eyebrow: 'Active Sarkari Recruitment Guide',
    mainHeading: 'How to Filter, Prioritize, and Apply for Active Government Jobs in 2026',
    subtitle: 'Browse all verified Central & State notifications with instant filters.',
    quickAnswerTitle: 'Direct Answer: Active Openings Snapshot',
    quickAnswer:
      'This hub lists all admin-verified Central and State government recruitment notifications accepting applications or scheduled for upcoming exams. Filter by qualification, department, or keyword, check your age eligibility against the cutoff date, and apply directly on the official portal.',
    lastReviewed: 'Updated December 2026',
    sections: [
      {
        heading: 'Prioritizing Deadlines Without Missing Corrigenda',
        paragraphs: [
          'Sort active drives by Closing Soon first so upcoming deadlines never slip past, and always check official portals for date extensions.'
        ]
      }
    ],
    faqs: [],
    seo: {
      metaTitle: 'Latest Government Jobs 2026 – All Verified Central & State Notifications',
      metaDescription:
        'Search and filter active government job recruitments across India by department, qualification, state, and application deadline.',
      keywords: ['latest govt jobs 2026', 'all sarkari jobs', 'apply online govt jobs'],
      canonicalUrl: '/govt-jobs'
    },
    isActive: true,
    approvalStatus: 'approved',
    submittedBy: 'system',
    submittedAt: nowIso,
    approvedBy: 'admin@bharatrojgar.in',
    approvedAt: nowIso,
    updatedAt: nowIso
  }
];

export const SEED_CMS_PAGES: CmsPageContent[] = basePages.map((p) => ({
  ...p,
  publishedSnapshot: { ...p }
}));
