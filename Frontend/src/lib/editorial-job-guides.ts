import { JobNotification } from '@/types/job';

export interface JobDeepDiveContent {
  quickTakeaway: string;
  keywords: string[];
  roleContextParagraphs: string[];
  prepStrategyParagraphs: string[];
  mistakesToAvoid: string[];
  documentChecklist: string[];
  expandedFaqs: Array<{ question: string; answer: string }>;
}

/**
 * Generates ~750-900 words of genuinely helpful, job-specific humanized editorial context
 * that complements the structured tables on /jobs/[slug] so every job page exceeds 1,000+ total words.
 */
export function buildJobDeepDiveContent(job: JobNotification): JobDeepDiveContent {
  const postsText = job.postNames.join(', ');
  const statesText = job.state.join(', ');
  const qualsText = job.qualifications.join(' / ');
  const stageCount = job.selectionProcess.length;
  const employmentFlavor = job.isWalkIn
    ? 'direct walk-in / short-term engagement or apprenticeship track'
    : 'structured multi-stage public recruitment';

  const quickTakeaway = `${job.organization} (${job.orgAbbreviation}) is hiring for ${job.totalVacancies.toLocaleString()} ${postsText} vacancies across ${statesText}. Eligible candidates holding ${qualsText} qualifications aged ${job.minAge}–${job.maxAge} years can apply via the official portal (${job.sourceAuthorityName}) before ${job.lastDateToApply}. Starting pay is ${job.salary}.`;

  const roleContextParagraphs = [
    `Landing a seat through ${job.title} places you inside ${job.organization}, one of India's respected public institutions under the ${job.department} sector. With ${job.totalVacancies.toLocaleString()} total openings distributed across ${postsText}, this ${employmentFlavor} opens doors for ${qualsText} aspirants looking for meaningful public service work and transparent compensation.`,
    job.isWalkIn
      ? `Because this opportunity follows a direct interview or apprenticeship model, speed and document accuracy matter even more than long written coaching cycles. Candidates selected for such drives gain firsthand public sector experience, structured stipend or consolidated pay (${job.salary}), and official work credentials that significantly strengthen future permanent government applications.`
      : `Appointed candidates in regular ${job.orgType} cadres receive structured pay progression starting around ${job.salary} alongside applicable government allowances, medical protection, and clear departmental promotion pathways. Reviewing the exact post-wise vacancy distribution table above helps you prioritize the post code that best aligns with your qualification and long-term career goals.`
  ];

  const prepStrategyParagraphs = [
    `The selection pipeline for ${job.title} comprises ${stageCount} defined stage${stageCount > 1 ? 's' : ''}: ${job.selectionProcess.join(' → ')}. Rather than studying topics randomly, align your weekly schedule directly to these stages. If your first hurdle is an objective screening exam, divide your time between high-weightage fundamentals, timed mock tests, and careful revision of recurring previous-year patterns.`,
    job.eligibilityCriteria.physicalStandards
      ? `Importantly, this recruitment includes mandatory physical benchmarks (${job.eligibilityCriteria.physicalStandards}). Do not wait until written exam results arrive to start physical conditioning—dedicate 45 minutes every morning to running, stamina, and posture checks alongside your written syllabus so you clear PET/PMT stages comfortably.`
      : `Pay equal attention to accuracy and cutoff discipline. Most ${job.department} examinations penalize guesswork through negative marking, so building a habit of skipping time-consuming traps early in the paper can easily add 8 to 12 net marks to your final score.`
  ];

  const mistakesToAvoid = [
    `Submitting the form in the final 48 hours before ${job.lastDateToApply}, when official portals face heavy server load or payment gateway timeouts.`,
    `Mismatching candidate name, father's name, or date of birth against your Class 10th matriculation certificate—these fields are checked strictly during verification.`,
    `Uploading low-resolution, cropped, or selfie-style photos without the plain light background and signature dimensions specified by ${job.orgAbbreviation}.`,
    `Using an outdated OBC-NCL or EWS certificate issued outside the valid financial year window required by ${job.orgType} recruitment rules.`,
    `Trusting unofficial WhatsApp forwards or third-party payment links instead of verifying every update directly via ${job.sourceAuthorityName}.`
  ];

  const documentChecklist = [
    `Class 10th / Matriculation Certificate & Mark Sheet (primary proof of Date of Birth)`,
    `Qualifying ${qualsText} Mark Sheets & Provisional / Original Passing Certificate`,
    `Valid Government Photo ID (Aadhaar Card, PAN Card, Voter ID, or Driving License)`,
    `Updated Category / Caste / EWS / PwBD Certificate (if claiming fee relief or reservation)`,
    `Domicile / Local Study Certificates (especially relevant for ${statesText} postings)`,
    `Printed copy of submitted application form & official fee payment receipt (${job.applicationFee})`
  ];

  const extraFaqs: Array<{ question: string; answer: string }> = [
    {
      question: `What is the salary structure for ${job.title}?`,
      answer: job.isWalkIn
        ? `The notified compensation for ${job.title} is ${job.salary}. Please check the official notification PDF for exact tenure, stipend, or contractual allowance terms.`
        : `Selected candidates start in the pay range of ${job.salary}, plus applicable government allowances such as DA, HRA, and medical benefits as governed by ${job.organization} rules.`
    },
    {
      question: `What is the age limit and relaxation for ${job.organization} recruitment?`,
      answer: `The standard age window is ${job.ageLimit} (${job.minAge} to ${job.maxAge} years). Reserved categories (SC/ST/OBC/PwBD/Ex-Servicemen) receive statutory upper-age relaxation as summarized in the Age Relaxation table above.`
    },
    {
      question: `Where is the official apply link and notification PDF for ${job.title}?`,
      answer: `Both direct unshortened links—Apply Online and Download Detailed Notification PDF—are verified and provided in the Important Verified Official Links section on this page.`
    }
  ];

  const existingQuestions = new Set((job.faqs || []).map((f) => f.question.toLowerCase()));
  const mergedFaqs = [
    ...(job.faqs || []),
    ...extraFaqs.filter((f) => !existingQuestions.has(f.question.toLowerCase()))
  ];

  return {
    quickTakeaway,
    keywords: [
      `${job.orgAbbreviation} Recruitment 2026`,
      `${job.postNames[0]} Vacancy`,
      `${job.department} Govt Jobs`,
      `${qualsText} Eligible`,
      `${statesText} Jobs`,
      `Apply Before ${job.lastDateToApply}`
    ],
    roleContextParagraphs,
    prepStrategyParagraphs,
    mistakesToAvoid,
    documentChecklist,
    expandedFaqs: mergedFaqs
  };
}
