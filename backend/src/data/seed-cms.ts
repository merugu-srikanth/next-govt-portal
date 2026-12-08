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
    eyebrow: 'About Govt Career Alerts',
    mainHeading: 'Free, Verified Government Job Alerts for Every Indian Job Seeker',
    subtitle:
      'Govt Career Alerts brings Central and State government recruitments, admit cards, answer keys and results to one clear, easy-to-read place, with the official link on every page. Free for everyone, open 24/7.',
    quickAnswerTitle: 'Who we are, in short',
    quickAnswer:
      'Govt Career Alerts is an independent information website, not a government body. We read official recruitment notices, explain them in simple English, and send you to the official website to apply. We never charge candidates and we never conduct recruitment.',
    lastReviewed: 'December 2026',
    highlightCards: [
      {
        title: 'Updated 24/7, Every Day',
        description:
          'Official recruitment websites are checked many times a day, every day of the week, including Sundays and holidays, so new notices reach you quickly.',
        icon: 'Clock',
        theme: 'blue'
      },
      {
        title: 'Only From Official Sources',
        description:
          'Every job comes from an official notification, department website or Employment News. Each page links straight to the original PDF and apply page.',
        icon: 'ShieldCheck',
        theme: 'emerald'
      },
      {
        title: 'Always Free',
        description:
          'No registration fee, no paid "guaranteed job" offers. Job alerts, eligibility checks and exam updates are free for every candidate.',
        icon: 'Target',
        theme: 'amber'
      }
    ],
    sections: [
      {
        heading: 'What We Do',
        paragraphs: [
          'Government recruitment notices are often long PDFs, sometimes only in Hindi or a regional language. We read the official notice and turn it into a clear page: how many posts, who can apply, age limit, fee, salary, important dates, selection process and how to apply.',
          'Every page keeps the official notification and the official apply link, so you can always check the original before you apply.'
        ]
      },
      {
        heading: 'Our Services for Job Seekers',
        paragraphs: ['Everything on the website is free to use:'],
        bullets: [
          'Latest government jobs: Central Government, State Government, PSU, Banking, Railways, Defence, Police, SSC, UPSC, State PSC, universities and research institutes.',
          'Admit cards, answer keys, results, exam dates and syllabus updates, each with the official download link.',
          'Jobs by state, by department, by post and by qualification (10th, 12th, ITI, Diploma, Graduate, Post-Graduate and more).',
          'Walk-in interview listings with venue, date and time.',
          'A quick age and eligibility check on every job page.',
          'Last-date countdown and an "applications open" status, so you never miss a deadline.',
          'Free email job alerts for the states and qualifications you choose.'
        ]
      },
      {
        heading: 'Open 24/7: How We Stay Up to Date',
        paragraphs: [
          'The website is available 24 hours a day, 7 days a week. Hundreds of official recruitment websites are checked automatically many times a day, every day. When a new notice appears, our team reviews it against the official notification before it is published.',
          'When a department extends a last date, issues a corrigendum, or releases an admit card or result, the job page is updated so you always see the latest information in one place.'
        ]
      },
      {
        heading: 'How We Check Every Notice',
        paragraphs: ['Before a job goes live we confirm:'],
        bullets: [
          'The notice comes from an official website (.gov.in, .nic.in or the official site of the organisation).',
          'Number of posts, age limit, qualification, fee and last date match the official notification.',
          'The apply link and notification PDF open the official pages, not third-party sites.',
          'Notices in Hindi or regional languages are explained in clear English, with the original kept for reference.'
        ],
        tip: 'Always read the official notification before applying. If you find a mistake on our website, tell us and we will correct it quickly.'
      },
      {
        heading: 'Transparency',
        paragraphs: [
          'Govt Career Alerts is not a government website and is not linked to any government department, commission or recruitment board. We are an independent information platform.'
        ],
        bullets: [
          'We do not charge any fee from candidates.',
          'We do not conduct any recruitment or exam, and we never promise a job.',
          'All application links go to official government websites.',
          'We never ask for your bank details, OTP or Aadhaar number.'
        ]
      },
      {
        heading: 'Why Candidates Trust Us',
        paragraphs: [],
        bullets: [
          'Official source link on every job, admit card and result.',
          'Clear, simple English: no clickbait, no fake vacancies, no rumours.',
          'Updated every day, 24/7, including weekends and holidays.',
          'Mistakes are corrected quickly when readers or departments point them out.',
          'Completely free, with no hidden charges.'
        ]
      },
      {
        heading: 'Contact Us',
        paragraphs: [
          'Have a question, found an error, or want us to cover a recruitment? Write to info@govtcareeralerts.com or use our Contact page. We read every message and usually reply within one working day.'
        ]
      }
    ],
    faqs: [
      {
        question: 'Is Govt Career Alerts a government website?',
        answer:
          'No. We are an independent information website. We are not connected to the Government of India, any State Government, UPSC, SSC, RRB, IBPS or any State PSC. Always apply through the official website linked on each page.'
      },
      {
        question: 'Do you charge any fee for job alerts?',
        answer: 'No. All job alerts, exam updates and tools on the website are free. Only the recruiting organisation can collect an application fee, and only on its official website.'
      },
      {
        question: 'How often is the website updated?',
        answer:
          'Every day. Official recruitment websites are checked many times a day, 7 days a week, and pages are updated when dates are extended or admit cards and results are released.'
      },
      {
        question: 'How can I report a mistake?',
        answer: 'Email info@govtcareeralerts.com or use the Contact page with the job link. We check it against the official notice and correct it quickly.'
      }
    ],
    seo: {
      metaTitle: 'About Us – Free, Verified Government Job Alerts 24/7',
      metaDescription:
        'Govt Career Alerts gives free, verified Central and State government job alerts, admit cards, answer keys and results 24/7, always with the official link.',
      keywords: ['about govt career alerts', 'free government job alerts', 'verified govt jobs', 'sarkari naukri updates'],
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
