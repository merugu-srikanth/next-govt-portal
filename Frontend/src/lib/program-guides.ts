import type { EditorialGuideData } from '@/components/EditorialGuideSection';

const REVIEWED = '9 December 2026';

export function getInternshipGuide(count: number): EditorialGuideData {
  return {
    eyebrow: 'Government Internship Guide',
    mainHeading: 'Government Internships 2026: Who Can Apply, Stipend and How Selection Works',
    quickAnswerTitle: 'Quick answer: what is a government internship?',
    quickAnswer: `A government internship is a short, paid or unpaid training period in a ministry, PSU, research institute or public body. It is not a permanent job: you learn on real work for a few weeks or months and get a certificate. ${count ? `We are tracking ${count} open internship notice${count === 1 ? '' : 's'} right now.` : 'New notices are added as soon as they are officially released.'}`,
    lastReviewed: REVIEWED,
    keywords: ['Government internship 2026', 'PM Internship Scheme', 'PSU internship', 'Research internship', 'Internship with stipend'],
    sections: [
      {
        heading: 'Who usually can apply',
        paragraphs: [
          'Most schemes are open to students in their final year or recent graduates, and many fix an age band (for example 21–24 years for the PM Internship Scheme). Some research labs only take postgraduate or PhD students in a related subject.'
        ],
        bullets: [
          'Check the education level and the subject the notice asks for',
          'Check whether current students, recent pass-outs, or both are allowed',
          'Check the age limit and the date it is counted on'
        ]
      },
      {
        heading: 'Stipend, duration and certificate',
        paragraphs: [
          'The stipend, the number of months and the place of work are written in the notice. A stipend is a training allowance, not a salary, and an internship does not promise a job later. Keep the completion certificate: it counts as experience on your CV.'
        ],
        tip: 'If a notice asks you to pay money to get an internship, treat it as suspicious and confirm on the official website.'
      },
      {
        heading: 'How selection works',
        paragraphs: [
          'Selection is usually on merit (marks), a short online form and sometimes an interview. Apply only through the official portal or e-mail address given in the notice, and keep a copy of what you submit.'
        ]
      }
    ],
    checklistTitle: 'Before you apply',
    checklist: [
      'Read the official notice PDF fully',
      'Keep your marks memo, ID proof and a recent photo ready',
      'Note the last date and the stipend',
      'Apply only on the official link'
    ],
    faqs: [
      { question: 'Is a government internship a permanent job?', answer: 'No. It is time-bound training with a stipend or certificate. It does not guarantee a job afterwards.' },
      { question: 'Do I need to pay a fee for a government internship?', answer: 'Genuine government internships rarely charge a fee. If one does, the notice on the official website will say so clearly.' },
      { question: 'Can final-year students apply?', answer: 'Many schemes allow final-year students; some need a completed degree. The eligibility section of each notice tells you which.' }
    ]
  };
}

export function getApprenticeshipGuide(count: number): EditorialGuideData {
  return {
    eyebrow: 'Apprenticeship Guide',
    mainHeading: 'Government & PSU Apprenticeships 2026: Trade, Technician and Graduate Apprentice Explained',
    quickAnswerTitle: 'Quick answer: what is an apprenticeship?',
    quickAnswer: `An apprenticeship is on-the-job training under the Apprentices Act, usually for one year, with a monthly stipend fixed by the government. PSUs, railways, ordnance factories and state bodies take ITI, diploma and graduate apprentices. ${count ? `We are tracking ${count} open apprenticeship notice${count === 1 ? '' : 's'} right now.` : 'New notices are added as soon as they are officially released.'}`,
    lastReviewed: REVIEWED,
    keywords: ['Apprentice recruitment 2026', 'ITI apprentice', 'Graduate apprentice', 'Technician apprentice', 'PSU apprenticeship'],
    sections: [
      {
        heading: 'Three kinds of apprentice',
        paragraphs: ['Notices normally name one or more of these categories:'],
        bullets: [
          'Trade Apprentice: ITI pass (or 10th/12th for fresher trades)',
          'Technician (Diploma) Apprentice: diploma in engineering',
          'Graduate Apprentice: B.E./B.Tech or a general degree'
        ]
      },
      {
        heading: 'Registration on the apprenticeship portal',
        paragraphs: [
          'Most notices ask you to register first on the national apprenticeship portal for your category (the notice gives the exact portal) and then apply to the establishment. Without that registration your application may be rejected.'
        ],
        tip: 'Use the same name and date of birth as on your certificates in every form.'
      },
      {
        heading: 'Selection and stipend',
        paragraphs: [
          'Selection is mostly on merit in the qualifying exam, followed by document verification. The monthly stipend is fixed by the rules for each category. Apprenticeship gives a certificate and experience; it is not a permanent post.'
        ]
      }
    ],
    checklistTitle: 'Before you apply',
    checklist: [
      'Check your category (Trade / Technician / Graduate)',
      'Register on the apprenticeship portal named in the notice',
      'Keep ITI / diploma / degree marks memos ready',
      'Note the last date and apply on the official link'
    ],
    faqs: [
      { question: 'Who can apply for a Trade Apprentice post?', answer: 'Usually ITI pass candidates in the listed trades; some fresher trades accept 10th or 12th pass. Each notice lists the trades and seats.' },
      { question: 'Is there an exam for apprenticeship?', answer: 'Most PSU apprenticeships select on merit marks without a written exam, but some hold a test. The selection section of the notice says which.' },
      { question: 'Do apprentices get a permanent job?', answer: 'No. The training ends after the fixed period. Some organisations give weightage to their own ex-apprentices in later recruitment.' }
    ]
  };
}
