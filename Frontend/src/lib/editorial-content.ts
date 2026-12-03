import { EditorialGuideData } from '@/components/EditorialGuideSection';
import { StateInfo } from '@/data/states-data';

const REVIEW_DATE = 'Updated December 2026';

export function getHomeEditorialGuide(totalJobs: number, totalVacancies: number): EditorialGuideData {
  return {
    eyebrow: '2026 Career & Sarkari Naukri Roadmap',
    mainHeading:
      'Your Complete Human-Verified Guide to Cracking Central & State Government Jobs in 2026',
    quickAnswerTitle: 'Quick Summary for Aspirants (At a Glance)',
    quickAnswer: `Right now, Sarkari Job Hub tracks ${totalJobs} verified recruitment drives representing ${totalVacancies.toLocaleString()} public sector openings across Central Ministries, Railways, Banking, SSC, UPSC, Defence, and State PSCs. Every listing links straight to the official recruitment authority and notification PDF so you can verify eligibility, age cutoffs, exam dates, and application fees in seconds without falling for fake links or pop-up clutter.`,
    lastReviewed: REVIEW_DATE,
    keywords: [
      'Latest Govt Jobs 2026',
      'Sarkari Naukri Updates',
      'Central & State PSC Notifications',
      'SSC CGL & CHSL 2026',
      'RRB Railway Recruitment',
      'Bank PO & Clerk Alerts',
      '10th & Graduate Govt Jobs'
    ],
    sections: [
      {
        heading: 'Why Students Struggle with Official Notifications — And How We Fix It',
        paragraphs: [
          'If you have ever downloaded a 65-page government recruitment PDF at midnight just to figure out whether your degree qualifies or whether your birth date falls inside the cutoff window, you already know how frustrating the job hunt can feel. Important details like category-wise vacancies, age relaxation rules, physical standards, and fee exemptions are often buried inside dense appendices written in legalistic language.',
          'At Sarkari Job Hub, real human editors read each original employment gazette, departmental circular, and public service commission notice line by line. Instead of copying vague snippets or pushing misleading clickbait headlines, we organize every active notification into clear tables: exact post names, pay scale level, minimum qualification, application start and closing dates, and unshortened links to the official registration portal.',
          'Our goal is straightforward: save your study hours for actual exam preparation while making sure you never miss an important form deadline, admit card window, or walk-in interview opportunity.'
        ],
        tip: 'Bookmark the official commission website after checking our summary, and always download a PDF copy of your submitted application form and fee receipt immediately after paying online.'
      },
      {
        heading: 'How to Choose the Right Government Exam Track for Your Qualification',
        paragraphs: [
          'One of the biggest mistakes first-time aspirants make is filling out twenty unrelated exam forms at once without noticing how closely certain syllabi overlap. Grouping your applications around two or three aligned exam families dramatically improves your selection odds because the core preparation compounds over time.',
          'If you have completed 10th Pass or 12th (Intermediate), focus your energy on high-volume foundational recruitments such as SSC Multi-Tasking Staff (MTS), SSC CHSL, India Post Gramin Dak Sevak (GDS), Railway Group D / NTPC Undergraduate posts, and State Police Constable drives. These exams emphasize fast arithmetic, basic reasoning, general awareness, and clean document readiness.',
          'For Graduates and final-year degree holders, the strongest overlap lies between SSC CGL, IBPS PO/Clerk, SBI PO, RRB NTPC Graduate posts, and your home state’s Public Service Commission Group 1 or Group 2 exams. Meanwhile, engineering, diploma, ITI, and medical graduates unlock specialized technical cadres in ISRO, DRDO, Maharatna PSUs, AIIMS NORCET, and Railway Junior Engineer or Assistant Loco Pilot tracks.'
        ],
        bullets: [
          '10th & 12th Pass Track: SSC CHSL, SSC MTS, Constable, India Post GDS, Agniveer, and Railway Apprentice drives.',
          'ITI & Diploma Track: RRB ALP & Technician, DRDO CEPTAM, IOCL Apprentices, and PSU Junior Engineer openings.',
          'Graduate & Post-Graduate Track: UPSC Civil Services, SSC CGL, IBPS/SBI Banking, RBI Grade B, and State PSC Services.',
          'Technical & Healthcare Track: ISRO Scientist/Engineer, PSU GATE recruitments, AIIMS Nursing Officer, and Medical Officers.'
        ]
      },
      {
        heading: 'Understanding 7th Pay Commission Salaries, Allowances, and Job Security',
        paragraphs: [
          'Beyond long-term career stability, government careers in India offer transparent, inflation-linked compensation structured under the 7th Central Pay Commission (CPC) Pay Matrix and matching State Pay Scales. Entry-level Group C clerical and constable positions generally begin between Pay Level 2 and Level 4, while graduate executive, banking officer, and sub-inspector roles start in Level 6 to Level 8.',
          'Remember that the basic pay printed in an official notification is only the starting floor of your monthly package. Regular full-time appointees also receive Dearness Allowance (DA), House Rent Allowance (HRA) based on city classification (X, Y, or Z), Transport Allowance (TA), medical coverage, and National Pension System (NPS) employer contributions. On the other hand, apprentices and short-term walk-in contract roles pay a consolidated monthly stipend without regular DA or pension benefits—which is why checking the exact employment type before applying matters so much.'
        ]
      },
      {
        heading: 'Smart Application Strategy: Avoiding Rejections During Document Verification',
        paragraphs: [
          'Every year, thousands of high-scoring candidates lose their seats at the final document verification stage—not because of exam scores, but because of avoidable form errors. Common pitfalls include uploading blurred passport photos without the required date stamp, mismatching parent initials against the Class 10th matriculation certificate, or submitting an expired OBC-NCL or EWS certificate issued outside the financial year specified in the notice.',
          'Before a major recruitment window opens, keep a single cloud folder containing clear scanned PDFs of your 10th mark sheet, qualifying degree or provisional certificate, Aadhaar/PAN ID, updated category/caste/EWS certificate, and recent white-background photographs. Doing this prep once lets you complete time-sensitive applications calmly in under fifteen minutes—well before server traffic slows down portals during the final 48 hours.'
        ]
      },
      {
        heading: 'Central vs. State Government Jobs: How Domicile and Language Rules Work',
        paragraphs: [
          'Central Government departments such as UPSC, SSC, Indian Railways, Public Sector Banks, DRDO, and ISRO accept applications from eligible Indian citizens across all 28 States and 8 Union Territories on equal footing. Category reservations (SC, ST, OBC-NCL, EWS, PwBD) apply uniformly under Central Government certificates.',
          'State Government notifications work differently. Most State PSCs (like TSPSC, APPSC, UPPSC, MPSC, BPSC, KPSC, and TNPSC) reserve 80% to 95% of vacancies for local domicile candidates and often require proof of schooling or regional language proficiency up to Class 10. Candidates from outside the state can still compete for open merit seats in many states, provided they apply under the General (Unreserved) category and satisfy any language test requirements.'
        ]
      }
    ],
    checklistTitle: '5-Minute Pre-Apply Verification Checklist for Every Student',
    checklist: [
      'Confirm the cutoff date for minimum and maximum age limits in the official PDF.',
      'Verify that your final result was declared on or before the closing date if final-year students are restricted.',
      'Keep OBC-NCL / EWS / SC / ST certificates valid for the exact financial year stated by the board.',
      'Check photo background, file size (KB), and signature ink rules before uploading.',
      'Pay application fees only through the official .gov.in or .nic.in recruitment payment gateway.',
      'Save the submitted confirmation PDF and payment transaction ID until the final merit list is published.'
    ],
    faqs: [
      {
        question: 'Is Sarkari Job Hub an official government website?',
        answer:
          'No. Sarkari Job Hub is an independent educational and career guidance portal. We simplify publicly released Central and State government recruitment notices and link directly to official .gov.in, .nic.in, and PSU portals so candidates can apply safely.'
      },
      {
        question: 'Do I have to pay any fee to browse notifications or download guides here?',
        answer:
          'Never. Every job summary, eligibility breakdown, exam guide, and official PDF link on our portal is 100% free. Only official recruiting authorities collect statutory exam fees on their own authorized websites.'
      },
      {
        question: 'Can final-year college students apply for graduate-level government jobs?',
        answer:
          'It depends on the recruiting body. Exams like UPSC CSE and SSC CGL often let final-year students sit for prelims if they produce their final mark sheet before a specified cutoff date, whereas many State PSCs and PSU drives strictly require degree completion on or before the last date of online registration.'
      },
      {
        question: 'How often are recruitment deadlines and statuses updated?',
        answer:
          'Our editorial desk checks official commission websites, corrigenda, and date-extension notices regularly so application closing dates, exam schedules, and status tags remain accurate and transparent.'
      },
      {
        question: 'Which government exams are best for beginners starting preparation in 2026?',
        answer:
          'Beginners with a Class 12 or Graduate qualification usually build momentum fastest with SSC CHSL, SSC CGL, IBPS Clerk, and RRB NTPC because their syllabi share core Quantitative Aptitude, Reasoning, English, and General Awareness fundamentals.'
      }
    ]
  };
}

export function getGovtJobsEditorialGuide(totalJobs: number): EditorialGuideData {
  return {
    eyebrow: 'Active Sarkari Recruitment Guide',
    mainHeading: 'How to Filter, Prioritize, and Apply for Active Government Jobs in 2026',
    quickAnswerTitle: 'Direct Answer: Active Openings Snapshot',
    quickAnswer: `This hub currently lists ${totalJobs} active Central and State government recruitment notifications accepting applications or scheduled for upcoming exams. Filter by qualification, department, or keyword above, check your age eligibility against the official cutoff date, and submit forms early to avoid last-day portal congestion.`,
    lastReviewed: REVIEW_DATE,
    keywords: [
      'Apply Online Govt Jobs',
      'Active Sarkari Bharti 2026',
      'Central Govt Vacancies Open',
      'Official Notification PDF',
      'Govt Job Eligibility & Age Limit',
      'Last Date Alerts'
    ],
    sections: [
      {
        heading: 'How to Evaluate an Active Government Job Notification in Under Two Minutes',
        paragraphs: [
          'When multiple major notifications go live during the same month, reading every full-length gazette from top to bottom wastes hours you could spend practicing mock tests. A smarter habit is to run a quick four-point filter on each listing: educational qualification match, age cutoff window, domicile or language requirement, and exam timeline.',
          'Start by checking whether your degree or diploma matches the exact specialization listed in the vacancy table. Some technical notifications ask specifically for a full-time AICTE-approved degree or trade certificate rather than equivalent distance programs. Next, verify the age calculation reference date—for example, whether age is counted as of 1 January, 1 July, or the closing date of the application form.',
          'Finally, inspect the selection process stages. Knowing upfront whether a recruitment involves a Computer Based Test (CBT), a descriptive paper, physical efficiency measurements (PET/PMT), or a skill/typing test helps you decide honestly whether the role fits your current readiness.'
        ],
        tip: 'Never wait until the final 48 hours before the closing date. National recruitment servers like SSC, IBPS, and State PSC portals frequently slow down under heavy traffic on deadline day.'
      },
      {
        heading: 'Understanding Fee Exemptions, Concessions, and Safe Online Payments',
        paragraphs: [
          'Most Central Government exams offer significant fee relief or complete exemptions for Women candidates, SC/ST applicants, Persons with Benchmark Disabilities (PwBD), and Ex-Servicemen. For instance, UPSC and SSC waive application fees entirely for female, SC, ST, and PwBD candidates while charging nominal fees (often ₹100) for General and OBC male candidates.',
          'Banking and State Police boards generally charge slightly higher processing fees—ranging from ₹400 to ₹850 depending on category—to cover multi-center CBT infrastructure. Always confirm that your browser address bar shows the official commission domain before entering UPI, Net Banking, or card credentials, and verify that your payment status reads "Success" in your candidate dashboard rather than stopping at a bank SMS alone.'
        ],
        bullets: [
          'Double-check whether your payment transaction updated inside the official application portal.',
          'Do not submit duplicate forms with different email IDs unless the official notice explicitly permits correction via fresh registration.',
          'Use the official correction window (if provided) carefully—many boards allow only one edit pass and charge a small modification fee.'
        ]
      },
      {
        heading: 'Preparing Parallelly for Common Syllabus Pillars Across Active Exams',
        paragraphs: [
          'Notice how almost every active non-technical recruitment on this page tests four recurring skill pillars: Quantitative Aptitude, General Intelligence & Reasoning, English or Regional Language Comprehension, and General Awareness with Current Affairs. Building daily mastery over these core topics unlocks eligibility across SSC, Railways, Banking, and State clerical exams simultaneously.',
          'Set aside 60 minutes daily for previous-year question papers from the exact board you are targeting. Analyzing real past papers teaches you question difficulty, sectional time limits, and negative-marking risk far better than passive textbook reading.'
        ]
      },
      {
        heading: 'Tracking Exam Calendars, Admit Cards, and Corrigendum Notices',
        paragraphs: [
          'Publishing an initial recruitment notification is only step one in the public hiring lifecycle. Recruiting authorities frequently release corrigenda extending application deadlines, clarifying equivalent qualifications, or revising category-wise vacancy tallies before exams begin.',
          'Once you submit an application, record your Registration Number, Roll Number, registered mobile number, and email ID in a dedicated notebook or password manager. Checking the official portal once a week ensures you download your admit card on day one and catch any exam city intimation slips early enough to arrange travel cleanly.'
        ]
      }
    ],
    checklistTitle: 'Smart Checklist Before You Click "Apply Online"',
    checklist: [
      'Read the official PDF notice for post codes and zone/cadre preference rules.',
      'Verify exact photo dimensions, white background, and signature clarity.',
      'Confirm category certificate format matches Central or State annexure guidelines.',
      'Check exam city choices early—many boards allocate centers on a first-apply basis.',
      'Test your login credentials on the commission OTR (One-Time Registration) portal.',
      'Archive the final submitted application PDF for document verification day.'
    ],
    faqs: [
      {
        question: 'Can I apply for multiple government notifications at the same time?',
        answer:
          'Yes. There is no restriction on applying for multiple Central or State recruitments simultaneously, as long as you meet each post’s eligibility criteria and their exam dates do not clash.'
      },
      {
        question: 'What happens if my application fee is deducted but shows pending on the portal?',
        answer:
          'Wait 24 to 48 hours for automated bank reconciliation or click the portal’s "Verify Payment / Reconcile" button before paying a second time. Keep your bank UTR/transaction reference safe.'
      },
      {
        question: 'Are jobs shown as "Open" still accepting applications today?',
        answer:
          'Listings tagged Open are indexed from active recruitment cycles. Always verify the exact "Last Date to Apply" timestamp (often 5:00 PM or 11:59 PM on the closing day) directly on the official portal before starting.'
      },
      {
        question: 'What is One-Time Registration (OTR) used by UPSC, SSC, and State PSCs?',
        answer:
          'OTR stores your permanent personal details, Aadhaar verification, and educational records once so future applications take only a few clicks and reduce typing errors.'
      }
    ]
  };
}

export function getWalkInEditorialGuide(): EditorialGuideData {
  return {
    eyebrow: 'Direct Selection & Apprenticeship Guide',
    mainHeading:
      'Walk-in Interview Govt Jobs & PSU Apprenticeships 2026: Complete Playbook to Get Selected',
    quickAnswerTitle: 'Direct Answer: How Walk-in & Apprentice Hiring Works',
    quickAnswer:
      'Government walk-in interviews and PSU apprenticeship drives offer direct entry into respected public organizations—such as IOCL, CSIR labs, AIIMS, DRDO units, and state medical/engineering bodies—without waiting months for multi-tier written exams. Selection relies on original document verification, academic or trade merit, and a focused technical or HR interview.',
    lastReviewed: REVIEW_DATE,
    keywords: [
      'Walk-in Govt Jobs 2026',
      'Direct Interview Recruitment',
      'PSU Apprentice Vacancies',
      'No Written Exam Sarkari Job',
      'ITI & Diploma Walk-in',
      'Contractual Research & Hospital Jobs'
    ],
    sections: [
      {
        heading: 'Why Walk-in Interviews and Apprenticeships Are High-Value Stepping Stones',
        paragraphs: [
          'While national competitive exams like UPSC or SSC CGL involve 8 to 18 months from notification to joining letter, public sector enterprises, autonomous research institutes, medical colleges, and project divisions regularly hire skilled candidates through walk-in interviews and structured apprenticeship programs within just a few weeks.',
          'Apprenticeship engagements under the Apprentices Act, 1961 (often managed through the NAPS or NATS portals) give fresh ITI, Diploma, and Graduate students one year of hands-on industrial or laboratory experience inside top PSUs like IOCL, ONGC, BHEL, and HAL. Besides earning a steady monthly stipend, completing a recognized PSU apprenticeship frequently grants preference or extra weightage in future permanent technician and junior executive recruitments.',
          'Similarly, walk-in contractual roles for Junior Research Fellows (JRF), Project Engineers, Staff Nurses, and Technical Assistants allow candidates to work on funded national projects while preparing for permanent Class-I or Class-II examinations.'
        ],
        tip: 'For PSU apprenticeships, complete your profile verification on the official NATS (for Graduates/Diploma) or NAPS (for ITI/Trade) government portal BEFORE attending the walk-in or applying.'
      },
      {
        heading: 'Exact Documents You Must Carry to a Government Walk-in Venue',
        paragraphs: [
          'Unlike online written exams where documents are checked months later, walk-in recruitment venues verify your original papers at the registration desk on the same morning. Missing even a single self-attested photocopy or failing to carry an original mark sheet can lead to immediate disqualification before you ever reach the interview panel.',
          'Arrive at least 60 minutes before the reporting time printed on the notification. Public venues routinely close entry gates sharply at 10:00 AM or 11:00 AM once token numbers are distributed. Dress neatly in formal attire, carry two black/blue ballpoint pens, and keep your documents arranged cleanly inside a transparent folder in the exact order listed in the notice.'
        ],
        bullets: [
          'Duly filled printed Application Bio-Data form (if attached in the official PDF annexure).',
          'Original + 2 self-attested sets of Class 10th, 12th, ITI/Diploma/Degree mark sheets and certificates.',
          'Valid Government Photo ID (Aadhaar Card, PAN, Passport, or Voter ID) plus 4 recent passport photographs.',
          'Caste / Category / EWS / PwBD certificate in prescribed Central/State format (if claiming reservation or age relaxation).',
          'Experience certificates, NOC (if currently employed in a Govt/PSU unit), and NATS/NAPS registration printout where applicable.'
        ]
      },
      {
        heading: 'How to Answer Government Interview Panels Confidently',
        paragraphs: [
          'Walk-in panels typically consist of two to four senior technical officers, professors, or HR managers. Their questions are practical and grounded in real workplace tasks rather than trick riddles. Expect focused questions on your core trade or graduation subjects, your final-year project, safety procedures, and why you want to contribute to that specific institute or plant.',
          'Keep your answers clear, honest, and concise. If you do not know a technical detail, politely admit it instead of guessing—government technical panels value accuracy and integrity far more than bluster. Also prepare a crisp 60-second introduction covering your qualification, key practical skill or internship, and readiness to join immediately.'
        ]
      }
    ],
    checklistTitle: 'Walk-in Interview Morning Readiness Checklist',
    checklist: [
      'Confirm venue address, reporting time window, and gate entry instructions from the official PDF.',
      'Print and fill out the prescribed application proforma cleanly in block letters.',
      'Carry all original academic, identity, and category certificates plus two self-attested photocopy sets.',
      'Verify whether prior online registration on NATS/NAPS or Google/portal form is mandatory before walk-in.',
      'Prepare a 1-minute self-introduction and revise core fundamentals of your qualifying subject.',
      'Budget extra travel time to reach the reporting hall 45–60 minutes early.'
    ],
    faqs: [
      {
        question: 'Do walk-in government jobs convert into permanent posts automatically?',
        answer:
          'No. Contractual walk-in engagements and apprenticeships are strictly tenure-bound (typically 1 to 3 years) and do not confer automatic permanent regularization. However, the PSU/institute experience certificate is valuable for future permanent openings.'
      },
      {
        question: 'Is there an application fee for walk-in interviews or PSU apprenticeships?',
        answer:
          'Most PSU apprenticeships and research walk-in interviews charge zero application fee. Always double-check the official notification PDF and never pay cash to any agent outside a venue.'
      },
      {
        question: 'Can candidates from other states attend a walk-in interview?',
        answer:
          'Central PSUs, CSIR laboratories, AIIMS units, and IIT/NIT projects generally welcome candidates from any Indian state unless the notice explicitly specifies local domicile or regional apprenticeship preference.'
      },
      {
        question: 'What if the crowd at a walk-in venue is very large?',
        answer:
          'When turnout exceeds panel capacity, institutes commonly conduct a quick 30-minute objective screening test or shortlist candidates based on qualifying degree percentage before holding interviews.'
      }
    ]
  };
}

export function getStatesDirectoryEditorialGuide(): EditorialGuideData {
  return {
    eyebrow: 'Pan-India State PSC Career Guide',
    mainHeading:
      'State Government Jobs Across 28 States & 8 UTs: Commissions, Domicile Rules & Smart Strategy',
    quickAnswerTitle: 'Direct Answer: Understanding State Govt Hiring in India',
    quickAnswer:
      'Every Indian state and union territory recruits administrative officers, police personnel, teachers, engineers, and clerical staff through its State Public Service Commission (like TSPSC, APPSC, UPPSC, MPSC, BPSC, KPSC, TNPSC) and specialized Police/Selection boards. While 80–95% of state seats prioritize local domicile candidates, open-merit seats in several large states remain accessible to applicants nationwide.',
    lastReviewed: REVIEW_DATE,
    keywords: [
      'State Govt Jobs 2026',
      'All 28 States PSC Portals',
      'TSPSC & APPSC Notifications',
      'UPPSC & BPSC Vacancies',
      'MPSC, KPSC & TNPSC Jobs',
      'State Domicile & Quota Rules'
    ],
    sections: [
      {
        heading: 'How State Public Service Commissions Complement Central Exams',
        paragraphs: [
          'Many aspirants spend years focusing exclusively on UPSC or SSC while overlooking State Public Service Commission (PSC) and State Staff Selection Board drives that recruit for high-impact roles right in their home region. State Group 1 and Group 2 services appoint Deputy Collectors, DSPs, Commercial Tax Officers, Municipal Commissioners, and Sub-Registrars with strong administrative authority and lower relocation stress.',
          'At the Group C and uniformed services level, State Police Recruitment Boards, State Teacher Eligibility / Selection drives (DSC/TET/TRT), Revenue Talathi/Patwari exams, and District Court clerkships regularly announce thousands of vacancies in a single notification cycle.'
        ],
        tip: 'Compare your state PSC prelims syllabus with UPSC or SSC. You will often find 60–70% overlap in Indian Polity, Economy, Modern History, Geography, and Reasoning—meaning you only need to add state-specific history, schemes, and regional language prep.'
      },
      {
        heading: 'Local Domicile, Language Tests, and Other-State Eligibility Explained',
        paragraphs: [
          'Before applying to a state notification outside your home state, check three decisive rules in the official gazette: domicile residency period, Class 10th regional language requirement, and reservation portability. For example, states such as Telangana and Andhra Pradesh enforce local-area study rules (typically 4 to 7 years of schooling in the state/zone) reserving the vast majority of posts for local candidates, while allowing non-locals to compete strictly inside the small open quota.',
          'Meanwhile, Hindi-belt commissions such as UPPSC, BPSC, MPPSC, and RPSC generally allow candidates from any Indian state to apply under the General (Unreserved) category without requiring state domicile—though state-level SC/ST/OBC/EWS reservation benefits remain exclusively reserved for residents holding valid state-issued certificates.'
        ]
      },
      {
        heading: 'Avoiding Fake State Recruitment Portals & Mirror Domains',
        paragraphs: [
          'Whenever a mega State Police or Group-IV notification drops, lookalike websites with confusing URLs often pop up in search results. Remember that authentic Indian State PSC portals always end in .gov.in or .nic.in (such as tspsc.gov.in, psc.ap.gov.in, mpsc.gov.in, uppsc.up.nic.in, and tnpsc.gov.in). Always verify the domain before logging into your One-Time Registration account.'
        ]
      }
    ],
    checklistTitle: 'State PSC Application Readiness Checklist',
    checklist: [
      'Complete One-Time Profile / OTR registration on your State PSC portal well before notification day.',
      'Keep consecutive study certificates (Class 1 to 10/12) or residence certificate ready for local status proof.',
      'Verify whether your state requires a qualifying regional language paper in Prelims or Mains.',
      'Check caste/non-creamy-layer certificate validity issued by your state Tahsildar/MRO.',
      'Verify physical height/chest/running benchmarks if applying for State Police or Excise roles.',
      'Track regional employment newspapers alongside official PSC press notes.'
    ],
    faqs: [
      {
        question: 'Can I hold jobs or appear in multiple State PSC exams simultaneously?',
        answer:
          'Yes, you may appear in any State PSC examination for which you satisfy the open-merit age, education, and language criteria, provided exam dates do not overlap.'
      },
      {
        question: 'Does my Central OBC/SC/ST certificate give reservation in another state?',
        answer:
          'No. Caste reservation benefits in State Government jobs are strictly limited to communities recognized within that specific state and backed by a certificate issued by that state’s competent authority.'
      },
      {
        question: 'Which state PSCs conduct exams regularly every year?',
        answer:
          'UPPSC, BPSC, MPSC, RPSC, KPSC, TNPSC, and Kerala PSC maintain active annual or recurring recruitment calendars across civil services, engineering, and clerical cadres.'
      }
    ]
  };
}

export function getStateEditorialGuide(
  stateName: string,
  stateMeta?: StateInfo,
  localJobsCount: number = 0
): EditorialGuideData {
  const psc = stateMeta?.pscName || `${stateName} PSC`;
  const pscFull = stateMeta?.pscFullName || `${stateName} Public Service Commission`;
  const capital = stateMeta?.capital || stateName;
  const keyExams =
    stateMeta?.keyRecruitments?.join(', ') ||
    `${stateName} Civil Services, Police Recruitment, Teacher Selection, and Clerical Cadres`;

  return {
    eyebrow: `${stateName} Government Recruitment Guide`,
    mainHeading: `How to Get a Government Job in ${stateName} (2026): ${psc} Exams, Domicile Rules & Prep Plan`,
    quickAnswerTitle: `Direct Answer: ${stateName} Govt Jobs Overview`,
    quickAnswer:
      localJobsCount > 0
        ? `${stateName} currently has ${localJobsCount} state-specific recruitment listing(s) tracked here alongside nationwide Central Government openings accessible from ${capital} and every district of ${stateName}. Major state hiring is conducted through ${pscFull} (${psc}) covering roles such as ${keyExams}.`
        : `While there are currently no open state-cadre listings specifically added for ${stateName} in this cycle, residents of ${stateName} can actively prepare for ${pscFull} (${psc}) notifications (${keyExams}) as well as all All-India Central Government openings (SSC, UPSC, Railways, Banking) available across ${stateName}.`,
    lastReviewed: REVIEW_DATE,
    keywords: [
      `${stateName} Govt Jobs 2026`,
      `${psc} Notification`,
      `${stateName} Police & Teacher Bharti`,
      `${capital} Sarkari Naukri`,
      `${stateName} Domicile Rules`,
      `${psc} Syllabus & Eligibility`
    ],
    sections: [
      {
        heading: `Major Recruiting Authorities & Flagship Exams in ${stateName}`,
        paragraphs: [
          `Government career aspirants in ${stateName} look primarily toward ${pscFull} (${psc}), headquartered around ${capital}, alongside specialized state selection boards for uniformed services, school education, health, and district courts. Across recent recruitment cycles, high-volume hiring in ${stateName} has centered around ${keyExams}.`,
          `Unlike private-sector hiring concentrated only in metro hubs, ${stateName} public sector vacancies offer postings across district headquarters, revenue divisions, tehsils/mandals, and state secretariats—making them especially sought after for work-life stability and structured career growth.`
        ],
        tip: stateMeta?.pscWebsite
          ? `Create your candidate OTR profile early on ${stateMeta.pscWebsite} so your documents and academic history are verified before the next major ${psc} notification drops.`
          : `Bookmark the official ${psc} portal and verify press releases weekly during peak notification months.`
      },
      {
        heading: `${stateName} Domicile, Local Quota & Language Guidelines`,
        paragraphs: [
          `Whenever a ${stateName} state-cadre notification is published, carefully inspect the local status and domicile clauses in the eligibility section. State governments commonly require either continuous schooling within ${stateName} (often 4 to 7 years up to Class 10 or 12) or a valid State Domicile / Residence Certificate issued by the local revenue authority.`,
          `In addition, check whether the post includes a qualifying regional language paper or requires reading/writing proficiency up to matriculation level. Non-resident applicants may still qualify for open-merit unreserved seats depending on specific board rules, whereas ${stateName} state reservation categories (SC, ST, OBC/BC, EWS) require certificates issued strictly by competent authorities within ${stateName}.`
        ],
        bullets: [
          `Flagship Focus Areas: ${keyExams}.`,
          `Official Commission Portal: ${stateMeta?.pscWebsite || 'Verify .gov.in state portal'}.`,
          `Administrative Region: ${stateMeta?.region || 'India'} Zone • Capital: ${capital}.`,
          `Parallel Opportunity: Residents of ${stateName} are 100% eligible for Central SSC, UPSC, Railway (RRB), and Banking exams with exam centers inside ${stateName}.`
        ]
      },
      {
        heading: `90-Day Preparation Blueprint for ${stateName} Aspirants`,
        paragraphs: [
          `Whether you are targeting ${psc} Group services, state police constable/SI, or departmental clerical posts, splitting your daily study routine into two halves yields strong results. Dedicate 60% of your time to universal aptitude subjects—General Studies, Polity, Economy, Reasoning, and Arithmetic—which apply equally to Central SSC/Railway exams.`,
          `Invest the remaining 40% in ${stateName}-specific preparation: state geography, regional history and culture, flagship state welfare schemes, state budget highlights, and previous-year question papers conducted by ${psc}. Solving at least 10 past papers under timed conditions exposes recurring question patterns that generic national guides often miss.`
        ]
      }
    ],
    checklistTitle: `${stateName} Candidate Document & Portal Checklist`,
    checklist: [
      `Active One-Time Registration (OTR) ID on ${psc} official website.`,
      `Original Class 10th, 12th, and Graduation mark sheets plus transfer/study certificates.`,
      `${stateName} Domicile / Local Residence & Caste/EWS certificate (updated format).`,
      'Valid Aadhaar Card matching name and date of birth on matriculation certificate.',
      'Regional language proficiency proof (if mandated in notification PDF).',
      'Passport photographs and clean black-ink signature scans ready for upload.'
    ],
    faqs: [
      {
        question: `Which official website publishes ${stateName} PSC government job notifications?`,
        answer: stateMeta?.pscWebsite
          ? `Official state commission updates for ${stateName} are published on ${stateMeta.pscWebsite} (${pscFull}). Always verify dates and download the official PDF from that portal.`
          : `Always verify official notifications on the official .gov.in or .nic.in recruitment portal of ${stateName}.`
      },
      {
        question: `Can candidates from other states apply for ${stateName} government jobs?`,
        answer: `In many states, other-state candidates can apply under the Unreserved (General) open category if the notification does not restrict applications exclusively to local domiciles and if the applicant satisfies any regional language test.`
      },
      {
        question: `What Central Government jobs can candidates from ${stateName} apply for?`,
        answer: `Residents of ${stateName} are eligible for every All-India Central Government recruitment including UPSC, SSC CGL/CHSL/GD, RRB NTPC/ALP, IBPS/SBI Bank exams, India Post GDS, DRDO, and ISRO—with CBT exam centers hosted right inside major cities of ${stateName}.`
      }
    ]
  };
}

export function getDepartmentsDirectoryEditorialGuide(totalDepts: number): EditorialGuideData {
  return {
    eyebrow: 'Central & Sectoral Recruitment Directory',
    mainHeading:
      'Government Jobs by Department & Ministry 2026: Choosing the Best Public Sector Career Path',
    quickAnswerTitle: 'Direct Answer: Exploring Sector-Wise Govt Careers',
    quickAnswer: `Sarkari Job Hub organizes active notifications across ${totalDepts} major public hiring sectors—including Indian Railways (RRB), Public Sector Banks (IBPS/SBI/RBI), SSC, UPSC, Defence & Police, PSUs, State PSCs, Teaching, and Medical cadres—so you can focus on departments aligned with your qualification, lifestyle, and promotion goals.`,
    lastReviewed: REVIEW_DATE,
    keywords: [
      'Central Govt Jobs by Department',
      'Ministry & PSU Recruitments 2026',
      'Railway vs Banking vs SSC',
      'Defence & Police Career Paths',
      'Govt Teaching & Medical Jobs'
    ],
    sections: [
      {
        heading: 'Comparing India’s Top Public Hiring Sectors Before You Commit',
        paragraphs: [
          'Not every government job offers the same work environment, transfer frequency, or promotion speed. Choosing a department deliberately helps you stay motivated through tough preparation months. For example, SSC CGL and Central Secretariat roles offer predictable urban office hours and strong work-life balance, while State Police and Defence services suit candidates passionate about uniformed leadership, field operations, and fitness.',
          'Banking (SBI, IBPS, RBI) stands out for fast recruitment cycles—often completing prelims, mains, and final allotment within six months—alongside attractive loan concessions and rapid officer promotions. Indian Railways (RRB NTPC, ALP, Technician, Group D) remains one of the largest employers globally, offering travel passes, railway quarters, and comprehensive medical facilities for employees and families.'
        ],
        tip: 'Pick one primary department track and one secondary backup track with overlapping subjects instead of chasing every unrelated recruitment notice.'
      },
      {
        heading: 'Technical, Teaching & Healthcare Departments: Specialized High-Demand Tracks',
        paragraphs: [
          'Specialized departments frequently have lower applicant-to-vacancy ratios than general clerical exams because eligibility is restricted to specific degrees or diplomas. Engineering graduates and diploma holders can target ISRO, DRDO, IOCL, NTPC, and RRB Technical posts; nursing and medical graduates can prioritize AIIMS NORCET and State Health Missions; and B.Ed / CTET-qualified educators enjoy dedicated vacancies across KVS, NVS, DSSSB, and State DSC drives.',
          'Meanwhile, India Post Gramin Dak Sevak (GDS) and autonomous scientific bodies offer accessible entry points without traditional multi-year interview wait times. Grouping departments by qualification and preparation overlap—such as pairing SSC with Railways, or IBPS Banking with Insurance (LIC/NIACL)—gives you multiple scoring shots every year from a single disciplined study foundation.'
        ]
      },
      {
        heading: 'How to Evaluate Work-Life Balance, Postings & Promotion Speed Across Ministries',
        paragraphs: [
          'Before committing two years to a single recruitment pipeline, talk to serving employees or read official cadre allocation rules carefully. Central Secretariat (CSS) and Income Tax / Excise inspector roles recruited via SSC CGL offer strong metro postings and predictable weekday schedules, whereas Railway Operations, Defence Civilians, and State Police roles involve shift rotations, field tours, or uniformed discipline.',
          'Also compare promotion speed: Public Sector Banks often allow capable officers to clear fast-track internal exams within 3 to 4 years, while State PSC administrative officers enjoy respected district-level authority right from early postings. Picking a sector aligned with your personality keeps burnout low and consistency high.'
        ]
      }
    ],
    checklistTitle: 'How to Select Your Ideal Govt Department',
    checklist: [
      'Match your highest completed degree or trade certificate to department eligibility rules.',
      'Compare posting geography: All-India transferable (Banking/Railways) vs. Home-State (State PSC).',
      'Review exam frequency and average time from application to joining letter.',
      'Check physical/medical vision standards upfront for Railways ALP, Defence, and Police.',
      'Download two past question papers from your chosen department before buying study material.'
    ],
    faqs: [
      {
        question: 'Which government department recruits the highest number of freshers?',
        answer:
          'Indian Railways (RRB), Staff Selection Commission (SSC), State Police Boards, and Public Sector Banks (IBPS/SBI) consistently publish the largest volume of entry-level vacancies for freshers.'
      },
      {
        question: 'Which department finishes the selection process fastest?',
        answer:
          'Public Sector Banking exams (IBPS Clerk, IBPS PO, SBI Clerk) and certain PSU/walk-in technical recruitments generally complete selection within 4 to 7 months.'
      }
    ]
  };
}

export function getDepartmentEditorialGuide(deptName: string, jobsCount: number): EditorialGuideData {
  return {
    eyebrow: `${deptName} Sector Career Guide`,
    mainHeading: `${deptName} Recruitment 2026: Exam Pattern, Salary, Career Growth & Preparation Strategy`,
    quickAnswerTitle: `Direct Answer: ${deptName} Hiring Summary`,
    quickAnswer: `There are currently ${jobsCount} verified ${deptName} notification(s) indexed in this hub. ${deptName} recruitments follow standardized national or state selection pipelines—typically combining online screening tests, skill or physical stages (where applicable), and strict document verification—with direct official application portals.`,
    lastReviewed: REVIEW_DATE,
    keywords: [
      `${deptName} Jobs 2026`,
      `${deptName} Official Notification`,
      `${deptName} Eligibility & Syllabus`,
      `${deptName} Salary & Perks`,
      `${deptName} Apply Online`
    ],
    sections: [
      {
        heading: `Why Aspirants Target ${deptName} Careers in India`,
        paragraphs: [
          `Securing a position inside the ${deptName} sector offers structured pay progression, transparent promotion policies, and long-term career dignity. Depending on the post level, appointees enjoy 7th Pay Commission or industry-standard PSU/banking allowances, medical benefits, paid leave, and retirement security.`,
          `Because ${deptName} exams attract disciplined competition across India, clear planning beats random studying. Start by reviewing the active notifications listed above to understand exact post codes, vacancy distribution across categories, and qualification nuances before building your weekly study timetable.`
        ],
        tip: `Solve at least 5 years of official ${deptName} previous question papers before taking full-length mock tests so you calibrate your speed to the real exam pattern.`
      },
      {
        heading: `Typical Selection Stages & Scoring Strategy for ${deptName}`,
        paragraphs: [
          `Most ${deptName} recruitments screen candidates through a Computer Based Test (CBT) or OMR objective exam testing core aptitude, reasoning, language comprehension, and domain or general awareness. Higher executive cadres or specialized technical roles may add a Mains descriptive paper, structured interview, or practical skill/physical test.`,
          `Because almost all modern ${deptName} exams apply negative marking (commonly 0.25 or 0.33 marks per wrong answer), accuracy matters just as much as attempt count. Train yourself during practice mocks to skip time-trap questions in under 30 seconds and lock in high-confidence marks first.`
        ],
        bullets: [
          `Always check post-specific qualification clauses inside each ${deptName} notification PDF.`,
          'Verify whether sectional cutoffs apply (common in Banking) or only overall merit cutoffs apply (common in SSC/Railways).',
          'Prepare normalized score strategy: minimize careless errors on easy questions.'
        ]
      },
      {
        heading: 'Document Verification & Joining Timeline Tips',
        paragraphs: [
          `Once prelims and mains results are declared, ${deptName} panels move rapidly into document verification (DV) and medical fitness checks. Ensure your name spelling across Class 10th certificate, degree certificates, Aadhaar card, and application form matches cleanly—even minor middle-name mismatches can delay joining unless backed by a proper gazette affidavit.`,
          `In addition, keep attested copies of your relieving order or No Objection Certificate (NOC) ready if you are already working in a PSU, bank, or state office. Starting a clean digital archive of every PDF—from your initial registration slip to admit cards and scorecard printouts—prevents last-minute panic when your ${deptName} final merit list is announced.`
        ]
      },
      {
        heading: `Salary Progression, Transfers & Work Culture in ${deptName}`,
        paragraphs: [
          `Compensation inside ${deptName} combines assured monthly basic pay with periodic dearness revisions, housing allowances or departmental quarters, leave travel benefits, and structured medical protection for dependent family members. Over a five-to-ten-year horizon, regular increments and departmental promotion examinations (LDCE) create reliable upward mobility without private-sector layoff volatility.`,
          `Transfer policies vary by post: national cadres under ${deptName} may rotate across regional zones every few years, while state-level or circle-level appointments generally keep postings closer to your home region.`
        ]
      }
    ],
    checklistTitle: `${deptName} Applicant Readiness Checklist`,
    checklist: [
      `Compare active ${deptName} post vacancies and zone preferences before submitting.`,
      'Confirm age relaxation eligibility and financial-year validity of OBC-NCL/EWS certificates.',
      'Check negative marking rules and sectional timing for the target exam.',
      'Bookmark the official commission website for admit card and answer-key objection dates.',
      'Maintain a single organized folder of original educational & identity proofs.'
    ],
    faqs: [
      {
        question: `How can I apply safely for ${deptName} jobs listed on this page?`,
        answer: `Open any notification above, verify your age and educational eligibility in the summary tables, and click the verified Official Apply Online link to register directly on the recruiting authority’s portal.`
      },
      {
        question: `Are previous-year papers enough to prepare for ${deptName} exams?`,
        answer: `Previous-year papers are the best starting point to understand syllabus weightage and difficulty, and pairing them with timed mock tests and monthly current affairs revisions gives the strongest results.`
      },
      {
        question: `Do ${deptName} jobs offer allowances on top of basic pay?`,
        answer: `Regular full-time ${deptName} positions generally include DA, HRA, TA, medical coverage, and pension contributions as per government or PSU norms, while apprenticeship/contract drives pay fixed stipends.`
      }
    ]
  };
}

export function getQualificationEditorialGuide(qualName: string, jobsCount: number): EditorialGuideData {
  return {
    eyebrow: `${qualName} Eligibility Career Hub`,
    mainHeading: `Govt Jobs for ${qualName} Candidates (2026): Best Exams, Salary Range & Selection Guide`,
    quickAnswerTitle: `Direct Answer: Career Options After ${qualName}`,
    quickAnswer: `With a ${qualName} qualification, you currently qualify for ${jobsCount} active recruitment listing(s) on Sarkari Job Hub across Central and State agencies. Depending on the board, ${qualName} holders can target clerical, uniformed, technical, or executive officer posts with starting pay ranging from Pay Level 1–3 (for school/trade levels) up to Pay Level 6–10 (for graduate, engineering, medical, and post-graduate tracks).`,
    lastReviewed: REVIEW_DATE,
    keywords: [
      `${qualName} Govt Jobs 2026`,
      `Sarkari Naukri for ${qualName}`,
      `${qualName} Vacancy Salary`,
      `Eligible Exams After ${qualName}`,
      'Direct Official Apply Links'
    ],
    sections: [
      {
        heading: `Why Qualifying Early with ${qualName} Gives You a Competitive Edge`,
        paragraphs: [
          `Many students assume they must keep collecting extra degrees before entering government service—yet starting your exam preparation right at your ${qualName} milestone gives you huge advantages in age eligibility and attempt counts. Entering a public department early lets you benefit from departmental promotion exams (LDCE) later while already earning a steady government salary.`,
          `Carefully check "or equivalent" wording inside each notification PDF. Boards like SSC, RRB, and State PSCs require your ${qualName} board or university to be recognized by a State Board, CBSE, AICTE, or UGC on or before the cutoff date printed in the advertisement.`
        ],
        tip: `If your final-year ${qualName} mark sheet is awaited, check the exact "Result Declared On or Before" clause in the notification before paying any non-refundable fee.`
      },
      {
        heading: `Top Career Tracks & Promotion Scope for ${qualName} Holders`,
        paragraphs: [
          `Across India’s central ministries, railways, banking, defence, and state services, ${qualName} applicants can compete in both direct entry exams and internal upward-mobility tracks. For example, candidates who join at Level 2 or Level 3 clerical or constable roles regularly qualify for departmental promotions to Senior Assistant, Head Constable, or Gazetted Officer tiers after 3 to 5 years of clean service.`,
          `Keep an eye on complementary skill requirements too: many ${qualName} clerical posts add a Computer Proficiency Test (CPT) or English/Hindi typing speed check (30–35 WPM) after the written exam, while technical and uniformed posts include trade skill tests or physical efficiency runs.`
        ],
        bullets: [
          `Verify percentage minimums (e.g., 50% or 60% aggregate) wherever technical/banking boards require them.`,
          'Keep original provisional or final passing certificate—consolidated mark sheets alone may not suffice at Document Verification.',
          'Practice typing or physical standards early if your target post includes Stage-II skill/PET screening.'
        ]
      }
    ],
    checklistTitle: `${qualName} Verification & Application Checklist`,
    checklist: [
      `Confirm your ${qualName} passing date falls on or before the notification cutoff date.`,
      'Check if specific subjects (e.g. Maths/Physics/Science or Computer Knowledge) are mandatory.',
      'Prepare scanned mark sheets and passing certificate under the portal’s KB file-size limit.',
      'Pair two or more exams matching your exact qualification to maximize selection odds.'
    ],
    faqs: [
      {
        question: `Are distance or open-school ${qualName} certificates valid for government jobs?`,
        answer:
          'Generally yes, provided the board or university (such as NIOS for school levels or UGC-DEB approved universities for degrees) is officially recognized. Technical engineering/medical roles usually require full-time regular degrees.'
      },
      {
        question: `Can I apply for lower-qualification jobs if I hold a higher degree beyond ${qualName}?`,
        answer:
          'In most SSC, Railway, and State exams yes, unless a specific post explicitly disqualifies over-qualified applicants. Always read the eligibility notes in the official PDF.'
      }
    ]
  };
}

export function getPostEditorialGuide(postName: string, jobsCount: number): EditorialGuideData {
  return {
    eyebrow: `${postName} Role & Career Blueprint`,
    mainHeading: `${postName} Recruitment 2026: Job Profile, Salary, Eligibility & How to Prepare`,
    quickAnswerTitle: `Direct Answer: Becoming a ${postName}`,
    quickAnswer: `We currently track ${jobsCount} active recruitment notification(s) hiring for ${postName} roles. Applying for ${postName} requires checking the exact educational degree, age window, and stage-wise selection rules (written CBT, skill/physical test, or interview) detailed in each official notification below.`,
    lastReviewed: REVIEW_DATE,
    keywords: [
      `${postName} Vacancy 2026`,
      `${postName} Salary & Pay Scale`,
      `${postName} Eligibility Criteria`,
      `${postName} Selection Process`,
      `${postName} Apply Online`
    ],
    sections: [
      {
        heading: `Understanding the ${postName} Role, Responsibilities & Work Life`,
        paragraphs: [
          `Before locking in months of preparation for a ${postName} exam, take a moment to understand what the day-to-day responsibilities look like. Across Indian Central and State departments, ${postName} appointees form the operational backbone of public service—handling citizen-facing service delivery, administrative coordination, field enforcement, or specialized technical workflows depending on the recruiting agency.`,
          `Because ${postName} vacancies are often announced across multiple zones or state cadres, pay attention to transfer rules, probation duration (commonly 2 years), and training academy requirements listed in the detailed advertisement. Knowing whether the posting involves desk administration, public counter coordination, or field duties helps you prepare mentally for both interviews and post-selection training.`
        ]
      },
      {
        heading: `Preparation Roadmap & High-Scoring Focus Areas for ${postName}`,
        paragraphs: [
          `Candidates who clear ${postName} cutoffs consistently follow a disciplined three-phase prep plan: first mastering core NCERT and standard concept books, second building speed through topic-wise timed drills, and third reviewing full-length mock analyses to eliminate repeat mistakes.`,
          `Pay special attention to any post-specific stage—whether that means qualifying marks in a regional language paper, physical endurance benchmarks, computer typing speed, or domain engineering/medical MCQs. Even small daily habits—like 25 minutes of error-log revision and weekly full-length timed practice—compound into decisive rank jumps.`
        ],
        tip: `Track previous cutoff trends for ${postName} in your specific category (UR/OBC/EWS/SC/ST) so you set a realistic target score 10–15 marks above historical cutoffs.`
      },
      {
        heading: `Salary, Probation & Career Growth After Joining as ${postName}`,
        paragraphs: [
          `Once appointed as ${postName}, employees enter a formal probation period during which induction training, departmental rulebooks, and practical field orientation are completed. Regular full-time appointees receive Pay Matrix increments annually along with Dearness Allowance (DA), HRA or government accommodation, medical reimbursement, and NPS contributions.`,
          `Over time, ${postName} staff become eligible for both seniority-based cadre promotions and fast-track Limited Departmental Competitive Examinations (LDCE), letting motivated employees rise steadily into supervisory and gazetted grades.`
        ]
      },
      {
        heading: `Smart Exam-Day Execution & Long-Term Career Strategy for ${postName}`,
        paragraphs: [
          `As exam day approaches for ${postName} vacancies, shift 70% of your study hours from learning brand-new chapters to revising short formula notes, memorizing constitutional/static facts, and practicing full-length mock tests at the exact time slot of your exam shift. Getting comfortable reading computer-screen comprehension passages and avoiding blind guesswork preserves crucial negative marks.`,
          `Once you clear the written stage, keep every original academic certificate, caste/EWS document, and identity proof neatly organized inside a transparent folder so your final selection and joining letter move smoothly without avoidable delays.`
        ]
      }
    ],
    checklistTitle: `${postName} Application & Prep Checklist`,
    checklist: [
      'Check post-code preferences and zone allocation rules carefully.',
      'Verify physical, vision, or typing standards if applicable to the post.',
      'Target 10–15 marks above the previous cycle’s cutoff in mock tests.',
      'Keep original educational & category documents ready before final verification.'
    ],
    faqs: [
      {
        question: `What is the career promotion path after joining as ${postName}?`,
        answer:
          'Regular government appointees typically advance through time-bound financial upgradations (MACP) as well as seniority-based and departmental exam promotions into supervisory and officer grades.'
      },
      {
        question: `Where do I find the official syllabus for ${postName}?`,
        answer:
          'Open any active notification card above and download the Official Notification PDF, which includes the authoritative syllabus and exam scheme in its annexures.'
      }
    ]
  };
}
