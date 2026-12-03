import { JobNotification } from '../types/job.types';

export const SEED_JOBS: JobNotification[] = [
  {
    id: 'job-ts-police-2026',
    slug: 'ts-police-constable-recruitment-2026',
    title: 'TS Police Constable Recruitment 2026',
    organization: 'Telangana State Level Police Recruitment Board (TSLPRB)',
    orgAbbreviation: 'TSLPRB',
    orgType: 'State Govt',
    logoText: 'TS POLICE',
    logoBg: 'bg-blue-900',
    cadreTag: 'Constable',
    isNew: true,
    totalVacancies: 7183,
    postNames: ['Police Constable (Civil)', 'Police Constable (AR)', 'Police Constable (TSSP)'],
    qualifications: ['12th/10+2'],
    department: 'Defence/Police',
    state: ['Telangana'],
    status: 'Open',
    notificationDate: '2025-07-23',
    applyStartDate: '23 Jul 2025',
    lastDateToApply: '21 Aug 2025',
    examDate: '2025-10-15',
    ageLimit: '18–25 years (as on 01-07-2025)',
    minAge: 18,
    maxAge: 25,
    applicationFee: 'OC/BC: ₹800 / SC/ST: ₹400',
    salary: '₹24,280 – ₹72,850 per month',
    salaryNum: 24280,
    selectionProcess: [
      'Preliminary Written Test (PWT) - 200 Marks',
      'Physical Measurement Test (PMT) & Physical Efficiency Test (PET - 1600m run for Men, 800m for Women)',
      'Final Written Examination (FWE) - 200 Marks',
      'Certificate Verification'
    ],
    overview:
      'Telangana State Level Police Recruitment Board (TSLPRB) has issued notification for the direct recruitment of 7,183 Stipendiary Trainee Cadet (SCT) Police Constables (Civil, AR, SARCPL, TSSP) and Constable positions in Police, Fire Services, and Disaster Response. Intermediate (10+2) passed domicile candidates are eligible to apply.',
    importantDates: [
      { event: 'Notification Released', date: '2025-07-20', isPassed: true },
      { event: 'Online Application Starts', date: '2025-07-23', isPassed: true },
      { event: 'Last Date to Apply Online', date: '2025-08-21', isPassed: false },
      { event: 'Preliminary Written Exam', date: '2025-10-15', isPassed: false }
    ],
    vacancyDetails: [
      { post: 'Constable Civil (Men & Women)', vacancies: 4965, qualification: 'Intermediate (10+2) from State Board', payScale: '₹24,280 - ₹72,850' },
      { post: 'Constable AR (Men & Women)', vacancies: 1820, qualification: 'Intermediate (10+2) from State Board', payScale: '₹24,280 - ₹72,850' },
      { post: 'Constable TSSP (Men)', vacancies: 398, qualification: 'Intermediate (10+2) from State Board', payScale: '₹24,280 - ₹72,850' }
    ],
    eligibilityCriteria: {
      education: 'Must have passed Intermediate or its equivalent examination recognized by the State Board.',
      nationality: 'Citizen of India and local candidate of Telangana.',
      physicalStandards: 'Men: Height min 167.6 cm (160 cm for ST). Women: Height min 152.5 cm (150 cm for ST).'
    },
    ageRelaxation: [
      { category: 'BC / SC / ST', relaxation: '5 Years' },
      { category: 'Telangana State Govt Employees', relaxation: 'Up to 5 Years based on service' }
    ],
    feeDetails: [
      { category: 'OC and BC Candidates', fee: '₹800/-' },
      { category: 'SC and ST Candidates of Telangana', fee: '₹400/-' }
    ],
    howToApply: [
      'Visit tslprb.in official portal.',
      'Register mobile number and OTP verification.',
      'Fill in community, local status, and qualification particulars.',
      'Submit exam fee and download application PDF.'
    ],
    officialNotificationPdf: 'https://www.tslprb.in/downloads/constable_2026.pdf',
    officialApplyUrl: 'https://www.tslprb.in/',
    faqs: [
      {
        question: 'Are other state candidates eligible for TS Police Constable?',
        answer: 'Candidates from other states can apply under the 5% non-local unreserved quota.'
      }
    ],
    isFeatured: true,
    lastUpdated: '2025-07-23',
    sourceAuthorityName: 'Telangana State Level Police Recruitment Board, Hyderabad'
  },
  {
    id: 'job-tspsc-group2',
    slug: 'tspsc-group-2-services-recruitment-2024',
    title: 'TSPSC Group 2 Services Recruitment 2024',
    organization: 'Telangana State Public Service Commission (TSPSC)',
    orgAbbreviation: 'TSPSC',
    orgType: 'State Govt',
    logoText: 'TSPSC',
    logoBg: 'bg-teal-800',
    cadreTag: 'Group 2',
    isOngoing: true,
    totalVacancies: 783,
    postNames: ['Municipal Commissioner Gr-III', 'Sub-Registrar Gr-II', 'Assistant Commercial Tax Officer (ACTO)', 'Extension Officer'],
    qualifications: ['Graduate'],
    department: 'State PSC',
    state: ['Telangana'],
    status: 'Open',
    notificationDate: '2024-12-18',
    applyStartDate: '18 Dec 2024',
    lastDateToApply: '16 Jan 2025',
    examDate: '2025-03-20',
    ageLimit: '18–44 years (as on 01-07-2024)',
    minAge: 18,
    maxAge: 44,
    applicationFee: 'Application Processing Fee: ₹200 + Exam Fee: ₹120',
    salary: '₹38,890 – ₹1,12,510 per month (RPS 2020)',
    salaryNum: 38890,
    selectionProcess: [
      'Written Examination (Objective Type - Paper I, II, III, IV total 600 Marks)',
      'Document Verification',
      'Merit Ranking & Post Allotment'
    ],
    overview:
      'Telangana State Public Service Commission (TSPSC) conducts recruitment for 783 prestigious executive and non-executive Group-II services across municipal administration, commercial taxes, registration, and social welfare departments in the Government of Telangana.',
    importantDates: [
      { event: 'Detailed Notification Available', date: '2024-12-18', isPassed: true },
      { event: 'Online Application Window', date: '2024-12-18 to 2025-01-16', isPassed: false },
      { event: 'Written Examination Schedule', date: '2025-03-20 to 2025-03-21', isPassed: false }
    ],
    vacancyDetails: [
      { post: 'Assistant Commercial Tax Officer', vacancies: 59, qualification: 'Graduation in any discipline', payScale: '₹42,300 - ₹1,15,270' },
      { post: 'Sub-Registrar Grade II', vacancies: 14, qualification: 'Graduation in any discipline', payScale: '₹42,300 - ₹1,15,270' },
      { post: 'Extension Officer (PR & RD)', vacancies: 126, qualification: 'Graduation in any discipline', payScale: '₹38,890 - ₹1,12,510' },
      { post: 'Municipal Commissioner Gr III', vacancies: 11, qualification: 'Graduation in any discipline', payScale: '₹42,300 - ₹1,15,270' },
      { post: 'Other Executive & Non-Executive Cadres', vacancies: 573, qualification: 'Graduation in any discipline', payScale: '₹38,890 - ₹1,12,510' }
    ],
    eligibilityCriteria: {
      education: 'Must possess a Bachelor Degree from any recognized University in India.',
      nationality: 'Citizen of India.'
    },
    ageRelaxation: [
      { category: 'Telangana State Govt Employees', relaxation: 'Up to 5 Years' },
      { category: 'SC / ST / BC / EWS', relaxation: '5 Years' },
      { category: 'Physically Handicapped', relaxation: '10 Years' }
    ],
    feeDetails: [
      { category: 'All Applicants', fee: '₹200/- (Application Processing Fee)' },
      { category: 'Unemployed Applicants of Telangana', fee: 'Exempted from ₹120 Examination Fee' }
    ],
    howToApply: [
      'Visit tspsc.gov.in and complete One Time Registration (OTR).',
      'Click on Application for Group-II Services (Notification No. 28/2022/2024).',
      'Select zone preferences and post choices.',
      'Pay fee online and print acknowledgment.'
    ],
    officialNotificationPdf: 'https://websitenew.tspsc.gov.in/preview/PRESSNOTICES/Group2-2024.pdf',
    officialApplyUrl: 'https://websitenew.tspsc.gov.in/',
    faqs: [
      {
        question: 'Is there an interview in TSPSC Group 2?',
        answer: 'No, interviews have been dispensed with. Selection is purely based on the 600-mark written examination.'
      }
    ],
    isFeatured: true,
    lastUpdated: '2024-12-18',
    sourceAuthorityName: 'Telangana State Public Service Commission, Nampally, Hyderabad'
  },
  {
    id: 'job-appsc-group2',
    slug: 'appsc-group-2-services-recruitment-2024',
    title: 'APPSC Group 2 Services Recruitment 2024',
    organization: 'Andhra Pradesh Public Service Commission (APPSC)',
    orgAbbreviation: 'APPSC',
    orgType: 'State Govt',
    logoText: 'APPSC',
    logoBg: 'bg-emerald-800',
    cadreTag: 'Group 2',
    totalVacancies: 897,
    postNames: ['Assistant Section Officer (GAD)', 'Deputy Tahsildar', 'Sub-Registrar Gr-II', 'Assistant Labour Officer'],
    qualifications: ['Graduate'],
    department: 'State PSC',
    state: ['Andhra Pradesh'],
    status: 'Open',
    notificationDate: '2024-12-09',
    applyStartDate: '11 Dec 2024',
    lastDateToApply: '31 Dec 2024',
    examDate: '2025-02-25',
    ageLimit: '18–42 years (as on 01-07-2024)',
    minAge: 18,
    maxAge: 42,
    applicationFee: 'General: ₹370 / SC/ST/BC/PwD: ₹120',
    salary: '₹37,970 – ₹91,450 per month',
    salaryNum: 37970,
    selectionProcess: [
      'Screening Test (Preliminary Exam - 150 Marks)',
      'Mains Written Examination (Paper-I & Paper-II - 300 Marks)',
      'Computer Proficiency Test (CPT - Qualifying)',
      'Document Verification'
    ],
    overview:
      'Andhra Pradesh Public Service Commission (APPSC) has notified 897 executive and non-executive Group-II vacancies including Deputy Tahsildars, Sub-Registrars, and Assistant Section Officers in Andhra Pradesh Secretariat and Revenue Departments.',
    importantDates: [
      { event: 'Notification Date', date: '2024-12-09', isPassed: true },
      { event: 'Application Commencement', date: '2024-12-11', isPassed: true },
      { event: 'Last Date to Apply', date: '2024-12-31', isPassed: false },
      { event: 'Screening Test (Prelims)', date: '2025-02-25', isPassed: false }
    ],
    vacancyDetails: [
      { post: 'Deputy Tahsildar in A.P. Revenue Sub-Service', vacancies: 114, qualification: 'Degree of recognized University', payScale: '₹37,970 - ₹91,450' },
      { post: 'Assistant Section Officer (Secretariat GAD)', vacancies: 218, qualification: 'Degree of recognized University', payScale: '₹37,970 - ₹91,450' },
      { post: 'Sub-Registrar Grade-II (Registration Dept)', vacancies: 16, qualification: 'Degree of recognized University', payScale: '₹37,970 - ₹91,450' },
      { post: 'Junior Assistant & Auditor Posts', vacancies: 549, qualification: 'Degree of recognized University', payScale: '₹25,220 - ₹80,910' }
    ],
    eligibilityCriteria: {
      education: 'Bachelor Degree in any discipline from an Indian University incorporated under Central or State Act.',
      nationality: 'Citizen of India.'
    },
    ageRelaxation: [
      { category: 'SC / ST / BCs and EWS', relaxation: '5 Years' },
      { category: 'Physically Handicapped', relaxation: '10 Years' }
    ],
    feeDetails: [
      { category: 'General Candidates', fee: '₹370/- (Application ₹250 + Exam ₹120)' },
      { category: 'SC / ST / BC / PwD / Ex-Servicemen', fee: '₹120/- (Exempted from Exam fee)' }
    ],
    howToApply: [
      'Register OTPR (One Time Profile Registration) on psc.ap.gov.in.',
      'Submit Group-II application with educational records.',
      'Pay application fee via AP Online payment gateway.'
    ],
    officialNotificationPdf: 'https://psc.ap.gov.in/downloads/Group2_Notification_2024.pdf',
    officialApplyUrl: 'https://psc.ap.gov.in/',
    faqs: [
      {
        question: 'Is Computer Proficiency Test (CPT) mandatory for APPSC Group 2?',
        answer: 'Yes, passing the CPT conducted by APPSC is mandatory before final selection.'
      }
    ],
    isFeatured: true,
    lastUpdated: '2024-12-09',
    sourceAuthorityName: 'Andhra Pradesh Public Service Commission, Vijayawada'
  },
  {
    id: 'job-ssc-cgl-2025',
    slug: 'ssc-cgl-2025-recruitment',
    title: 'SSC CGL 2025',
    organization: 'Staff Selection Commission',
    orgAbbreviation: 'SSC',
    orgType: 'Central Govt',
    logoText: 'SSC',
    logoBg: 'bg-indigo-700',
    cadreTag: 'CGL',
    totalVacancies: 14582,
    postNames: ['Assistant Section Officer', 'Inspector CGST', 'Income Tax Inspector', 'Auditor'],
    qualifications: ['Graduate'],
    department: 'SSC',
    state: ['All India'],
    status: 'Open',
    notificationDate: '2025-06-09',
    applyStartDate: '09 Jun 2025',
    lastDateToApply: '04 Jul 2025',
    examDate: '2025-09-12',
    ageLimit: '18–30 / 32 years (as on 01-08-2025)',
    minAge: 18,
    maxAge: 32,
    applicationFee: 'Gen/OBC Male: ₹100 / Women/SC/ST/PwD: Nil',
    salary: '₹25,500 – ₹1,51,100 (Level 4 to Level 8)',
    salaryNum: 81100,
    selectionProcess: [
      'Tier-I Computer Based Examination',
      'Tier-II Computer Based Examination',
      'Computer Knowledge & DEST Typing Test',
      'Document Verification'
    ],
    overview:
      'Staff Selection Commission conducts the Combined Graduate Level Examination, 2025 for 14,582 Group B and Group C posts in central ministries, departments, and constitutional bodies.',
    importantDates: [
      { event: 'Notification Release', date: '2025-06-09', isPassed: true },
      { event: 'Online Application Window', date: '2025-06-09 to 2025-07-04', isPassed: false },
      { event: 'Tier-I Exam Dates', date: '2025-09-12 to 2025-09-26', isPassed: false }
    ],
    vacancyDetails: [
      { post: 'Assistant Section Officer (CSS/MEA/MoD)', vacancies: 2450, qualification: 'Bachelor Degree', payScale: 'Level 7 (₹44,900 - ₹1,42,400)' },
      { post: 'Inspector of Central Excise / Income Tax', vacancies: 4200, qualification: 'Bachelor Degree', payScale: 'Level 7 (₹44,900 - ₹1,42,400)' },
      { post: 'Auditor & Accountant (CAG)', vacancies: 4100, qualification: 'Bachelor Degree', payScale: 'Level 5 (₹29,200 - ₹92,300)' },
      { post: 'Postal Assistant / Sorting Assistant', vacancies: 3832, qualification: 'Bachelor Degree', payScale: 'Level 4 (₹25,500 - ₹81,100)' }
    ],
    eligibilityCriteria: {
      education: 'Bachelor Degree from a recognized University or equivalent.',
      nationality: 'Citizen of India.'
    },
    ageRelaxation: [
      { category: 'OBC', relaxation: '3 Years' },
      { category: 'SC / ST', relaxation: '5 Years' }
    ],
    feeDetails: [
      { category: 'General / OBC / EWS Male', fee: '₹100/-' },
      { category: 'Women / SC / ST / PwD / ESM', fee: 'Nil (₹0)' }
    ],
    howToApply: [
      'Login to ssc.gov.in using OTR credentials.',
      'Fill up post preferences and exam center choices.',
      'Submit ₹100 fee online.'
    ],
    officialNotificationPdf: 'https://ssc.gov.in/notice_cgl_2025.pdf',
    officialApplyUrl: 'https://ssc.gov.in/',
    faqs: [
      {
        question: 'What is the minimum qualification for SSC CGL 2025?',
        answer: 'Graduation in any discipline from a recognized university.'
      }
    ],
    isFeatured: true,
    lastUpdated: '2025-06-09',
    sourceAuthorityName: 'Staff Selection Commission, New Delhi'
  },
  {
    id: 'job-rrb-ntpc-2025',
    slug: 'rrb-ntpc-undergraduate-recruitment-2025',
    title: 'RRB NTPC Undergraduate 2025',
    organization: 'Indian Railways',
    orgAbbreviation: 'RRB',
    orgType: 'Central Govt',
    logoText: 'RAILWAY',
    logoBg: 'bg-red-700',
    cadreTag: 'NTPC (UG)',
    totalVacancies: 11558,
    postNames: ['Junior Clerk cum Typist', 'Accounts Clerk cum Typist', 'Junior Time Keeper', 'Trains Clerk', 'Commercial cum Ticket Clerk'],
    qualifications: ['12th/10+2'],
    department: 'Railway',
    state: ['All India'],
    status: 'Open',
    notificationDate: '2024-09-21',
    applyStartDate: '21 Sep 2024',
    lastDateToApply: '20 Oct 2024',
    examDate: '2025-01-18',
    ageLimit: '18–33 years (as on 01-01-2025)',
    minAge: 18,
    maxAge: 33,
    applicationFee: 'Gen/OBC: ₹500 (₹400 refunded on CBT-1) / SC/ST/Female: ₹250 (Full refund)',
    salary: '₹19,900 – ₹21,700 (Level 2 & Level 3) + Railway Allowances',
    salaryNum: 25000,
    selectionProcess: [
      '1st Stage Computer Based Test (CBT-1)',
      '2nd Stage Computer Based Test (CBT-2)',
      'Typing Skill Test / Computer Based Aptitude Test',
      'Document Verification & Medical Examination'
    ],
    overview:
      'Ministry of Railways, Railway Recruitment Boards (RRBs) have announced 11,558 Non-Technical Popular Categories (NTPC) undergraduate posts across 21 zonal railways for 12th standard pass candidates.',
    importantDates: [
      { event: 'Notification CEN 06/2024', date: '2024-09-21', isPassed: true },
      { event: 'Application Window', date: '2024-09-21 to 2024-10-20', isPassed: false },
      { event: 'CBT-1 Examination Window', date: '2025-01-18 to 2025-02-05', isPassed: false }
    ],
    vacancyDetails: [
      { post: 'Commercial cum Ticket Clerk', vacancies: 2022, qualification: '12th (+2 Stage) or its equivalent with not less than 50% marks', payScale: 'Level 3 (₹21,700)' },
      { post: 'Junior Clerk cum Typist', vacancies: 6112, qualification: '12th (+2 Stage) with typing proficiency', payScale: 'Level 2 (₹19,900)' },
      { post: 'Accounts Clerk cum Typist', vacancies: 2424, qualification: '12th (+2 Stage) with typing proficiency', payScale: 'Level 2 (₹19,900)' },
      { post: 'Trains Clerk', vacancies: 1000, qualification: '12th (+2 Stage) pass certificate', payScale: 'Level 2 (₹19,900)' }
    ],
    eligibilityCriteria: {
      education: '12th (+2 Stage) or its equivalent examination with not less than 50% marks in the aggregate.',
      nationality: 'Citizen of India.'
    },
    ageRelaxation: [
      { category: 'SC / ST', relaxation: '5 Years' },
      { category: 'OBC (Non-Creamy Layer)', relaxation: '3 Years' }
    ],
    feeDetails: [
      { category: 'General / OBC Candidates', fee: '₹500/- (₹400 refunded after CBT-1)' },
      { category: 'SC / ST / Ex-SM / Female / PwBD', fee: '₹250/- (Full ₹250 refunded after CBT-1)' }
    ],
    howToApply: [
      'Visit rrbapply.gov.in.',
      'Select preferred RRB zone.',
      'Fill up matriculation and 12th standard marks.',
      'Pay fee online and download registration print.'
    ],
    officialNotificationPdf: 'https://www.rrbapply.gov.in/downloads/cen_06_2024_ntpc_ug.pdf',
    officialApplyUrl: 'https://www.rrbapply.gov.in/',
    faqs: [
      {
        question: 'Can 12th pass students apply for RRB NTPC?',
        answer: 'Yes, this CEN is specifically for 12th (+2 Stage) passed candidates.'
      }
    ],
    isFeatured: true,
    lastUpdated: '2024-09-21',
    sourceAuthorityName: 'Ministry of Railways, Railway Recruitment Control Board, New Delhi'
  },
  {
    id: 'job-upsc-cse-2025',
    slug: 'upsc-civil-services-examination-2025',
    title: 'UPSC Civil Services Examination 2025',
    organization: 'Union Public Service Commission',
    orgAbbreviation: 'UPSC',
    orgType: 'Central Govt',
    logoText: 'UPSC',
    logoBg: 'bg-amber-800',
    cadreTag: 'Civil Services',
    totalVacancies: 979,
    postNames: ['Indian Administrative Service (IAS)', 'Indian Police Service (IPS)', 'Indian Foreign Service (IFS)', 'Indian Revenue Service (IRS)'],
    qualifications: ['Graduate'],
    department: 'UPSC',
    state: ['All India'],
    status: 'Open',
    notificationDate: '2025-01-22',
    applyStartDate: '22 Jan 2025',
    lastDateToApply: '11 Feb 2025',
    examDate: '2025-05-25',
    ageLimit: '21–32 years (as on 01-08-2025)',
    minAge: 21,
    maxAge: 32,
    applicationFee: 'Gen/OBC/EWS Male: ₹100 / Female/SC/ST/PwBD: Nil',
    salary: 'Level 10 (₹56,100) to Level 17 (₹2,50,000 Cabinet Secretary)',
    salaryNum: 56100,
    selectionProcess: [
      'Civil Services (Preliminary) Examination (Objective - GS Paper I & CSAT Paper II)',
      'Civil Services (Main) Examination (Written - 9 Papers, 1750 Marks)',
      'Personality Test / Interview (275 Marks)'
    ],
    overview:
      'Union Public Service Commission (UPSC) conducts the premier Civil Services Examination, 2025 for recruitment to the Indian Administrative Service (IAS), Indian Foreign Service (IFS), Indian Police Service (IPS), and Group A/B Central Services.',
    importantDates: [
      { event: 'Notification Released', date: '2025-01-22', isPassed: true },
      { event: 'Last Date to Apply (6:00 PM)', date: '2025-02-11', isPassed: false },
      { event: 'CS (Prelim) Exam Date', date: '2025-05-25', isPassed: false }
    ],
    vacancyDetails: [
      { post: 'IAS, IFS, IPS & Central Group A/B Services', vacancies: 979, qualification: 'Degree of a recognized University in any discipline', payScale: 'Level 10 (₹56,100 - ₹1,77,500)' }
    ],
    eligibilityCriteria: {
      education: 'A candidate must hold a degree of any of the Universities incorporated by an Act of the Central or State Legislature.',
      nationality: 'Citizen of India (for IAS/IPS/IFS).'
    },
    ageRelaxation: [
      { category: 'SC / ST', relaxation: '5 Years (up to 37 years, unlimited attempts)' },
      { category: 'OBC', relaxation: '3 Years (up to 35 years, 9 attempts)' },
      { category: 'PwBD', relaxation: '10 Years (up to 42 years, 9 attempts)' }
    ],
    feeDetails: [
      { category: 'General / OBC / EWS Male', fee: '₹100/-' },
      { category: 'Female / SC / ST / PwBD candidates', fee: 'Exempted (₹0)' }
    ],
    howToApply: [
      'Register OTR on upsconline.nic.in.',
      'Fill up Civil Services Examination Part-I and Part-II registration.',
      'Upload photo ID card and photos.',
      'Pay ₹100 fee online and submit before 6:00 PM on 11 Feb 2025.'
    ],
    officialNotificationPdf: 'https://upsc.gov.in/sites/default/files/Notice-CSPE-2025-engl.pdf',
    officialApplyUrl: 'https://upsconline.nic.in/',
    faqs: [
      {
        question: 'What is the negative marking in UPSC Prelims?',
        answer: '1/3rd (0.33) of the marks assigned to a question are deducted for every wrong answer.'
      }
    ],
    isFeatured: true,
    lastUpdated: '2025-01-22',
    sourceAuthorityName: 'Union Public Service Commission, Dholpur House, New Delhi'
  },
  {
    id: 'job-1',
    slug: 'sbi-po-recruitment-2026',
    title: 'SBI Probationary Officers Recruitment 2026 – Apply Online for 2000 Posts',
    organization: 'State Bank of India',
    orgAbbreviation: 'SBI',
    orgType: 'Banking',
    logoText: 'SBI',
    logoBg: 'bg-sky-700',
    totalVacancies: 2000,
    postNames: ['Probationary Officer', 'PO'],
    qualifications: ['Graduate'],
    department: 'Bank',
    state: ['All India'],
    status: 'Open',
    notificationDate: '2026-08-15',
    lastDateToApply: '2026-09-28',
    examDate: '2026-11-15',
    ageLimit: '21–30 years (as on 01-08-2026)',
    minAge: 21,
    maxAge: 30,
    applicationFee: 'Gen/EWS/OBC: ₹750 / SC/ST/PwD: Nil',
    salary: '₹41,960 – ₹63,840 per month + DA & HRA',
    salaryNum: 63840,
    selectionProcess: [
      'Phase-I: Preliminary Examination (Objective, 100 Marks)',
      'Phase-II: Main Examination (Objective + Descriptive, 250 Marks)',
      'Phase-III: Psychometric Test, Group Exercises & Personal Interview (50 Marks)',
      'Final Merit List & Document Verification'
    ],
    overview:
      'State Bank of India (SBI) has officially published the Central Recruitment & Promotion Department notification for the recruitment of 2,000 Probationary Officers (PO) across India. Eligible Indian citizens possessing a graduation degree in any discipline from a recognized University may submit their online applications before the deadline. Selected candidates undergo intensive probation and enjoy lucrative commercial banking career progression with nationwide posting opportunities.',
    importantDates: [
      { event: 'Official Notification Release', date: '2026-08-15', isPassed: true },
      { event: 'Online Application Window Opens', date: '2026-08-18', isPassed: true },
      { event: 'Last Date to Submit Online Application', date: '2026-09-28', isPassed: false },
      { event: 'Phase-I Preliminary Exam Call Letter', date: '2026-10-25', isPassed: false },
      { event: 'Phase-I Online Preliminary Exam', date: '2026-11-15', isPassed: false },
      { event: 'Phase-II Main Examination Date', date: '2026-12-20', isPassed: false }
    ],
    vacancyDetails: [
      { post: 'Probationary Officer (General/UR)', vacancies: 810, qualification: 'Graduation in any stream', payScale: 'JMGS-I (₹41,960 - ₹63,840)' },
      { post: 'Probationary Officer (OBC - NCL)', vacancies: 540, qualification: 'Graduation in any stream', payScale: 'JMGS-I (₹41,960 - ₹63,840)' },
      { post: 'Probationary Officer (SC)', vacancies: 300, qualification: 'Graduation in any stream', payScale: 'JMGS-I (₹41,960 - ₹63,840)' },
      { post: 'Probationary Officer (ST)', vacancies: 150, qualification: 'Graduation in any stream', payScale: 'JMGS-I (₹41,960 - ₹63,840)' },
      { post: 'Probationary Officer (EWS)', vacancies: 200, qualification: 'Graduation in any stream', payScale: 'JMGS-I (₹41,960 - ₹63,840)' }
    ],
    eligibilityCriteria: {
      education: 'Graduation in any discipline from a recognized University or equivalent qualification recognized as such by the Central Government. Final year/semester candidates can also apply provisionally.',
      nationality: 'Citizen of India, Subject of Nepal/Bhutan, or Tibetan refugee who came over to India before 1st January 1962.',
      physicalStandards: 'Candidates must be in good mental and bodily health according to SBI medical board standards.',
      experience: 'Fresh graduates are fully eligible; no prior banking experience required.'
    },
    ageRelaxation: [
      { category: 'SC / ST', relaxation: '5 Years' },
      { category: 'OBC (Non-Creamy Layer)', relaxation: '3 Years' },
      { category: 'PwD (Gen/EWS)', relaxation: '10 Years' },
      { category: 'PwD (SC/ST)', relaxation: '15 Years' },
      { category: 'Ex-Servicemen (ECO/SSCO)', relaxation: '5 Years' }
    ],
    feeDetails: [
      { category: 'General / EWS / OBC', fee: '₹750/- (Non-refundable)' },
      { category: 'SC / ST / PwD', fee: 'Nil (₹0)' }
    ],
    howToApply: [
      'Visit the official SBI Careers portal at bank.sbi/careers or sbi.co.in/careers.',
      'Navigate to the "Current Openings" tab and select "Recruitment of Probationary Officers (CRPD/PO/2026-27/12)".',
      'Click on "Apply Online" and complete New Registration using valid mobile number and email ID.',
      'Fill in educational particulars, category details, and exam center preferences accurately.',
      'Upload recent photograph, signature, left thumb impression, and handwritten declaration in specified JPEG format.',
      'Pay application fee via Net Banking, Debit/Credit Card, or UPI and print final submitted application confirmation.'
    ],
    officialNotificationPdf: 'https://bank.sbi/webfiles/uploads/files/crpd_po_2026_advt.pdf',
    officialApplyUrl: 'https://ibpsonline.ibps.in/sbiposaug26/',
    faqs: [
      {
        question: 'Can final year undergraduate students apply for SBI PO 2026?',
        answer: 'Yes, candidates appearing in their final semester or year can apply provisionally, provided they produce proof of having passed graduation at the interview stage.'
      },
      {
        question: 'Is there negative marking in the SBI PO Preliminary exam?',
        answer: 'Yes, 1/4th (0.25 marks) of the mark assigned to a question is deducted for every incorrect response.'
      },
      {
        question: 'What is the maximum number of attempts allowed for General category candidates?',
        answer: 'General/EWS candidates are permitted a maximum of 4 attempts in the SBI PO Main Examination. No restrictions apply for SC/ST candidates.'
      }
    ],
    isFeatured: true,
    lastUpdated: '2026-08-20',
    sourceAuthorityName: 'State Bank of India, Central Recruitment & Promotion Department, Mumbai'
  },
  {
    id: 'job-2',
    slug: 'upsc-cds-2-recruitment-2026',
    title: 'UPSC Combined Defence Services Examination (II) 2026 – Apply Online for 459 Posts',
    organization: 'Union Public Service Commission',
    orgAbbreviation: 'UPSC',
    orgType: 'Central Govt',
    logoText: 'UPSC',
    logoBg: 'bg-amber-700',
    totalVacancies: 459,
    postNames: ['IMA', 'INA', 'Air Force Academy', 'Officers Training Academy'],
    qualifications: ['Graduate', 'B.Tech/BE'],
    department: 'UPSC',
    state: ['All India'],
    status: 'Open',
    notificationDate: '2026-08-01',
    lastDateToApply: '2026-09-22',
    examDate: '2026-11-08',
    ageLimit: '19–25 years (Born between 2nd July 2001 and 1st July 2007)',
    minAge: 19,
    maxAge: 25,
    applicationFee: 'Gen/OBC Male: ₹200 / Female/SC/ST: Nil',
    salary: '₹56,100 – ₹1,77,500 (Level 10) + Military Service Pay',
    salaryNum: 56100,
    selectionProcess: [
      'Written Examination conducted by UPSC (English, General Knowledge, Elementary Mathematics)',
      'SSB Interview & Intelligence/Personality Test (5 Days)',
      'Special Medical Examination at designated Military Hospitals',
      'Final All India Merit List based on aggregate marks'
    ],
    overview:
      'The Union Public Service Commission has released the official notification for the Combined Defence Services Examination (II), 2026. A total of 459 vacancies have been announced across Indian Military Academy (IMA Dehradun), Indian Naval Academy (INA Ezhimala), Air Force Academy (AFA Hyderabad), and Officers Training Academy (OTA Chennai). Both unmarried male and female candidates fulfilling educational and physical fitness requirements can apply online through UPSC OTR portal.',
    importantDates: [
      { event: 'Notification Issued', date: '2026-08-01', isPassed: true },
      { event: 'Online Registration Started', date: '2026-08-01', isPassed: true },
      { event: 'Last Date to Apply Online (6:00 PM)', date: '2026-09-22', isPassed: false },
      { event: 'Correction Window Available', date: '2026-09-23 to 2026-09-29', isPassed: false },
      { event: 'E-Call Letter Release Date', date: '2026-10-20', isPassed: false },
      { event: 'UPSC CDS II Written Exam Date', date: '2026-11-08', isPassed: false }
    ],
    vacancyDetails: [
      { post: 'Indian Military Academy (IMA), Dehradun', vacancies: 100, qualification: 'Degree of a recognized University', payScale: 'Level 10 (₹56,100 - ₹1,77,500)' },
      { post: 'Indian Naval Academy (INA), Ezhimala', vacancies: 32, qualification: 'Degree in Engineering from recognized institution', payScale: 'Level 10 (₹56,100 - ₹1,77,500)' },
      { post: 'Air Force Academy (AFA), Hyderabad', vacancies: 32, qualification: 'Degree with Physics & Math at 10+2 OR Bachelor of Engineering', payScale: 'Level 10 (₹56,100 - ₹1,77,500)' },
      { post: 'Officers Training Academy (OTA), Chennai (Men)', vacancies: 275, qualification: 'Degree of a recognized University or equivalent', payScale: 'Level 10 (₹56,100 - ₹1,77,500)' },
      { post: 'Officers Training Academy (OTA), Chennai (Women Non-Tech)', vacancies: 20, qualification: 'Degree of a recognized University or equivalent', payScale: 'Level 10 (₹56,100 - ₹1,77,500)' }
    ],
    eligibilityCriteria: {
      education: 'For IMA/OTA: Degree of recognized University. For Naval Academy: Engineering Degree. For Air Force Academy: Degree with Physics & Math at 10+2 level or B.E./B.Tech.',
      nationality: 'Citizen of India or Subject of Nepal or Bhutan.',
      physicalStandards: 'Candidates must satisfy prescribed height, weight, chest expansion, and vision standards (Myopia/Hypermetropia limits).'
    },
    ageRelaxation: [
      { category: 'Defence Service Standards', relaxation: 'Age strictly calculated as per military rules; no general reservation relaxation' }
    ],
    feeDetails: [
      { category: 'General / OBC Male', fee: '₹200/-' },
      { category: 'Female / SC / ST candidates', fee: 'Nil (Exempted)' }
    ],
    howToApply: [
      'Register on the UPSC One Time Registration (OTR) platform at upsconline.nic.in.',
      'Log in with OTR ID, Mobile, or Email and complete CDS (II) 2026 application Part-I and Part-II.',
      'Select exam center preferences and upload photo & identity card as per specifications.',
      'Pay fee online and submit final application before 6:00 PM on 22nd September 2026.'
    ],
    officialNotificationPdf: 'https://upsc.gov.in/sites/default/files/Notif-CDS-II-2026-engl.pdf',
    officialApplyUrl: 'https://upsconline.nic.in/',
    faqs: [
      {
        question: 'Are female candidates eligible for UPSC CDS Examination?',
        answer: 'Yes, unmarried female candidates are eligible for the Officers Training Academy (OTA) SSC Women Course.'
      },
      {
        question: 'Is One Time Registration (OTR) mandatory for applying?',
        answer: 'Yes, all applicants must have a registered OTR profile on the UPSC portal before filling the CDS form.'
      }
    ],
    isFeatured: true,
    lastUpdated: '2026-08-12',
    sourceAuthorityName: 'Union Public Service Commission, Dholpur House, Shahjahan Road, New Delhi'
  },
  {
    id: 'job-3',
    slug: 'rrb-alp-recruitment-2026',
    title: 'Railway RRB Assistant Loco Pilot (ALP) Recruitment 2026 – Apply Online for 18799 Posts',
    organization: 'Railway Recruitment Boards (RRB)',
    orgAbbreviation: 'RRB',
    orgType: 'Central Govt',
    logoText: 'RRB',
    logoBg: 'bg-emerald-700',
    totalVacancies: 18799,
    postNames: ['Assistant Loco Pilot', 'ALP'],
    qualifications: ['10th Pass', 'ITI', 'Diploma', 'B.Tech/BE'],
    department: 'Railway',
    state: ['All India'],
    status: 'Open',
    notificationDate: '2026-07-20',
    lastDateToApply: '2026-09-30',
    examDate: '2026-11-28',
    ageLimit: '18–33 years (as on 01-07-2026)',
    minAge: 18,
    maxAge: 33,
    applicationFee: 'Gen/OBC: ₹500 (₹400 refundable on CBT-1 attendance) / SC/ST/Female: ₹250 (Fully refundable)',
    salary: '₹19,900 (Level 2) + Running Allowance & High Gross Pay (~₹38,000+)',
    salaryNum: 38000,
    selectionProcess: [
      'First Stage Computer Based Test (CBT-1)',
      'Second Stage Computer Based Test (CBT-2 Part A & Part B)',
      'Computer Based Aptitude Test (CBAT / Psycho Test)',
      'Document Verification (DV) and Detailed Medical Examination (A-1 Medical Standard)'
    ],
    overview:
      'Ministry of Railways, Government of India, through Centralized Employment Notice (CEN 01/2026), has invited online applications for 18,799 vacancies of Assistant Loco Pilot (ALP) in various Zonal Railways. Candidates possessing Matriculation with ITI in designated trades or Diploma/Degree in Engineering disciplines can apply online. The post offers attractive running allowances and career progression into Loco Pilot Passenger, Goods, and Mail services.',
    importantDates: [
      { event: 'CEN 01/2026 Notification Issued', date: '2026-07-20', isPassed: true },
      { event: 'Online Application Starting Date', date: '2026-07-25', isPassed: true },
      { event: 'Closing Date of Online Application', date: '2026-09-30', isPassed: false },
      { event: 'CBT-1 City Intimation Slip', date: '2026-11-15', isPassed: false },
      { event: 'CBT-1 Exam Dates', date: '2026-11-28 to 2026-12-05', isPassed: false }
    ],
    vacancyDetails: [
      { post: 'Assistant Loco Pilot (Northern Railway)', vacancies: 4200, qualification: '10th + ITI / Diploma / BE-B.Tech in Mech/Elec/Auto', payScale: 'Level 2 (₹19,900) + Allowances' },
      { post: 'Assistant Loco Pilot (Western Railway)', vacancies: 3850, qualification: '10th + ITI / Diploma / BE-B.Tech in Mech/Elec/Auto', payScale: 'Level 2 (₹19,900) + Allowances' },
      { post: 'Assistant Loco Pilot (Eastern Railway)', vacancies: 3400, qualification: '10th + ITI / Diploma / BE-B.Tech in Mech/Elec/Auto', payScale: 'Level 2 (₹19,900) + Allowances' },
      { post: 'Assistant Loco Pilot (Southern Railway)', vacancies: 3100, qualification: '10th + ITI / Diploma / BE-B.Tech in Mech/Elec/Auto', payScale: 'Level 2 (₹19,900) + Allowances' },
      { post: 'Assistant Loco Pilot (Other RRB Zones)', vacancies: 4249, qualification: '10th + ITI / Diploma / BE-B.Tech in Mech/Elec/Auto', payScale: 'Level 2 (₹19,900) + Allowances' }
    ],
    eligibilityCriteria: {
      education: 'Matriculation / SSLC plus ITI from recognized institutions of NCVT/SCVT in trades of Fitter, Electrician, Instrument Mechanic, Millwright/Maintenance, Mechanic Radio/TV, Electronics, Wireman, Tractor Mechanic, Armature & Coil Winder, Heat Engine, Machinist. OR 3-year Diploma/Degree in Mechanical / Electrical / Electronics / Automobile Engineering.',
      nationality: 'Citizen of India.',
      physicalStandards: 'Medical Standard A-1: Distance Vision 6/6, 6/6 without glasses with fogging test; Near Vision Sn: 0.6, 0.6 without glasses; must pass Colour Vision, Binocular Vision, Field of Vision, and Night Vision tests.'
    },
    ageRelaxation: [
      { category: 'OBC (Non-Creamy Layer)', relaxation: '3 Years' },
      { category: 'SC / ST', relaxation: '5 Years' },
      { category: 'Ex-Servicemen', relaxation: '3 to 8 Years as per service rules' }
    ],
    feeDetails: [
      { category: 'All candidates (except categories below)', fee: '₹500/- (₹400 refunded after appearing in CBT-1)' },
      { category: 'SC, ST, Ex-Servicemen, Female, Transgender, Minorities, EBC', fee: '₹250/- (₹250 refunded after appearing in CBT-1)' }
    ],
    howToApply: [
      'Open the official RRB website of your choice (e.g. rrbapply.gov.in).',
      'Create an account with Aadhaar verification and mobile/email credentials.',
      'Fill up zone preference, educational trade, and community status.',
      'Upload recent photograph with white background and digital signature.',
      'Submit exam fee and verify payment receipt.'
    ],
    officialNotificationPdf: 'https://www.rrbchennai.gov.in/downloads/cen-01-2026-alp.pdf',
    officialApplyUrl: 'https://www.rrbapply.gov.in/',
    faqs: [
      {
        question: 'Is ITI mandatory for RRB ALP or can Diploma holders apply?',
        answer: 'Diploma and Engineering degree holders in Mechanical, Electrical, Electronics, and Automobile Engineering are eligible in lieu of ITI.'
      },
      {
        question: 'What is the refund rule for RRB ALP application fees?',
        answer: 'Candidates who appear in CBT-1 receive a partial or full fee refund credited back to their bank account (minus bank transaction charges).'
      }
    ],
    isFeatured: true,
    lastUpdated: '2026-08-22',
    sourceAuthorityName: 'Ministry of Railways, Railway Recruitment Control Board, New Delhi'
  },
  {
    id: 'job-4',
    slug: 'ssc-cgl-recruitment-2026',
    title: 'SSC Combined Graduate Level (CGL) Exam 2026 – Apply Online for 17727 Posts',
    organization: 'Staff Selection Commission',
    orgAbbreviation: 'SSC',
    orgType: 'Central Govt',
    logoText: 'SSC',
    logoBg: 'bg-indigo-700',
    totalVacancies: 17727,
    postNames: ['Assistant Section Officer', 'Inspector CGST', 'Income Tax Inspector', 'Auditor', 'Accountant'],
    qualifications: ['Graduate'],
    department: 'SSC',
    state: ['All India'],
    status: 'Open',
    notificationDate: '2026-06-24',
    lastDateToApply: '2026-09-24',
    examDate: '2026-10-18',
    ageLimit: '18–30 / 32 years (Post-wise as on 01-08-2026)',
    minAge: 18,
    maxAge: 32,
    applicationFee: 'Gen/OBC Male: ₹100 / Women/SC/ST/ESM/PwD: Nil',
    salary: 'Level 4 to Level 8 (₹25,500 – ₹1,51,100) based on post',
    salaryNum: 81100,
    selectionProcess: [
      'Tier-I Computer Based Examination (Qualifying in nature)',
      'Tier-II Computer Based Examination (Paper-I Compulsory + Paper-II for JSO)',
      'Computer Knowledge Test & Data Entry Speed Test (DEST)',
      'Document Verification conducted by user departments'
    ],
    overview:
      'Staff Selection Commission has notified 17,727 Group B and Group C vacancies through the Combined Graduate Level Examination (SSC CGL 2026). The recruitment fills prestigious posts including Assistant Section Officer in CSS and MEA, Inspector of Central Excise/CGST, Preventive Officer, Income Tax Inspector, Sub-Inspector in CBI, Assistant Enforcement Officer in ED, and Divisional Accountants across Ministries and Departments of the Government of India.',
    importantDates: [
      { event: 'Official Notification Published', date: '2026-06-24', isPassed: true },
      { event: 'Online Application Commenced', date: '2026-06-24', isPassed: true },
      { event: 'Last Date & Time for Online Applications', date: '2026-09-24', isPassed: false },
      { event: 'Tier-I Exam Dates (Window)', date: '2026-10-18 to 2026-10-31', isPassed: false },
      { event: 'Tier-II Examination', date: '2026-12-15', isPassed: false }
    ],
    vacancyDetails: [
      { post: 'Assistant Section Officer (CSS, MEA, MoD)', vacancies: 2840, qualification: 'Bachelor Degree from recognized University', payScale: 'Level 7 (₹44,900 - ₹1,42,400)' },
      { post: 'Inspector of Central Excise / CGST', vacancies: 3650, qualification: 'Bachelor Degree from recognized University', payScale: 'Level 7 (₹44,900 - ₹1,42,400)' },
      { post: 'Income Tax Inspector (CBDT)', vacancies: 980, qualification: 'Bachelor Degree from recognized University', payScale: 'Level 7 (₹44,900 - ₹1,42,400)' },
      { post: 'Sub-Inspector (CBI & NIA)', vacancies: 450, qualification: 'Bachelor Degree from recognized University', payScale: 'Level 7 (₹44,900 - ₹1,42,400)' },
      { post: 'Auditor & Accountant (CAG & CGA)', vacancies: 4800, qualification: 'Bachelor Degree from recognized University', payScale: 'Level 5 (₹29,200 - ₹92,300)' },
      { post: 'Postal Assistant / Sorting Assistant', vacancies: 5007, qualification: 'Bachelor Degree from recognized University', payScale: 'Level 4 (₹25,500 - ₹81,100)' }
    ],
    eligibilityCriteria: {
      education: 'Bachelor Degree from a recognized University or equivalent. For Junior Statistical Officer (JSO): Bachelor Degree in any subject with at least 60% in Mathematics at 12th standard OR Bachelor Degree with Statistics as one of the subjects.',
      nationality: 'Citizen of India or Subject of Nepal or Bhutan.',
      physicalStandards: 'Physical endurance and measurement tests mandatory for Inspector (Central Excise, Examiner, Preventive Officer) and Sub-Inspector (CBI/NIA).'
    },
    ageRelaxation: [
      { category: 'OBC', relaxation: '3 Years' },
      { category: 'SC / ST', relaxation: '5 Years' },
      { category: 'PwD (Unreserved)', relaxation: '10 Years' },
      { category: 'Ex-Servicemen', relaxation: '3 years after deduction of military service' }
    ],
    feeDetails: [
      { category: 'General / OBC / EWS Male', fee: '₹100/-' },
      { category: 'Women / SC / ST / PwD / ESM', fee: 'Exempted (₹0)' }
    ],
    howToApply: [
      'Register on the new SSC portal ssc.gov.in using Aadhaar/Voter ID.',
      'Capture live photograph using webcam or official "SSC Live" mobile application.',
      'Fill in educational qualifications and select 3 examination center preferences.',
      'Submit the ₹100 fee online via UPI or Net Banking and print application form.'
    ],
    officialNotificationPdf: 'https://ssc.gov.in/api/attachment/uploads/masterData/noticeBoards/Notice_of_CGL_2026.pdf',
    officialApplyUrl: 'https://ssc.gov.in/',
    faqs: [
      {
        question: 'Is live web photo capture mandatory on the new SSC portal?',
        answer: 'Yes, SSC now requires live selfie photo capture through a camera or the official mobile app to prevent impersonation.'
      },
      {
        question: 'Is Tier-I mark counted in final merit ranking?',
        answer: 'No, Tier-I marks are qualifying in nature to shortlist candidates for Tier-II. Final merit is prepared solely on Tier-II marks.'
      }
    ],
    isFeatured: true,
    lastUpdated: '2026-08-18',
    sourceAuthorityName: 'Staff Selection Commission, Block No. 12, CGO Complex, Lodhi Road, New Delhi'
  },
  {
    id: 'job-5',
    slug: 'upprpb-constable-recruitment-2026',
    title: 'UP Police Constable Recruitment 2026 for 60244 Posts',
    organization: 'UP Police Recruitment and Promotion Board (UPPRPB)',
    orgAbbreviation: 'UPPRPB',
    orgType: 'State Govt',
    logoText: 'UPP',
    logoBg: 'bg-red-800',
    totalVacancies: 60244,
    postNames: ['Civil Police Constable', 'PAC Constable'],
    qualifications: ['12th/10+2'],
    department: 'Defence/Police',
    state: ['Uttar Pradesh'],
    status: 'Open',
    notificationDate: '2026-03-10',
    lastDateToApply: '2026-05-15',
    examDate: '2026-09-26',
    ageLimit: '18–25 years for Male / 18–28 years for Female (as on 01-07-2026)',
    minAge: 18,
    maxAge: 28,
    applicationFee: 'All candidates: ₹400',
    salary: '₹21,700 (Pay Matrix Level 3) + Ration & Uniform Allowances',
    salaryNum: 21700,
    selectionProcess: [
      'OMR-based Written Examination (300 Marks - General Knowledge, Hindi, Numerical & Mental Ability, Reasoning)',
      'Document Verification & Physical Standard Test (PST)',
      'Physical Efficiency Test (PET - Running 4.8 km in 25 mins for Male, 2.4 km in 14 mins for Female)',
      'Final Selection Merit List & Medical Examination'
    ],
    overview:
      'Uttar Pradesh Police Recruitment and Promotion Board has officially announced the mega recruitment of 60,244 Civil Police Constables. 10+2 passed candidates meeting the required physical standards are eligible to apply online. Selection involves an OMR-based written test, physical standard test (PST), and physical efficiency test (PET).',
    importantDates: [
      { event: 'Notification Released', date: '2026-03-10', isPassed: true },
      { event: 'Application Closed', date: '2026-05-15', isPassed: true },
      { event: 'Written Examination Dates', date: '2026-09-26 to 2026-09-30', isPassed: false }
    ],
    vacancyDetails: [
      { post: 'Constable Civil Police (Male & Female)', vacancies: 60244, qualification: '10+2 (Intermediate) Pass from recognized Board', payScale: 'Level 3 (₹21,700 - ₹69,100)' }
    ],
    eligibilityCriteria: {
      education: 'Passed 10+2 (Intermediate) examination from recognized Board in India or equivalent qualification.',
      nationality: 'Citizen of India.',
      physicalStandards: 'Male: Height 168 cm (160 cm for ST), Chest 79-84 cm. Female: Height 152 cm (147 cm for ST), Minimum Weight 40 kg.'
    },
    ageRelaxation: [
      { category: 'OBC / SC / ST (UP Domicile)', relaxation: '5 Years' }
    ],
    feeDetails: [
      { category: 'All Categories', fee: '₹400/-' }
    ],
    howToApply: [
      'Visit the official website uppbpb.gov.in.',
      'Click on the link for Constable Recruitment 2026.',
      'Enter Registration details and complete application form.',
      'Pay application fee and print copy of submitted application.'
    ],
    officialNotificationPdf: 'https://uppbpb.gov.in/downloads/notice_constable_2026.pdf',
    officialApplyUrl: 'https://uppbpb.gov.in/',
    faqs: [
      {
        question: 'Is negative marking applicable in UP Police Constable Exam?',
        answer: 'Yes, 0.5 marks are deducted for each incorrect answer (each correct answer awards 2 marks).'
      },
      {
        question: 'What documents are required to enter the exam hall?',
        answer: 'Printed application/hall ticket copy, valid government photo identity card (Aadhaar / Voter ID / Passport), and a blue/black ballpoint pen.'
      }
    ],
    isFeatured: true,
    lastUpdated: '2026-09-14',
    sourceAuthorityName: 'Uttar Pradesh Police Recruitment & Promotion Board, Tulsi Ganga Complex, Lucknow'
  },
  {
    id: 'job-6',
    slug: 'ibps-clerk-14-recruitment-2026',
    title: 'IBPS Clerk XIV Recruitment 2026 for 6128 Posts',
    organization: 'Institute of Banking Personnel Selection (IBPS)',
    orgAbbreviation: 'IBPS',
    orgType: 'Banking',
    logoText: 'IBPS',
    logoBg: 'bg-blue-800',
    totalVacancies: 6128,
    postNames: ['Clerk', 'Customer Service Associate'],
    qualifications: ['Graduate'],
    department: 'Bank',
    state: ['All India'],
    status: 'Open',
    notificationDate: '2026-06-30',
    lastDateToApply: '2026-07-28',
    examDate: '2026-08-25',
    ageLimit: '20–28 years (as on 01-07-2026)',
    minAge: 20,
    maxAge: 28,
    applicationFee: 'Gen/OBC/EWS: ₹850 / SC/ST/PwD: ₹175',
    salary: '₹19,900 – ₹47,920 (Revised Pay Scale Level 1) + Allowances',
    salaryNum: 35000,
    selectionProcess: [
      'Preliminary Examination (Objective, 100 Marks)',
      'Main Examination (Objective, 200 Marks)',
      'State-wise Local Language Proficiency Test (LPT)',
      'Final Provisional Allotment based strictly on Mains examination score'
    ],
    overview:
      'The Institute of Banking Personnel Selection (IBPS) has officially released the Common Recruitment Process notification (CRP Clerks XIV) for 6,128 vacancies across 11 participating public sector banks. Eligible Indian graduates can apply online for clerical cadre posts.',
    importantDates: [
      { event: 'Notification Released', date: '2026-06-30', isPassed: true },
      { event: 'Preliminary Exam Conducted', date: '2026-08-25', isPassed: true },
      { event: 'Main Examination Date', date: '2026-10-13', isPassed: false }
    ],
    vacancyDetails: [
      { post: 'Clerk / Customer Associate (Bank of Baroda, PNB, Canara, etc.)', vacancies: 6128, qualification: 'Graduation degree in any stream + Local language proficiency', payScale: '₹19,900 - ₹47,920' }
    ],
    eligibilityCriteria: {
      education: 'A Degree (Graduation) in any discipline from a recognized University or equivalent. Operating and working knowledge in computer systems is mandatory.',
      nationality: 'Citizen of India.',
      physicalStandards: 'General medical fitness certified by participating Bank medical officers.'
    },
    ageRelaxation: [
      { category: 'SC / ST', relaxation: '5 Years' },
      { category: 'OBC (Non-Creamy Layer)', relaxation: '3 Years' },
      { category: 'PwD', relaxation: '10 Years' }
    ],
    feeDetails: [
      { category: 'General / OBC / EWS', fee: '₹850/-' },
      { category: 'SC / ST / PwD', fee: '₹175/-' }
    ],
    howToApply: [
      'Visit ibps.in and click on "CRP Clerical" on the homepage.',
      'Register with a valid mobile number and email ID to generate credentials.',
      'Fill in educational details, bank preferences, and upload required documents.',
      'Pay the online application fee and submit the application form.'
    ],
    officialNotificationPdf: 'https://www.ibps.in/wp-content/uploads/Advt_CRPC_XIV.pdf',
    officialApplyUrl: 'https://ibpsonline.ibps.in/crpclk14jun26/',
    faqs: [
      {
        question: 'Is there an interview in IBPS Clerk recruitment?',
        answer: 'No, there is no interview. Selection is purely based on marks scored in the online Main Examination.'
      }
    ],
    isFeatured: false,
    lastUpdated: '2026-09-11',
    sourceAuthorityName: 'Institute of Banking Personnel Selection, Mumbai'
  },
  {
    id: 'job-7',
    slug: 'ssc-chsl-recruitment-2026',
    title: 'SSC CHSL 10+2 Recruitment 2026 for 3712 Posts',
    organization: 'Staff Selection Commission',
    orgAbbreviation: 'SSC',
    orgType: 'Central Govt',
    logoText: 'SSC',
    logoBg: 'bg-indigo-700',
    totalVacancies: 3712,
    postNames: ['Lower Division Clerk', 'Junior Secretariat Assistant', 'Data Entry Operator'],
    qualifications: ['12th/10+2'],
    department: 'SSC',
    state: ['All India'],
    status: 'Open',
    notificationDate: '2026-04-08',
    lastDateToApply: '2026-05-10',
    examDate: '2026-07-15',
    ageLimit: '18–27 years (as on 01-08-2026)',
    minAge: 18,
    maxAge: 27,
    applicationFee: 'Gen/OBC: ₹100 / Women/SC/ST/PwD: Nil',
    salary: 'Level 2 (₹19,900 – ₹63,200) & Level 4 (₹25,500 – ₹81,100)',
    salaryNum: 25500,
    selectionProcess: [
      'Tier-I Computer Based Examination',
      'Tier-II Computer Based Examination (Session-I Mathematical/Reasoning + English/GK, Session-II Skill/Typing Test)',
      'Document Verification'
    ],
    overview:
      'Staff Selection Commission has announced the Combined Higher Secondary (10+2) Level Examination 2026 for Lower Division Clerk (LDC), Junior Secretariat Assistant (JSA), and Data Entry Operator (DEO) across Central Government ministries and departments.',
    importantDates: [
      { event: 'Notification Date', date: '2026-04-08', isPassed: true },
      { event: 'Tier-I Exam Held', date: '2026-07-15', isPassed: true },
      { event: 'Tier-II Exam Date', date: '2026-11-20', isPassed: false }
    ],
    vacancyDetails: [
      { post: 'Lower Division Clerk (LDC) / JSA', vacancies: 3200, qualification: '12th Standard or equivalent', payScale: 'Level 2 (₹19,900 - ₹63,200)' },
      { post: 'Data Entry Operator (DEO)', vacancies: 512, qualification: '12th Standard in Science stream with Mathematics', payScale: 'Level 4 (₹25,500 - ₹81,100)' }
    ],
    eligibilityCriteria: {
      education: 'Candidates must have passed 12th Standard or equivalent examination from a recognized Board or University.',
      nationality: 'Citizen of India.'
    },
    ageRelaxation: [
      { category: 'OBC', relaxation: '3 Years' },
      { category: 'SC / ST', relaxation: '5 Years' }
    ],
    feeDetails: [
      { category: 'General / OBC Male', fee: '₹100/-' },
      { category: 'Women / Reserved', fee: 'Nil' }
    ],
    howToApply: [
      'Visit ssc.gov.in and login using One Time Registration (OTR) credentials.',
      'Select Combined Higher Secondary (10+2) Level Examination 2026.',
      'Verify filled details, select exam center preferences, and pay the ₹100 fee online.',
      'Submit the application and save a copy for future reference.'
    ],
    officialNotificationPdf: 'https://ssc.gov.in/api/attachment/uploads/masterData/noticeBoards/CHSL_Notice_2026.pdf',
    officialApplyUrl: 'https://ssc.gov.in/',
    faqs: [
      {
        question: 'What is the selection process in SSC CHSL?',
        answer: 'Selection involves Tier-I Computer Based Exam followed by Tier-II Exam and typing skill test.'
      }
    ],
    isFeatured: false,
    lastUpdated: '2026-09-06',
    sourceAuthorityName: 'Staff Selection Commission, New Delhi'
  },
  {
    id: 'job-8',
    slug: 'army-agniveer-recruitment-2026',
    title: 'Indian Army Agniveer Rally Recruitment 2026 – Apply Online for 25000+ Posts',
    organization: 'Indian Army',
    orgAbbreviation: 'Indian Army',
    orgType: 'Defence',
    logoText: 'ARMY',
    logoBg: 'bg-emerald-900',
    totalVacancies: 25000,
    postNames: ['Agniveer General Duty', 'Agniveer Technical', 'Agniveer Clerk/Store Keeper', 'Agniveer Tradesman'],
    qualifications: ['10th Pass', '12th/10+2', 'ITI'],
    department: 'Defence/Police',
    state: ['All India'],
    status: 'Open',
    notificationDate: '2026-08-10',
    lastDateToApply: '2026-10-05',
    examDate: '2026-11-20',
    ageLimit: '17.5 – 21 years (Born between 01 Oct 2005 to 01 April 2009)',
    minAge: 17,
    maxAge: 21,
    applicationFee: 'Exam Fee: ₹250/- for all candidates',
    salary: '1st Year: ₹30,000/mo (In-hand ₹21,000) scaling to 4th Year: ₹40,000/mo + ₹10.04 Lakh Seva Nidhi Package',
    salaryNum: 30000,
    selectionProcess: [
      'Phase-I: Online Common Entrance Examination (CEE)',
      'Phase-II: Recruitment Rally at designated ZROs/AROs (1.6 km Run, Beam/Pull-ups, 9ft Ditch, Zig-Zag Balance)',
      'Physical Measurement Test (PMT) & Adaptability Test',
      'Medical Examination at Military Hospital'
    ],
    overview:
      'Join Indian Army has invited unmarried male and female candidates for enlistment as Agniveer under the Agnipath Scheme for Training Year 2026-27. Categories include Agniveer General Duty (GD), Agniveer Technical, Agniveer Office Assistant / Store Keeper Technical, and Agniveer Tradesmen (10th & 8th Pass). Upon completion of 4 years, up to 25% of each batch will be absorbed into the regular cadre based on merit.',
    importantDates: [
      { event: 'Rally Notification Issued', date: '2026-08-10', isPassed: true },
      { event: 'Registration Portal Opens', date: '2026-08-14', isPassed: true },
      { event: 'Registration Closing Date', date: '2026-10-05', isPassed: false },
      { event: 'Online CEE Exam Window', date: '2026-11-20 to 2026-11-30', isPassed: false }
    ],
    vacancyDetails: [
      { post: 'Agniveer (General Duty)', vacancies: 16000, qualification: 'Class 10th/Matric with 45% marks in aggregate & 33% in each subject', payScale: '₹30,000 - ₹40,000 + Seva Nidhi' },
      { post: 'Agniveer (Technical)', vacancies: 4500, qualification: '10+2/Intermediate in Science with Physics, Chemistry, Maths & English with 50% marks', payScale: '₹30,000 - ₹40,000 + Seva Nidhi' },
      { post: 'Agniveer (Office Assistant / SKT)', vacancies: 2500, qualification: '10+2 in Arts/Commerce/Science with 60% aggregate & 50% in English & Math/Accounts', payScale: '₹30,000 - ₹40,000 + Seva Nidhi' },
      { post: 'Agniveer (Tradesmen 10th Pass)', vacancies: 2000, qualification: 'Class 10th simple pass with 33% in each subject', payScale: '₹30,000 - ₹40,000 + Seva Nidhi' }
    ],
    eligibilityCriteria: {
      education: 'Minimum 10th Pass for GD & Tradesman; 10+2 with PCM for Technical; 10+2 with 60% for Clerk/Store Keeper.',
      nationality: 'Indian Citizen or Gorkha subjects of Nepal.',
      physicalStandards: 'Height: 169 cm (varies by region/category), 1.6 Km run in 5 min 30 sec (Group I) or 5 min 45 sec (Group II).'
    },
    ageRelaxation: [
      { category: 'General Standards', relaxation: 'Upper age limit strictly capped at 21 years across all categories' }
    ],
    feeDetails: [
      { category: 'All applicants', fee: '₹250/- plus bank charges' }
    ],
    howToApply: [
      'Navigate to joinindianarmy.nic.in.',
      'Check eligibility under Agnipath section and complete JIA registration using DigiLocker or Aadhaar.',
      'Select trade applied for and fill educational details.',
      'Pay online exam fee and download application confirmation page.'
    ],
    officialNotificationPdf: 'https://joinindianarmy.nic.in/writereaddata/Portal/Notification/agniveer_2026_notification.pdf',
    officialApplyUrl: 'https://joinindianarmy.nic.in/',
    faqs: [
      {
        question: 'What is the Seva Nidhi financial package at exit?',
        answer: 'After 4 years, Agniveers receive an income-tax-free Seva Nidhi package of approx. ₹10.04 Lakhs plus accrued interest.'
      }
    ],
    isFeatured: true,
    lastUpdated: '2026-08-25',
    sourceAuthorityName: 'Directorate General of Recruiting, Integrated HQ of MoD (Army), New Delhi'
  },
  {
    id: 'job-9',
    slug: 'isro-scientist-engineer-recruitment-2026',
    title: 'ISRO ICRB Scientist/Engineer ‘SC’ Recruitment 2026 – Apply Online for 325 Posts',
    organization: 'Indian Space Research Organisation',
    orgAbbreviation: 'ISRO',
    orgType: 'PSU',
    logoText: 'ISRO',
    logoBg: 'bg-orange-600',
    totalVacancies: 325,
    postNames: ['Scientist/Engineer SC', 'Aerospace Engineer', 'Electronics Engineer', 'Computer Science Engineer'],
    qualifications: ['B.Tech/BE', 'Post-Graduate'],
    department: 'PSU',
    state: ['All India', 'Karnataka', 'Kerala', 'Andhra Pradesh'],
    status: 'Open',
    notificationDate: '2026-08-05',
    lastDateToApply: '2026-10-02',
    examDate: '2026-11-22',
    ageLimit: '18–28 years (as on 02-10-2026)',
    minAge: 18,
    maxAge: 28,
    applicationFee: 'Gen/OBC/EWS: ₹750 (₹500 refundable for candidates who appear in written test) / Women/SC/ST/PwD: ₹750 (Full ₹750 refunded)',
    salary: 'Level 10 (₹56,100) + HRA, Transport, Special Allowance (~₹95,000 Gross)',
    salaryNum: 95000,
    selectionProcess: [
      'Screening based on academic record / GATE score',
      'Written Examination (Area Discipline + General Aptitude)',
      'Personal Interview (Minimum 50% qualifying score for UR)',
      'Final Merit ranking based 100% on Interview performance'
    ],
    overview:
      'ISRO Centralised Recruitment Board (ICRB) invites applications from dynamic engineers for Scientist/Engineer "SC" positions in Level 10 of Pay Matrix across VSSC, URSC, SAC, SDSC SHAR, LPSC, and IPRC centres. Candidates holding First Class BE/B.Tech in Electronics, Mechanical, Computer Science, and Electrical Engineering can build cutting-edge space launch vehicles and satellite systems.',
    importantDates: [
      { event: 'Advertisement Published', date: '2026-08-05', isPassed: true },
      { event: 'Online Applications Start', date: '2026-08-08', isPassed: true },
      { event: 'Last Date to Submit Online Application', date: '2026-10-02', isPassed: false },
      { event: 'Written Test Date', date: '2026-11-22', isPassed: false }
    ],
    vacancyDetails: [
      { post: 'Scientist/Engineer SC (Electronics)', vacancies: 120, qualification: 'BE/B.Tech in Electronics & Comm with min 65% marks or CGPA 6.84/10', payScale: 'Level 10 (₹56,100 - ₹1,77,500)' },
      { post: 'Scientist/Engineer SC (Mechanical)', vacancies: 110, qualification: 'BE/B.Tech in Mechanical with min 65% marks or CGPA 6.84/10', payScale: 'Level 10 (₹56,100 - ₹1,77,500)' },
      { post: 'Scientist/Engineer SC (Computer Science)', vacancies: 75, qualification: 'BE/B.Tech in Computer Science with min 65% marks or CGPA 6.84/10', payScale: 'Level 10 (₹56,100 - ₹1,77,500)' },
      { post: 'Scientist/Engineer SC (Electrical)', vacancies: 20, qualification: 'BE/B.Tech in Electrical Engineering with min 65% marks', payScale: 'Level 10 (₹56,100 - ₹1,77,500)' }
    ],
    eligibilityCriteria: {
      education: 'BE/B.Tech or equivalent in relevant discipline with First Class and minimum aggregate 65% marks (or 6.84/10 CGPA) from AICTE/UGC recognized institute.',
      nationality: 'Citizen of India.'
    },
    ageRelaxation: [
      { category: 'OBC', relaxation: '3 Years' },
      { category: 'SC / ST', relaxation: '5 Years' },
      { category: 'PwD', relaxation: '10 Years' }
    ],
    feeDetails: [
      { category: 'All candidates', fee: '₹750/- initial deposit (₹500 refunded to Gen/OBC and full ₹750 refunded to Women/SC/ST upon attending written test)' }
    ],
    howToApply: [
      'Visit isro.gov.in/Careers.html.',
      'Locate ICRB Scientist/Engineer Advt No. ICRB:02:2026.',
      'Fill in B.Tech semester marks and upload valid documents.',
      'Submit online payment through SBI ePay.'
    ],
    officialNotificationPdf: 'https://www.isro.gov.in/media_isro/pdf/recruitmentNotice/2026_Advt_ICRB_02.pdf',
    officialApplyUrl: 'https://apps.isac.gov.in/icrb-2026/',
    faqs: [
      {
        question: 'Are candidates in final semester of B.Tech eligible?',
        answer: 'Candidates who are completing their degree in the 2025-26 academic session and can produce final pass certificate by interview date are eligible.'
      }
    ],
    isFeatured: true,
    lastUpdated: '2026-08-20',
    sourceAuthorityName: 'Indian Space Research Organisation Headquarters, Antariksh Bhavan, Bengaluru'
  },
  {
    id: 'job-10',
    slug: 'india-post-gds-recruitment-2026',
    title: 'India Post GDS Recruitment 2026 – Apply Online for 44228 Gramin Dak Sevak Posts',
    organization: 'Department of Posts (India Post)',
    orgAbbreviation: 'India Post',
    orgType: 'Central Govt',
    logoText: 'POST',
    logoBg: 'bg-red-700',
    totalVacancies: 44228,
    postNames: ['Branch Postmaster', 'BPM', 'Assistant Branch Postmaster', 'ABPM', 'Dak Sevak'],
    qualifications: ['10th Pass'],
    department: 'Post Office',
    state: ['All India'],
    status: 'Open',
    notificationDate: '2026-07-15',
    lastDateToApply: '2026-09-20',
    ageLimit: '18–40 years (as on closing date)',
    minAge: 18,
    maxAge: 40,
    applicationFee: 'Gen/OBC/EWS Male: ₹100 / Female/SC/ST/PwD: Nil',
    salary: 'BPM: ₹12,000 – ₹29,380 (TRCA Slab-1) / ABPM: ₹10,000 – ₹24,470',
    salaryNum: 15000,
    selectionProcess: [
      'Direct Merit List generated automatically based on 10th standard Board percentage',
      'No Written Examination or Interview required',
      'Document Verification & Physical Medical Fitness'
    ],
    overview:
      'Department of Posts has published notification for Gramin Dak Sevak (GDS) Online Engagement Schedule-II for 44,228 vacancies of Branch Postmaster (BPM) and Assistant Branch Postmaster (ABPM) / Dak Sevak across 23 postal circles. Selection is purely merit-based determined by Class 10 board exam marks without any written examination, making this an accessible opportunity for matriculate students nationwide.',
    importantDates: [
      { event: 'Notification Released', date: '2026-07-15', isPassed: true },
      { event: 'Online Application Window', date: '2026-07-15 to 2026-09-20', isPassed: false },
      { event: 'Merit List 1 Announcement', date: '2026-10-05', isPassed: false }
    ],
    vacancyDetails: [
      { post: 'Branch Postmaster (BPM)', vacancies: 18500, qualification: 'Secondary School Examination pass certificate of 10th standard with Mathematics & English', payScale: 'TRCA Slab 1 (₹12,000 - ₹29,380)' },
      { post: 'Assistant Branch Postmaster (ABPM) / Dak Sevak', vacancies: 25728, qualification: '10th standard pass certificate with local language knowledge', payScale: 'TRCA Slab 1 (₹10,000 - ₹24,470)' }
    ],
    eligibilityCriteria: {
      education: 'Secondary School Examination pass certificate of 10th standard having passed in Mathematics and English conducted by recognized Board. Candidate must have studied the local language at least up to 10th standard. Basic computer certificate of minimum 60 days duration.',
      nationality: 'Citizen of India.',
      experience: 'Candidate should know cycling; riding a scooter or motorcycle is also treated as knowledge of cycling.'
    },
    ageRelaxation: [
      { category: 'SC / ST', relaxation: '5 Years' },
      { category: 'OBC', relaxation: '3 Years' },
      { category: 'PwD', relaxation: '10 Years' }
    ],
    feeDetails: [
      { category: 'General / OBC / EWS Male', fee: '₹100/-' },
      { category: 'Female / SC / ST / PwD / Transgender', fee: 'Nil (₹0)' }
    ],
    howToApply: [
      'Visit indiapostgdsonline.gov.in.',
      'Register mobile and email to receive unique registration number.',
      'Submit circle choice and division preferences in order of priority.',
      'Pay fee online and download submitted printout.'
    ],
    officialNotificationPdf: 'https://indiapostgdsonline.gov.in/PDFs/GDS_Notification_2026.pdf',
    officialApplyUrl: 'https://indiapostgdsonline.gov.in/',
    faqs: [
      {
        question: 'Is there any written examination for India Post GDS?',
        answer: 'No, there is zero written exam. Selection is made strictly on the basis of 10th class Board marks percentage.'
      }
    ],
    isFeatured: false,
    lastUpdated: '2026-08-15',
    sourceAuthorityName: 'Director General of Postal Services, Dak Bhawan, Sansad Marg, New Delhi'
  },
  {
    id: 'job-11',
    slug: 'delhi-police-si-ssc-cpo-recruitment-2026',
    title: 'SSC CPO Sub-Inspector in Delhi Police & CAPFs 2026 – Apply Online for 4187 Posts',
    organization: 'Staff Selection Commission (SSC CPO)',
    orgAbbreviation: 'SSC CPO',
    orgType: 'Central Govt',
    logoText: 'CPO',
    logoBg: 'bg-blue-900',
    totalVacancies: 4187,
    postNames: ['Sub-Inspector Executive in Delhi Police', 'Sub-Inspector GD in BSF, CISF, CRPF, ITBP, SSB'],
    qualifications: ['Graduate'],
    department: 'Defence/Police',
    state: ['Delhi', 'All India'],
    status: 'Open',
    notificationDate: '2026-08-04',
    lastDateToApply: '2026-09-25',
    examDate: '2026-11-10',
    ageLimit: '20–25 years (as on 01-08-2026)',
    minAge: 20,
    maxAge: 25,
    applicationFee: 'Gen/OBC Male: ₹100 / Women/SC/ST/ESM: Nil',
    salary: 'Level 6 (₹35,400 – ₹1,12,400) + Allowances (~₹58,000 In-Hand)',
    salaryNum: 58000,
    selectionProcess: [
      'Paper-I Computer Based Test (200 Marks)',
      'Physical Standard Test (PST) & Physical Endurance Test (PET)',
      'Paper-II English Language and Comprehension (200 Marks)',
      'Detailed Medical Examination (DME)'
    ],
    overview:
      'SSC has released the CPO examination notification for recruiting Sub-Inspectors in Delhi Police and Central Armed Police Forces (CAPFs: BSF, CRPF, CISF, ITBP, SSB). Graduate candidates having a passion for uniform police and armed paramilitary services with high physical endurance are invited to apply online.',
    importantDates: [
      { event: 'Notification Date', date: '2026-08-04', isPassed: true },
      { event: 'Last Date to Apply Online', date: '2026-09-25', isPassed: false },
      { event: 'Paper-I Exam Dates', date: '2026-11-10 to 2026-11-14', isPassed: false }
    ],
    vacancyDetails: [
      { post: 'Sub-Inspector in Delhi Police (Male)', vacancies: 125, qualification: 'Bachelor Degree + Valid Driving License for LMV', payScale: 'Level 6 (₹35,400 - ₹1,12,400)' },
      { post: 'Sub-Inspector in Delhi Police (Female)', vacancies: 61, qualification: 'Bachelor Degree from recognized University', payScale: 'Level 6 (₹35,400 - ₹1,12,400)' },
      { post: 'Sub-Inspector GD in CAPFs (BSF, CISF, CRPF, ITBP, SSB)', vacancies: 4001, qualification: 'Bachelor Degree from recognized University', payScale: 'Level 6 (₹35,400 - ₹1,12,400)' }
    ],
    eligibilityCriteria: {
      education: 'Educational qualification for all posts is Bachelor degree from a recognized university or equivalent. For Delhi Police SI (Male), a valid Driving License for LMV (Motorcycle and Car) is mandatory on the date fixed for physical tests.',
      nationality: 'Citizen of India.',
      physicalStandards: 'Male: 170 cm height (165 cm for hill regions, 162.5 cm for ST). 100m race in 16 sec, 1.6 km in 6.5 mins, Long Jump 3.65m, High Jump 1.2m.'
    },
    ageRelaxation: [
      { category: 'OBC', relaxation: '3 Years' },
      { category: 'SC / ST', relaxation: '5 Years' }
    ],
    feeDetails: [
      { category: 'General / OBC Male', fee: '₹100/-' },
      { category: 'Women / SC / ST / ESM', fee: 'Nil' }
    ],
    howToApply: [
      'Log into ssc.gov.in using OTR credentials.',
      'Click on "Apply" under Sub-Inspector in Delhi Police and CAPFs Exam 2026.',
      'Fill up post preferences between Delhi Police, CISF, CRPF, BSF, ITBP, SSB.',
      'Submit payment of ₹100 and save application copy.'
    ],
    officialNotificationPdf: 'https://ssc.gov.in/api/attachment/uploads/masterData/noticeBoards/Notice_SI_Delhi_Police_CAPF_2026.pdf',
    officialApplyUrl: 'https://ssc.gov.in/',
    faqs: [
      {
        question: 'Is a driving license compulsory for Delhi Police Sub Inspector?',
        answer: 'Yes, for male candidates applying for Delhi Police SI, a valid LMV Driving License is required during physical tests.'
      }
    ],
    isFeatured: false,
    lastUpdated: '2026-08-19',
    sourceAuthorityName: 'Staff Selection Commission, New Delhi'
  },
  {
    id: 'job-12',
    slug: 'bpsc-cce-70-recruitment-2026',
    title: 'BPSC 70th Combined Competitive Examination 2026 – Apply Online for 1957 Posts',
    organization: 'Bihar Public Service Commission',
    orgAbbreviation: 'BPSC',
    orgType: 'State Govt',
    logoText: 'BPSC',
    logoBg: 'bg-emerald-800',
    totalVacancies: 1957,
    postNames: ['Sub-Divisional Officer', 'Deputy Superintendent of Police', 'Commercial Tax Officer', 'Revenue Officer'],
    qualifications: ['Graduate'],
    department: 'State PSC',
    state: ['Bihar'],
    status: 'Open',
    notificationDate: '2026-08-12',
    lastDateToApply: '2026-10-10',
    examDate: '2026-11-17',
    ageLimit: '20/21/22 to 37 years for Male / 40 years for Female (as on 01-08-2026)',
    minAge: 20,
    maxAge: 37,
    applicationFee: 'Gen/Other State: ₹600 / SC/ST/Female of Bihar/PwD: ₹150',
    salary: 'Level 7 to Level 9 (₹44,900 – ₹1,67,800)',
    salaryNum: 65000,
    selectionProcess: [
      'Preliminary Examination (Objective, 150 Marks with Negative Marking of 1/3rd)',
      'Main Written Examination (Descriptive, 900 Marks: General Hindi, GS-I, GS-II, Essay)',
      'Personality Test / Interview (120 Marks)',
      'Final Merit ranking'
    ],
    overview:
      'Bihar Public Service Commission (BPSC) has published the notification for the prestigious 70th Integrated Combined Competitive Examination (CCE) 2026. A record 1,957 administrative posts are open including Deputy Collector (SDO), Deputy Superintendent of Police (DSP), Block Panchayati Raj Officer, and Revenue Officers in Government of Bihar.',
    importantDates: [
      { event: 'Notification Released', date: '2026-08-12', isPassed: true },
      { event: 'Registration Portal Opens', date: '2026-08-20', isPassed: true },
      { event: 'Last Date to Apply Online', date: '2026-10-10', isPassed: false },
      { event: 'Preliminary Exam Date', date: '2026-11-17', isPassed: false }
    ],
    vacancyDetails: [
      { post: 'Bihar Administrative Service (SDO / Deputy Collector)', vacancies: 200, qualification: 'Graduation in any stream', payScale: 'Level 9 (₹53,100 - ₹1,67,800)' },
      { post: 'Bihar Police Service (DSP)', vacancies: 136, qualification: 'Graduation in any stream', payScale: 'Level 9 (₹53,100 - ₹1,67,800)' },
      { post: 'Commercial Tax Officer', vacancies: 168, qualification: 'Graduation in any stream', payScale: 'Level 7 (₹44,900 - ₹1,42,400)' },
      { post: 'Revenue Officer & Block Development Officer', vacancies: 1453, qualification: 'Graduation in any stream', payScale: 'Level 7 (₹44,900 - ₹1,42,400)' }
    ],
    eligibilityCriteria: {
      education: 'Graduation or equivalent degree from any recognized University.',
      nationality: 'Citizen of India (Candidates from all States can apply under Unreserved category).'
    },
    ageRelaxation: [
      { category: 'BC / EBC (Male & Female)', relaxation: '3 Years (up to 40 years)' },
      { category: 'SC / ST (Male & Female)', relaxation: '5 Years (up to 42 years)' },
      { category: 'General Female', relaxation: '3 Years (up to 40 years)' }
    ],
    feeDetails: [
      { category: 'General / OBC / Other States', fee: '₹600/-' },
      { category: 'SC / ST / Permanent Female of Bihar', fee: '₹150/-' }
    ],
    howToApply: [
      'Visit onlinebpsc.bihar.gov.in.',
      'Complete One Time Registration with personal and educational details.',
      'Upload Hindi & English signatures along with live webcam photograph.',
      'Pay fee online and submit BPSC 70th application form.'
    ],
    officialNotificationPdf: 'https://www.bpsc.bih.nic.in/Advt/NB-2026-70-CCE.pdf',
    officialApplyUrl: 'https://onlinebpsc.bihar.gov.in/',
    faqs: [
      {
        question: 'Can candidates from outside Bihar state apply for BPSC 70th?',
        answer: 'Yes, candidates from any state in India are fully eligible to apply under the General/Unreserved category.'
      }
    ],
    isFeatured: true,
    lastUpdated: '2026-08-22',
    sourceAuthorityName: 'Bihar Public Service Commission, 15 Jawaharlal Nehru Marg, Patna'
  },
  {
    id: 'job-13',
    slug: 'aiims-norcet-7-recruitment-2026',
    title: 'AIIMS Nursing Officer Recruitment (NORCET 7) 2026 – Apply Online for 3000+ Posts',
    organization: 'All India Institute of Medical Sciences (AIIMS)',
    orgAbbreviation: 'AIIMS',
    orgType: 'Central Govt',
    logoText: 'AIIMS',
    logoBg: 'bg-teal-700',
    totalVacancies: 3200,
    postNames: ['Nursing Officer'],
    qualifications: ['Diploma', 'Graduate', 'Medical/MBBS'],
    department: 'Medical',
    state: ['All India', 'Delhi'],
    status: 'Open',
    notificationDate: '2026-08-01',
    lastDateToApply: '2026-09-21',
    examDate: '2026-10-20',
    ageLimit: '18–30 years (as on closing date)',
    minAge: 18,
    maxAge: 30,
    applicationFee: 'Gen/OBC: ₹3000 / SC/ST/EWS: ₹2400 / PwD: Nil',
    salary: 'Level 7 (₹44,900 – ₹1,42,400) + Nursing Allowances (~₹72,000 Gross)',
    salaryNum: 72000,
    selectionProcess: [
      'NORCET Preliminary Stage-I Examination (Objective, 100 Marks)',
      'NORCET Mains Stage-II Examination (Objective Scenario-Based, 100 Marks)',
      'Document Verification & AIIMS Institute Allocation'
    ],
    overview:
      'AIIMS New Delhi has invited online applications for the Nursing Officer Recruitment Common Eligibility Test (NORCET 7) for direct recruitment to Nursing Officer Level-7 positions in AIIMS New Delhi, AIIMS Rishikesh, Bhopal, Jodhpur, Patna, and other central government hospitals across the country.',
    importantDates: [
      { event: 'Registration Portal Opens', date: '2026-08-01', isPassed: true },
      { event: 'Last Date of Registration', date: '2026-09-21', isPassed: false },
      { event: 'NORCET Stage-I Exam', date: '2026-10-20', isPassed: false },
      { event: 'NORCET Stage-II Exam', date: '2026-11-25', isPassed: false }
    ],
    vacancyDetails: [
      { post: 'Nursing Officer (AIIMS New Delhi & All India AIIMS Hospitals)', vacancies: 3200, qualification: 'B.Sc. (Hons.) Nursing / B.Sc. Nursing OR GNM with 2 years experience', payScale: 'Level 7 (₹44,900 - ₹1,42,400)' }
    ],
    eligibilityCriteria: {
      education: 'B.Sc. (Hons.) Nursing / B.Sc. Nursing from an Indian Nursing Council recognized Institute/University OR Diploma in General Nursing Midwifery (GNM) with 2 years experience in minimum 50 bedded hospital.',
      nationality: 'Citizen of India.'
    },
    ageRelaxation: [
      { category: 'SC / ST', relaxation: '5 Years' },
      { category: 'OBC', relaxation: '3 Years' }
    ],
    feeDetails: [
      { category: 'General / OBC', fee: '₹3000/-' },
      { category: 'SC / ST / EWS', fee: '₹2400/- (Refundable upon appearing in exam)' },
      { category: 'Persons with Disabilities', fee: 'Exempted' }
    ],
    howToApply: [
      'Visit aiimsexams.ac.in and click on "NORCET 7".',
      'Fill up registration and generate General Candidate ID.',
      'Upload thumb impression, signature, and photograph.',
      'Pay fee online and submit final application.'
    ],
    officialNotificationPdf: 'https://www.aiimsexams.ac.in/pdf/NORCET_7_Advt_2026.pdf',
    officialApplyUrl: 'https://www.aiimsexams.ac.in/',
    faqs: [
      {
        question: 'Is GNM diploma acceptable for AIIMS NORCET?',
        answer: 'Yes, GNM diploma holders are eligible provided they possess a minimum of 2 years experience in a 50-bedded hospital after acquiring educational qualification.'
      }
    ],
    isFeatured: false,
    lastUpdated: '2026-08-16',
    sourceAuthorityName: 'Examination Section, All India Institute of Medical Sciences, Ansari Nagar, New Delhi'
  },
  {
    id: 'job-14',
    slug: 'iocl-trade-apprentice-walkin-recruitment-2026',
    title: 'IOCL Technical & Trade Apprentice Recruitment 2026 – Direct Walk-in for 1603 Posts',
    organization: 'Indian Oil Corporation Limited (IOCL)',
    orgAbbreviation: 'IOCL',
    orgType: 'PSU',
    logoText: 'IOCL',
    logoBg: 'bg-amber-600',
    totalVacancies: 1603,
    postNames: ['Trade Apprentice', 'Technician Apprentice', 'Data Entry Operator Apprentice'],
    qualifications: ['10th Pass', '12th/10+2', 'ITI', 'Diploma', 'Graduate'],
    department: 'PSU',
    state: ['All India', 'Assam', 'Gujarat', 'West Bengal', 'Haryana'],
    status: 'Open',
    isWalkIn: true,
    notificationDate: '2026-08-18',
    lastDateToApply: '2026-09-29',
    ageLimit: '18–24 years (as on 31-08-2026)',
    minAge: 18,
    maxAge: 24,
    applicationFee: 'Nil (₹0 for all candidates)',
    salary: '₹10,500 – ₹15,500 monthly stipend as per Apprenticeship Act',
    salaryNum: 15500,
    selectionProcess: [
      'Direct Walk-in Document Scrutiny & Interview / Online Assessment',
      'Merit ranking derived from qualifying exam marks percentage',
      'Pre-Engagement Medical Examination'
    ],
    overview:
      'Indian Oil Corporation Limited (IOCL), the largest commercial enterprise in India, is conducting direct walk-in and fast-track engagement for 1,603 Trade and Technician Apprentices across Refineries Division (Guwahati, Barauni, Gujarat, Haldia, Mathura, Panipat, Digboi, Bongaigaon, Paradip). Zero application fee is charged from any candidate.',
    importantDates: [
      { event: 'Walk-in Notification Published', date: '2026-08-18', isPassed: true },
      { event: 'Registration & Walk-in Window', date: '2026-08-20 to 2026-09-29', isPassed: false }
    ],
    vacancyDetails: [
      { post: 'Technician Apprentice (Chemical / Mechanical / Electrical)', vacancies: 820, qualification: '3-year Diploma in respective engineering discipline with min 50% marks', payScale: 'Stipend ₹15,000 / month' },
      { post: 'Trade Apprentice (Fitter / Electrician / Electronic Mechanic)', vacancies: 540, qualification: 'Matric with 2-year ITI in relevant trade', payScale: 'Stipend ₹12,500 / month' },
      { post: 'Data Entry Operator / Accountant Apprentice', vacancies: 243, qualification: 'Class 12th or Graduate in any stream', payScale: 'Stipend ₹10,500 / month' }
    ],
    eligibilityCriteria: {
      education: 'Class 10th / 12th / ITI / Diploma / Degree depending upon the trade applied for from recognized Board or Institute.',
      nationality: 'Citizen of India.'
    },
    ageRelaxation: [
      { category: 'SC / ST', relaxation: '5 Years' },
      { category: 'OBC', relaxation: '3 Years' },
      { category: 'PwBD', relaxation: '10 Years' }
    ],
    feeDetails: [
      { category: 'All Categories', fee: '₹0 (Free / No Application Fee)' }
    ],
    howToApply: [
      'Register on the Apprenticeship portal (apprenticeshipindia.gov.in or nats.education.gov.in).',
      'Visit iocl.com/apprenticeships and submit online application.',
      'Report at the designated refinery human resources center for walk-in verification.'
    ],
    officialNotificationPdf: 'https://iocl.com/download/Apprentice_Notification_2026.pdf',
    officialApplyUrl: 'https://www.iocl.com/apprenticeships',
    faqs: [
      {
        question: 'Is there any application fee for IOCL Apprentice?',
        answer: 'No, application is 100% free for all students and candidates.'
      }
    ],
    isFeatured: false,
    lastUpdated: '2026-08-22',
    sourceAuthorityName: 'Indian Oil Corporation Limited, Refineries Division, New Delhi'
  },
  {
    id: 'job-15',
    slug: 'drdo-ceptam-11-recruitment-2026',
    title: 'DRDO CEPTAM-11 Recruitment 2026 – Apply Online for 1920 Posts',
    organization: 'Defence Research and Development Organisation (DRDO)',
    orgAbbreviation: 'DRDO',
    orgType: 'Defence',
    logoText: 'DRDO',
    logoBg: 'bg-blue-950',
    totalVacancies: 1920,
    postNames: ['Senior Technical Assistant-B', 'STA-B', 'Technician-A', 'Admin & Allied'],
    qualifications: ['10th Pass', 'ITI', 'Diploma', 'Graduate'],
    department: 'Defence/Police',
    state: ['All India', 'Delhi', 'Karnataka', 'Telangana'],
    status: 'Open',
    notificationDate: '2026-08-14',
    lastDateToApply: '2026-09-27',
    examDate: '2026-11-12',
    ageLimit: '18–28 years (as on closing date)',
    minAge: 18,
    maxAge: 28,
    applicationFee: 'Gen/OBC/EWS: ₹100 / Women/SC/ST/PwD/ESM: Nil',
    salary: 'STA-B: Level 6 (₹35,400 – ₹1,12,400) / Tech-A: Level 2 (₹19,900 – ₹63,200)',
    salaryNum: 48000,
    selectionProcess: [
      'Tier-I Computer Based Test (CBT - Screening)',
      'Tier-II Computer Based Test (Selection for STA-B) OR Trade/Skill Test for Technician-A',
      'Document Verification'
    ],
    overview:
      'Defence Research and Development Organisation (DRDO) through Centre for Personnel Talent Management (CEPTAM-11) has announced 1,920 openings for Senior Technical Assistant-B (STA-B) and Technician-A (Tech-A) in cutting-edge missile, radar, aeronautics, and electronic warfare laboratories.',
    importantDates: [
      { event: 'Notification Date', date: '2026-08-14', isPassed: true },
      { event: 'Application Starting Date', date: '2026-08-16', isPassed: true },
      { event: 'Closing Date to Apply Online', date: '2026-09-27', isPassed: false },
      { event: 'Tier-I CBT Examination', date: '2026-11-12', isPassed: false }
    ],
    vacancyDetails: [
      { post: 'Senior Technical Assistant-B (STA-B)', vacancies: 1075, qualification: 'B.Sc. Degree or 3-year Diploma in Engineering', payScale: 'Level 6 (₹35,400 - ₹1,12,400)' },
      { post: 'Technician-A (Tech-A)', vacancies: 845, qualification: 'Class 10th pass + ITI certificate in relevant trade', payScale: 'Level 2 (₹19,900 - ₹63,200)' }
    ],
    eligibilityCriteria: {
      education: 'For STA-B: Bachelor Degree in Science or 3-year Diploma in Engineering/Technology from AICTE recognized institution. For Tech-A: 10th pass and ITI in relevant trade.',
      nationality: 'Citizen of India.'
    },
    ageRelaxation: [
      { category: 'SC / ST', relaxation: '5 Years' },
      { category: 'OBC', relaxation: '3 Years' }
    ],
    feeDetails: [
      { category: 'General / OBC / EWS Male', fee: '₹100/-' },
      { category: 'Women / SC / ST / PwD / ESM', fee: 'Nil (₹0)' }
    ],
    howToApply: [
      'Go to drdo.gov.in and click on Careers -> CEPTAM Notice Board.',
      'Fill up the CEPTAM-11 application form with basic and qualification details.',
      'Upload photograph, signature, and 10th/ITI/Diploma certificates.',
      'Pay ₹100 online and download submission receipt.'
    ],
    officialNotificationPdf: 'https://www.drdo.gov.in/sites/default/files/ceptam_11_advt.pdf',
    officialApplyUrl: 'https://www.drdo.gov.in/',
    faqs: [
      {
        question: 'Is B.Tech eligible for DRDO CEPTAM STA-B?',
        answer: 'Candidates holding higher qualifications like B.Tech/M.Sc must possess the essential Diploma/B.Sc to be eligible; standalone B.Tech without Diploma is not allowed for STA-B.'
      }
    ],
    isFeatured: false,
    lastUpdated: '2026-08-21',
    sourceAuthorityName: 'Centre for Personnel Talent Management (CEPTAM), DRDO, Metcalfe House, Delhi'
  },
  {
    id: 'job-16',
    slug: 'rbi-grade-b-recruitment-2026',
    title: 'RBI Grade B Officers Recruitment 2026 – Apply Online for 291 Posts',
    organization: 'Reserve Bank of India',
    orgAbbreviation: 'RBI',
    orgType: 'Banking',
    logoText: 'RBI',
    logoBg: 'bg-emerald-950',
    totalVacancies: 291,
    postNames: ['Officers in Grade ‘B’ (General)', 'DEPR', 'DSIM'],
    qualifications: ['Graduate', 'Post-Graduate'],
    department: 'Bank',
    state: ['All India', 'Maharashtra'],
    status: 'Open',
    notificationDate: '2026-07-28',
    lastDateToApply: '2026-09-23',
    examDate: '2026-10-28',
    ageLimit: '21–30 years (as on 01-07-2026)',
    minAge: 21,
    maxAge: 30,
    applicationFee: 'Gen/OBC/EWS: ₹850 / SC/ST/PwBD: ₹100',
    salary: 'Starting basic pay of ₹55,200 p.m. with total initial monthly gross emoluments of ~₹1,16,914',
    salaryNum: 116914,
    selectionProcess: [
      'Phase-I Online Examination (Objective, 200 Marks)',
      'Phase-II Online Examination (Economic & Social Issues, English Writing, Finance & Management, 300 Marks)',
      'Phase-III Personal Interview (75 Marks)'
    ],
    overview:
      'The Reserve Bank of India Services Board invites applications for the recruitment of Officers in Grade "B" (Direct Recruit - DR) (General / DEPR / DSIM) Streams. As the country\'s central bank, RBI provides high prestige, policy-making exposure, executive benefits, and accommodation in central metros.',
    importantDates: [
      { event: 'Detailed Notification Available', date: '2026-07-28', isPassed: true },
      { event: 'Online Registration Closing Date', date: '2026-09-23', isPassed: false },
      { event: 'Phase-I Online Exam (General)', date: '2026-10-28', isPassed: false },
      { event: 'Phase-II Online Exam', date: '2026-12-02', isPassed: false }
    ],
    vacancyDetails: [
      { post: 'Officers in Grade B (General)', vacancies: 222, qualification: 'Graduation in any discipline with min 60% marks (50% for SC/ST/PwBD) or Master degree with 55%', payScale: '₹55,200 basic (Gross ~₹1,16,914)' },
      { post: 'Officers in Grade B (DEPR)', vacancies: 38, qualification: 'Master Degree in Economics / Econometrics / Finance with min 55% marks', payScale: '₹55,200 basic (Gross ~₹1,16,914)' },
      { post: 'Officers in Grade B (DSIM)', vacancies: 31, qualification: 'Master Degree in Statistics / Mathematical Statistics / Data Science with min 55%', payScale: '₹55,200 basic (Gross ~₹1,16,914)' }
    ],
    eligibilityCriteria: {
      education: 'Graduation in any discipline with minimum 60% marks (50% for SC/ST/PwBD) or equivalent CGPA. OR Post-Graduation with minimum 55% marks.',
      nationality: 'Citizen of India.'
    },
    ageRelaxation: [
      { category: 'SC / ST', relaxation: '5 Years' },
      { category: 'OBC', relaxation: '3 Years' },
      { category: 'Candidates possessing M.Phil/Ph.D', relaxation: '2 to 4 Years' }
    ],
    feeDetails: [
      { category: 'General / OBC / EWS', fee: '₹850/-' },
      { category: 'SC / ST / PwBD', fee: '₹100/-' }
    ],
    howToApply: [
      'Visit rbi.org.in and navigate to "Opportunities@RBI".',
      'Click on Current Vacancies -> Vacancies -> Direct Recruitment for the Posts of Officers in Grade B.',
      'Fill up online application and upload documents.',
      'Pay fee online and print registration acknowledgment.'
    ],
    officialNotificationPdf: 'https://rbidocs.rbi.org.in/rdocs/Content/PDFs/RBIGRADEB2026.pdf',
    officialApplyUrl: 'https://ibpsonline.ibps.in/rbisbjun26/',
    faqs: [
      {
        question: 'What is the limit on attempts for General category in RBI Grade B?',
        answer: 'Candidates belonging to unreserved/General category who have already appeared 6 times in Phase-I examination are not eligible.'
      }
    ],
    isFeatured: true,
    lastUpdated: '2026-08-15',
    sourceAuthorityName: 'Reserve Bank of India Services Board, Reserve Bank of India Building, Mumbai'
  }
];

export const ALL_JOBS = SEED_JOBS;
