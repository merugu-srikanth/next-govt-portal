import type { ExamUpdateConfig } from '@/components/ExamUpdatesPage';

const SAFETY = 'Download only from the recruiting organisation’s own website. We never ask for your login, password or fee.';

export const ADMIT_CARDS: ExamUpdateConfig = {
  kind: 'admitCard',
  path: '/admit-cards',
  label: 'Admit Cards',
  heading: 'Admit Card & Hall Ticket 2026 – Download Links',
  intro: 'Hall tickets and call letters for central and state government exams, linked straight to the official download page. Exams whose admit card is not out yet are listed below with the expected date where one has been announced.',
  metaTitle: 'Admit Card 2026 – Govt Exam Hall Ticket Download Links',
  metaDescription: 'Latest government exam admit cards and hall tickets 2026 with direct official download links, release dates and exam dates.',
  action: 'Download',
  awaitedLabel: 'Admit card not released yet',
  tips: [
    'Keep your registration number and date of birth (or password) ready.',
    'Check your name, photo, exam centre, date and reporting time on the hall ticket.',
    'Take a colour printout and carry a valid photo ID to the exam centre.',
    SAFETY
  ],
  faqs: [
    { question: 'When is an admit card released?', answer: 'Most organisations release it 7 to 15 days before the exam. The exact date is given on the official website.' },
    { question: 'I forgot my registration number. What should I do?', answer: 'Use the “forgot registration number” option on the official login page; it usually asks for your email or mobile number.' },
    { question: 'There is a mistake on my admit card.', answer: 'Contact the helpdesk listed on the official website before the exam day and keep a copy of your correspondence.' }
  ]
};

export const ANSWER_KEYS: ExamUpdateConfig = {
  kind: 'answerKey',
  path: '/answer-keys',
  label: 'Answer Keys',
  heading: 'Answer Key 2026 – Provisional & Final Answer Keys',
  intro: 'Official answer keys of government recruitment exams with direct links. Use them to estimate your score and raise objections within the allowed window.',
  metaTitle: 'Answer Key 2026 – Govt Exam Answer Keys & Objection Links',
  metaDescription: 'Provisional and final answer keys of government exams 2026 with official links, release dates and objection details.',
  action: 'View key',
  awaitedLabel: 'Answer key coming soon',
  tips: [
    'Provisional keys can change; the final key is used for the result.',
    'Objections usually need proof and a small fee per question, paid only on the official site.',
    'Calculate your score using the negative marking rule given in the notification.',
    SAFETY
  ],
  faqs: [
    { question: 'What is a provisional answer key?', answer: 'It is the first key released after the exam so candidates can check answers and raise objections before the final key.' },
    { question: 'How long is the objection window?', answer: 'Usually 3 to 7 days from the release date; the official notice gives the exact dates.' }
  ]
};

export const RESULTS: ExamUpdateConfig = {
  kind: 'result',
  path: '/results',
  label: 'Results',
  heading: 'Sarkari Result 2026 – Government Exam Results',
  intro: 'Results, merit lists and cut-off marks of government recruitment exams with links to the official result page. Awaited results are listed below.',
  metaTitle: 'Govt Exam Result 2026 – Merit List & Cut Off Links',
  metaDescription: 'Latest government exam results 2026 with official merit list, cut-off and scorecard links in one place.',
  action: 'Check result',
  awaitedLabel: 'Result awaited',
  tips: [
    'Keep your roll number and date of birth ready to open the scorecard.',
    'Save the merit list PDF; the next stage (document verification or interview) is announced with it.',
    'Check the official website for cut-off marks and the next schedule.',
    SAFETY
  ],
  faqs: [
    { question: 'Where can I see the cut-off marks?', answer: 'Cut-offs are published with or shortly after the result on the official website.' },
    { question: 'My name is not in the merit list. What next?', answer: 'Check the scorecard for your marks and watch for any reserve or waiting list released later.' }
  ]
};

export const SYLLABUS: ExamUpdateConfig = {
  kind: 'syllabus',
  path: '/syllabus',
  label: 'Syllabus',
  heading: 'Syllabus & Exam Pattern 2026 – Government Exams',
  intro: 'Official syllabus and exam pattern documents for government recruitment exams, so you prepare from the source the exam is set on.',
  metaTitle: 'Govt Exam Syllabus 2026 – Official Syllabus & Exam Pattern PDF',
  metaDescription: 'Official syllabus and exam pattern of government exams 2026 with direct PDF links and preparation tips.',
  action: 'View syllabus',
  awaitedLabel: 'Syllabus not published yet',
  tips: [
    'Prepare from the official syllabus; coaching material can miss topics.',
    'Note the marks per section, time limit and negative marking from the exam pattern.',
    'Solve previous papers of the same exam where the organisation publishes them.',
    SAFETY
  ],
  faqs: [
    { question: 'Is the syllabus part of the notification?', answer: 'Often yes, as an annexure. Some organisations publish it separately; we link whichever is official.' },
    { question: 'Can the exam pattern change?', answer: 'Yes. Always follow the pattern in the latest notification for the exam you are writing.' }
  ]
};
