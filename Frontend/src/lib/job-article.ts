import { JobNotification } from '@/types/job';
import { daysUntil, formatDate, hostName } from '@/lib/job-format';
import { toIsoDate } from '@/lib/site-config';

/**
 * Plain-language explanations for a job page. Statements about this recruitment come only from its
 * own fields; everything else is worded as general guidance. Nothing about the notice is assumed.
 */
export interface JobArticle {
  about: string[];
  dates: string[];
  vacancies: string[];
  eligibility: string[];
  ageTable: Array<{ category: string; relaxation: string; upperAge: number }>;
  fee: string[];
  stages: Array<{ name: string; meaning: string }>;
  apply: string[];
  preparation: { title: string; paragraphs: string[] };
  documents: string[];
  mistakes: string[];
  afterApply: string[];
  toCheck: string[];
}

const list = (items: string[]) =>
  items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
const num = (n: number) => n.toLocaleString('en-IN');

const STAGES: Array<[RegExp, string]> = [
  [/prelim|tier[- ]?(i|1)\b|phase[- ]?(i|1)\b|screening|cbt[- ]?1/i, 'This is usually the first filter. Its main purpose is to shortlist candidates for the next stage, so check in the notification whether its marks count in the final merit. Speed with accuracy matters, and you should know the marking scheme, including any penalty for wrong answers, before the day.'],
  [/main|tier[- ]?(ii|2|iii|3)\b|phase[- ]?(ii|2)\b|written|cbt[- ]?2/i, 'This stage normally tests the syllabus in more depth and often carries the largest weight. Work from the syllabus printed in the notification, solve full-length papers within the time limit and review every mistake before taking the next one.'],
  [/interview|personality|viva|group/i, 'Here the panel looks at how clearly you think and speak. Read your own application form again, be ready to explain your subject, your background and why this post suits you, and say honestly when you do not know an answer.'],
  [/physical|pet\b|pst\b|pmt\b|endurance|running/i, 'Physical stages are qualifying in many recruitments and cannot be prepared in a few days. Compare the standards in the notification with your current level and build up running and strength gradually. Ask a doctor first if you have a health condition.'],
  [/skill|typing|steno|trade|practical|computer/i, 'This checks whether you can do the actual work. Note the required speed, accuracy or task from the notification and practise on the same kind of keyboard, software or equipment wherever possible.'],
  [/document|verification|certificate/i, 'Your original certificates are compared with what you entered in the form. A mismatch in name, date of birth, category or qualification date can end a candidature, so keep originals and copies together.'],
  [/medical|fitness/i, 'A medical board checks the fitness standards laid down for the post, which may include eyesight, hearing and general health. Read those standards before applying.'],
  [/merit|final|selection list/i, 'The final list is prepared according to the rules in the notification, including marks, category-wise vacancies and tie-breaking. Being in an earlier shortlist does not by itself guarantee appointment.']
];

const PREPARATION: Array<[RegExp, string, string[]]> = [
  [/bank/i, 'Preparing for banking recruitment', [
    'Banking examinations commonly include reasoning, quantitative aptitude, English and general or banking awareness. Confirm the exact subjects and sectional timings in this notification, because they differ between banks and posts.',
    'Build calculation speed with a short daily practice session, read about monetary policy and banking terms a little every day, and take timed mock tests to learn which questions to leave. Check whether the post needs local language proficiency.'
  ]],
  [/rail/i, 'Preparing for railway recruitment', [
    'Railway recruitment often uses computer based tests covering mathematics, reasoning, general science and general awareness, with technical subjects for technical posts. The syllabus in this notification is the one to follow.',
    'Revise school level science and arithmetic thoroughly, practise on screen so the interface feels familiar, and read the medical standard attached to each post before choosing your preferences.'
  ]],
  [/ssc/i, 'Preparing for staff selection examinations', [
    'These examinations commonly cover reasoning, general awareness, quantitative aptitude and English, sometimes followed by skill tests for particular posts. Check the tiers listed for this recruitment.',
    'Previous question papers are the quickest way to learn the level. Keep a notebook of formulas, vocabulary and mistakes, and revise it every week instead of collecting new books.'
  ]],
  [/upsc|state psc|judicial/i, 'Preparing for commission examinations', [
    'Commission examinations usually reward depth and clear writing. Start from the printed syllabus, divide it into weekly targets and use a small set of reliable books which you revise more than once.',
    'Follow current affairs, including developments in the state or service concerned, and practise writing answers within a word and time limit. Read the optional subject and language rules carefully.'
  ]],
  [/defence|police/i, 'Preparing for uniformed services', [
    'Most uniformed recruitments combine a written test with physical and medical standards. Prepare both from the beginning, because a good written score cannot make up for a failed physical test.',
    'Follow a steady fitness routine, rest properly and keep character and domicile documents ready. Compare height, chest, weight and eyesight standards in the notification before you apply.'
  ]],
  [/teach/i, 'Preparing for teaching posts', [
    'Teaching recruitment may require an eligibility test or professional qualification in addition to the degree. Confirm which certificates must already be held on the cut-off date.',
    'Revise your subject at the level you will teach, study child development and teaching methods where they are part of the syllabus, and prepare a short demonstration lesson if a practical stage is mentioned.'
  ]],
  [/medical/i, 'Preparing for health sector posts', [
    'Health posts generally need a recognised qualification and often a current registration with the relevant council. Check the registration and experience requirements and their cut-off dates.',
    'Revise core clinical or technical subjects, practise multiple choice questions with explanations, and keep registration and experience certificates in the format requested.'
  ]]
];

const GENERAL_PREPARATION: [string, string[]] = ['How to prepare', [
  'Begin with the syllabus and scheme of examination in the official notification. List every subject, mark the ones you find difficult and give them fixed time each week.',
  'Solve previous or sample papers where they are available, time yourself, and look at why each wrong answer was wrong. Regular revision helps more than adding new material close to the examination.'
]];

function buildAbout(job: JobNotification): string[] {
  const out = [
    `This page explains the recruitment "${job.title}" published by ${job.organization}. ${
      job.totalVacancies ? `The notice mentions ${num(job.totalVacancies)} vacancies` : 'The total number of vacancies is not stated in this listing'
    }${job.postNames.length ? `, covering ${list(job.postNames.slice(0, 6))}` : ''}. ${
      job.state.length ? `The openings are listed for ${list(job.state)}.` : ''
    } It is filed under ${job.department} recruitment and is classed as ${job.orgType}.`
  ];
  out.push(
    job.status === 'Closed'
      ? `The last date has passed, so new applications are no longer expected. The details remain useful if you have already applied and want to follow the next stages, or if you want to understand the eligibility and selection pattern before a future notification. Always check the official website for a date extension or a fresh advertisement.`
      : job.status === 'Upcoming'
        ? `Applications have not opened yet. Use this time to read the notification, confirm your eligibility and arrange certificates, so that you can apply early once the link becomes active.`
        : `Applications are open at the time shown on this page. Read the eligibility, fee and selection details below, then open the official notification and confirm each point that applies to you before filling in the form.`
  );
  out.push(
    `Reading a recruitment notice in the right order saves time. First check whether you meet the age and qualification conditions, then look at the vacancies for your category and post, then the fee and selection stages, and only after that begin the application. The sections below follow the same order.`
  );
  return out;
}

function buildDates(job: JobNotification): string[] {
  const out: string[] = [];
  const start = toIsoDate(job.applyStartDate) || toIsoDate(job.notificationDate);
  const end = toIsoDate(job.lastDateToApply);
  if (end) {
    const span = start ? Math.round((Date.parse(end.slice(0, 10)) - Date.parse(start.slice(0, 10))) / 86_400_000) : 0;
    const left = daysUntil(job.lastDateToApply);
    out.push(
      `The last date to apply is ${formatDate(job.lastDateToApply)}.${span > 0 ? ` Counting from ${formatDate(start as string)}, the application period shown here is about ${span} days.` : ''}${
        left !== null && left > 0 ? ` As of today, ${left} day${left === 1 ? '' : 's'} remain.` : ''
      }`
    );
  } else if (job.isWalkIn) {
    out.push('This is a walk-in recruitment. Confirm the interview date, reporting time and venue in the official notice before you travel.');
  }
  out.push(
    'Try to finish the application several days before the closing date. Payment failures, one-time password delays and heavy traffic are common near the end, and a form is normally complete only after the final submission and any fee are confirmed.' +
      (job.examDate ? ` The examination date listed is ${formatDate(job.examDate)}; admit cards are usually released on the official website before the examination.` : ' Dates for admit cards, examinations and results are announced by the recruiting body, so keep an eye on its website.')
  );
  return out;
}

function buildVacancies(job: JobNotification): string[] {
  const rows = job.vacancyDetails.filter((v) => v.vacancies > 0);
  const out: string[] = [];
  if (rows.length > 1) {
    const total = rows.reduce((sum, v) => sum + v.vacancies, 0);
    const sorted = [...rows].sort((a, b) => b.vacancies - a.vacancies);
    const top = sorted[0];
    const low = sorted[sorted.length - 1];
    out.push(
      `The table lists ${rows.length} rows adding up to ${num(total)} vacancies. The largest share is ${top.post} with ${num(top.vacancies)} (about ${Math.round((top.vacancies / total) * 100)}%), while ${low.post} has the fewest with ${num(low.vacancies)}.`
    );
  } else if (rows.length === 1) {
    out.push(`The vacancies shown here are for ${rows[0].post}: ${num(rows[0].vacancies)} in total.`);
  }
  out.push(
    'Vacancy figures can be revised by the recruiting body, and reservation is applied according to its rules. Look at the number for your own category and post rather than only the total, and read the notification for any post-wise or region-wise preference you must choose while applying.'
  );
  return out;
}

function buildEligibility(job: JobNotification): string[] {
  const out: string[] = [];
  if (job.qualifications.length) {
    out.push(
      `The qualification level listed is ${list(job.qualifications)}. The exact subject, minimum marks and the date by which the result must be declared are decided by the notification. If your final result is awaited, apply only if the notice clearly allows it.`
    );
  }
  if (job.minAge && job.maxAge) {
    out.push(
      `The general age range is ${job.minAge} to ${job.maxAge} years. Age is counted on a cut-off date fixed in the notice, not on the day you apply. Use your date of birth as printed on your school certificate.`
    );
  } else if (job.ageLimit) {
    out.push(`The age condition listed is ${job.ageLimit}. Check the cut-off date used to count it.`);
  }
  if (job.eligibilityCriteria.experience) out.push(`Experience matters for this recruitment: ${job.eligibilityCriteria.experience} Keep experience certificates showing dates, role and employer.`);
  out.push(
    'Reserved category, disability and ex-servicemen benefits are given only with a valid certificate in the required format and from the competent authority. State certificates and central certificates are not always interchangeable, so read this condition closely.'
  );
  return out;
}

function ageTable(job: JobNotification): JobArticle['ageTable'] {
  if (!job.maxAge) return [];
  return job.ageRelaxation
    .map((r) => {
      const years = Number(r.relaxation.match(/\d+/)?.[0]);
      return /year/i.test(r.relaxation) && years > 0 && years < 30 ? { category: r.category, relaxation: r.relaxation, upperAge: job.maxAge + years } : null;
    })
    .filter((r): r is { category: string; relaxation: string; upperAge: number } => r !== null);
}

function buildFee(job: JobNotification): string[] {
  const free = job.feeDetails.filter((f) => /nil|exempt|free|no fee|₹\s?0\b/i.test(f.fee)).map((f) => f.category);
  const out: string[] = [];
  if (job.applicationFee) out.push(`Fee as listed: ${job.applicationFee}.`);
  if (free.length) out.push(`According to the table, ${list(free)} candidates are shown with no fee or an exemption.`);
  out.push(
    'Pay only through the payment page linked from the official website. Keep the transaction number and receipt. If money is deducted but the form still shows unpaid, wait for the bank status to update and follow the help instructions of the recruiting body before paying again. Fees are often not refunded.'
  );
  return out;
}

function buildStages(job: JobNotification): JobArticle['stages'] {
  return job.selectionProcess.map((name) => ({
    name,
    meaning: STAGES.find(([rx]) => rx.test(name))?.[1] ?? 'Read the notification for the format, marks and qualifying conditions of this stage, and note whether its score counts in the final merit.'
  }));
}

function buildApply(job: JobNotification): string[] {
  const host = hostName(job.officialApplyUrl);
  return [
    `${host ? `The application link on this page opens ${host}. ` : ''}Use a computer or phone with a stable connection, and an e-mail address and mobile number that will stay active for the whole recruitment, because passwords, admit card notices and call letters are sent there.`,
    'Enter your name, parents’ names and date of birth exactly as they appear on your certificates. Upload the photograph and signature in the size and format requested. Preview the whole form before final submission, since many portals do not allow corrections afterwards or open a correction window only for a short time.'
  ];
}

function buildToCheck(job: JobNotification): string[] {
  const missing: Array<[boolean, string]> = [
    [!job.totalVacancies, 'the number of vacancies and the category-wise break-up'],
    [!job.lastDateToApply, 'the last date to apply'],
    [!job.minAge || !job.maxAge, 'the minimum and maximum age and the cut-off date'],
    [!job.eligibilityCriteria.education, 'the exact educational qualification and minimum marks'],
    [job.feeDetails.length === 0, 'the fee for your category and the payment method'],
    [job.selectionProcess.length === 0, 'the selection stages and the marking scheme'],
    [job.howToApply.length === 0, 'the step-by-step application instructions'],
    [!job.salary, 'the pay level, allowances and any contract terms'],
    [job.vacancyDetails.length === 0, 'the post-wise vacancy table']
  ];
  return missing.filter(([isMissing]) => isMissing).map(([, text]) => text);
}

export function buildJobArticle(job: JobNotification): JobArticle {
  const [, title, paragraphs] = PREPARATION.find(([rx]) => rx.test(job.department)) ?? [null, ...GENERAL_PREPARATION];
  return {
    about: buildAbout(job),
    dates: buildDates(job),
    vacancies: buildVacancies(job),
    eligibility: buildEligibility(job),
    ageTable: ageTable(job),
    fee: buildFee(job),
    stages: buildStages(job),
    apply: buildApply(job),
    preparation: { title, paragraphs },
    documents: [
      'Class 10 certificate or another accepted proof of date of birth',
      `Mark sheets and pass certificates${job.qualifications.length ? ` for ${list(job.qualifications)}` : ' for the required qualification'}`,
      'A government photo identity card',
      'Category, disability or ex-servicemen certificate, if you claim the benefit',
      `Domicile or local study certificate, where ${job.state.includes('All India') ? 'a post asks for it' : `required for ${list(job.state)}`}`,
      'Recent photograph and signature in the size given in the notification',
      'The submitted application form and fee receipt'
    ],
    mistakes: [
      'Applying without reading the cut-off dates for age and qualification',
      'Spelling or date of birth that differs from the school certificate',
      'Uploading a blurred photograph or a signature in the wrong size',
      'Choosing a category without holding a valid certificate for it',
      'Waiting until the last day and losing the attempt to a payment or server error',
      'Trusting forwarded messages or agents who promise selection for money'
    ],
    afterApply: [
      'Save the registration number, password and a copy of the submitted form in two places. Note the dates for any correction window.',
      'Check the official website regularly for the admit card, examination city, answer key and results. If you raise an objection to an answer key, follow the format and deadline given there. At each later stage, carry the originals asked for in the call letter.'
    ],
    toCheck: buildToCheck(job)
  };
}
