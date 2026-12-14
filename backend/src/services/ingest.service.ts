import crypto from 'crypto';
import { JobModel } from '../models/job.model';
import { AutomationModel } from '../models/automation.model';
import { MastersModel } from '../models/masters.model';
import { checkQuality } from './job-quality.service';
import { JobNotification, JobQualification, PossibleDuplicate } from '../types/job.types';
import { cleanHtml, cleanText, cleanUrl } from '../utils/sanitize';
import { toIsoDate } from '../utils/dates';
import { canonicalStates } from '../utils/states';

export type IngestRecord = Record<string, unknown>;

export interface IngestResult {
  externalId: string;
  result: 'created' | 'updated' | 'unchanged' | 'update_pending' | 'duplicate' | 'ignored' | 'invalid';
  id?: string;
  status?: string;
  issues?: string[];
  duplicateOf?: string;
  possibleDuplicates?: PossibleDuplicate[];
}

/** Field list served to integrators so they know what this portal wants. */
export const INGEST_FIELDS: Record<string, string> = {
  externalId: 'string, required, stable id of the record in your system',
  title: 'string, required',
  organization: 'string, required',
  orgAbbreviation: 'string',
  orgType: 'string, one of the portal organization types (Central Govt, State Govt, PSU, Banking, Defence, Autonomous)',
  sector: 'string, e.g. Central Government, Banking, Railways (mapped to a portal department)',
  department: 'string, portal department; overrides sector',
  state: 'string or string[]; "All India" for nationwide',
  district: 'string',
  jobLocation: 'string',
  pinCode: 'string, 6 digit PIN of the place of work',
  totalVacancies: 'integer',
  postNames: 'string[]',
  qualificationLevel: 'string, e.g. 10th Pass, Graduation',
  qualificationStream: 'string',
  qualifications: 'string, qualification text as written in the notice',
  minAge: 'integer',
  maxAge: 'integer',
  ageLimit: 'string',
  salary: 'string',
  applicationFee: 'string',
  notificationDate: 'date (YYYY-MM-DD or DD-MM-YYYY)',
  applyStartDate: 'date',
  lastDateToApply: 'date',
  examDate: 'date',
  isWalkIn: 'boolean',
  walkInVenue: 'string',
  walkInInterviewDate: 'date',
  officialApplyUrl: 'url',
  officialNotificationPdf: 'url',
  officialWebsite: 'url',
  imageUrl: 'url',
  overview: 'string, short summary',
  description: 'string, full details (plain text or HTML)',
  remark: 'string',
  note: 'string',
  experience: 'string',
  nationality: 'string',
  shareMessage: 'string',
  physicalStandards: 'string',
  selectionProcess: 'string[]',
  howToApply: 'string[]',
  importantDates: '[{ event, date }]',
  vacancyDetails: '[{ post, vacancies, qualification, payScale }]',
  ageRelaxation: '[{ category, relaxation }]',
  feeDetails: '[{ category, fee }]',
  faqs: '[{ question, answer }]',
  seo: '{ metaTitle, metaDescription, keywords: string[], ogTitle, ogDescription }',
  focusKeyword: 'string',
  sourceName: 'string',
  sourceUrl: 'url of the page or PDF the data came from',
  evidence: '{ field: quote from the source }',
  validationIssues: 'string[], problems your system noticed (shown to the reviewing admin)'
};

const SECTOR_TO_DEPARTMENT: Record<string, string> = {
  'state government': 'State PSC',
  'public sector (psu)': 'PSU',
  banking: 'Bank',
  railways: 'Railway',
  defence: 'Defence/Police',
  police: 'Defence/Police',
  'teaching / education': 'Teaching',
  healthcare: 'Medical',
  judiciary: 'Judicial',
  research: 'Research'
};

const LEVEL_TO_QUALIFICATION: Record<string, string> = {
  'below 10th': '10th Pass',
  '10th pass': '10th Pass',
  '12th pass': '12th/10+2',
  iti: 'ITI',
  diploma: 'Diploma',
  graduation: 'Graduate',
  'post graduation': 'Post-Graduate',
  phd: 'PhD',
  'any qualification': 'Any Qualification'
};

function mapDepartment(r: IngestRecord, organization: string): string {
  const { departments } = MastersModel.get();
  const pick = (name: string) => departments.find((d) => d.toLowerCase() === name.toLowerCase());
  const given = pick(cleanText(r.department));
  if (given) return given;
  const hay = `${organization} ${cleanText(r.title)}`.toLowerCase();
  const byName: Array<[RegExp, string]> = [
    [/\bupsc\b|union public service/, 'UPSC'],
    [/\bssc\b|staff selection/, 'SSC'],
    [/post office|india post|postal circle|gramin dak/, 'Post Office'],
    [/public service commission/, 'State PSC']
  ];
  for (const [rx, name] of byName) {
    const match = rx.test(hay) ? pick(name) : undefined;
    if (match) return match;
  }
  return pick(SECTOR_TO_DEPARTMENT[cleanText(r.sector).toLowerCase()] || '') || pick('Other') || departments[0];
}

function mapQualifications(r: IngestRecord): string[] {
  const out = new Set<string>();
  const level = LEVEL_TO_QUALIFICATION[cleanText(r.qualificationLevel).toLowerCase()];
  if (level) out.add(level);
  const text = `${cleanText(r.qualifications, 2000)} ${cleanText(r.qualificationStream)}`;
  if (/\bb\.?\s?tech\b|\bB\.E\.?(?=[\s/,)]|$)/i.test(text)) out.add('B.Tech/BE');
  if (/\bll\.?b\b/i.test(text)) out.add('LLB');
  if (/\bmbbs\b/i.test(text)) out.add('Medical/MBBS');
  if (/\b[bm]ca\b/i.test(text)) out.add('BCA/MCA');
  return [...out];
}

/** Keeps the first of any entries that differ only in letter case. */
function unique<T>(items: T[]): T[] {
  const seen = new Map<string, T>();
  for (const item of items) {
    const key = JSON.stringify(item).toLowerCase();
    if (!seen.has(key)) seen.set(key, item);
  }
  return [...seen.values()];
}

const list = (value: unknown, max = 40): string[] =>
  unique((Array.isArray(value) ? value : []).map((v) => cleanText(v, 600)).filter(Boolean)).slice(0, max);

function rows<T>(value: unknown, build: (row: IngestRecord) => T | null): T[] {
  return unique(
    (Array.isArray(value) ? value : [])
      .slice(0, 60)
      .map((v) => (v && typeof v === 'object' ? build(v as IngestRecord) : null))
      .filter((v): v is T => v !== null)
  );
}

function textToHtml(value: unknown): string {
  if (typeof value !== 'string' || !value.trim()) return '';
  if (/<(p|br|ul|ol|li|div|table|h\d|strong|b|a)\b/i.test(value)) return cleanHtml(value);
  const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return cleanHtml(
    value.split(/\n{2,}/).map((p) => `<p>${escape(p.trim()).replace(/\n/g, '<br>')}</p>`).join('')
  );
}

/** Search and share settings. Anything not sent is built from the facts of the job. */
function marketingFor(r: IngestRecord, organization: string) {
  const title = cleanText(r.title, 250);
  const lastDate = toIsoDate(r.lastDateToApply);
  const short = cleanText(r.orgAbbreviation, 20) || organization;
  const year = (lastDate || toIsoDate(r.notificationDate)).slice(0, 4);
  return {
    focusKeyword: cleanText(r.focusKeyword, 100) || cleanText(`${short} recruitment ${year}`, 100),
    shareMessage: cleanText(r.shareMessage, 300) || cleanText(`${title} – check eligibility and how to apply${lastDate ? `. Last date: ${lastDate}` : ''}`, 300),
    utmCampaign: `${short} ${year}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 60)
  };
}

const ORG_TYPES = ['Central Govt', 'State Govt', 'PSU', 'Banking', 'Defence', 'Autonomous'];

/** Maps an incoming record to portal fields. Only what the source provided is filled in. */
export function mapRecord(r: IngestRecord): Partial<JobNotification> {
  const organization = cleanText(r.organization, 200);
  const states = canonicalStates(Array.isArray(r.state) ? list(r.state) : [cleanText(r.state)]);
  const minAge = Number(r.minAge) || 0;
  const maxAge = Number(r.maxAge) || 0;
  const seo = (r.seo && typeof r.seo === 'object' ? r.seo : {}) as IngestRecord;
  const salary = cleanText(r.salary, 200);
  const pdf = cleanUrl(r.officialNotificationPdf);

  return {
    title: cleanText(r.title, 250),
    organization,
    orgAbbreviation: cleanText(r.orgAbbreviation, 20),
    ...(ORG_TYPES.includes(cleanText(r.orgType, 40)) ? { orgType: cleanText(r.orgType, 40) } : {}),
    department: mapDepartment(r, organization),
    state: states.length ? states : ['All India'],
    district: cleanText(r.district, 100),
    jobLocation: cleanText(r.jobLocation, 200),
    ...(/^[1-9]\d{5}$/.test(cleanText(r.pinCode, 10)) ? { pinCode: cleanText(r.pinCode, 10) } : {}),
    totalVacancies: Math.max(0, Math.floor(Number(r.totalVacancies) || 0)),
    postNames: list(r.postNames),
    qualifications: mapQualifications(r) as JobQualification[],
    minAge,
    maxAge,
    ageLimit: cleanText(r.ageLimit, 200) || (minAge && maxAge ? `${minAge}–${maxAge} years` : ''),
    salary,
    salaryDisplay: salary,
    applicationFee: cleanText(r.applicationFee, 300),
    notificationDate: toIsoDate(r.notificationDate),
    applyStartDate: toIsoDate(r.applyStartDate),
    lastDateToApply: toIsoDate(r.lastDateToApply),
    examDate: toIsoDate(r.examDate),
    isWalkIn: r.isWalkIn === true,
    walkInVenue: cleanText(r.walkInVenue, 300),
    walkInInterviewDate: toIsoDate(r.walkInInterviewDate),
    officialApplyUrl: cleanUrl(r.officialApplyUrl),
    officialNotificationPdf: pdf,
    notificationPdfUrl: pdf,
    officialWebsite: cleanUrl(r.officialWebsite),
    imageUrl: cleanUrl(r.imageUrl),
    overview:
      cleanText(r.overview || r.description, 400) ||
      cleanText(`${organization} has notified: ${cleanText(r.title, 250)}.`, 400),
    descriptionHtml: textToHtml(r.description),
    noteHtml: textToHtml([r.remark, r.note].filter((v) => typeof v === 'string' && v).join('\n\n')),
    eligibilityCriteria: {
      education: cleanText(r.qualifications, 2000),
      nationality: cleanText(r.nationality, 600),
      experience: cleanText(r.experience, 600),
      physicalStandards: cleanText(r.physicalStandards, 600)
    },
    selectionProcess: list(r.selectionProcess),
    howToApply: list(r.howToApply),
    importantDates: rows(r.importantDates, (x) => {
      const event = cleanText(x.event, 150);
      const date = toIsoDate(x.date);
      return event && date ? { event, date, isPassed: false } : null;
    }),
    vacancyDetails: rows(r.vacancyDetails, (x) => {
      const post = cleanText(x.post, 200);
      return post
        ? { post, vacancies: Number(x.vacancies) || 0, qualification: cleanText(x.qualification, 600), payScale: cleanText(x.payScale, 150) }
        : null;
    }),
    ageRelaxation: rows(r.ageRelaxation, (x) => {
      const category = cleanText(x.category, 100);
      return category ? { category, relaxation: cleanText(x.relaxation, 150) } : null;
    }),
    feeDetails: rows(r.feeDetails, (x) => {
      const category = cleanText(x.category, 100);
      return category ? { category, fee: cleanText(x.fee, 150) } : null;
    }),
    faqs: rows(r.faqs, (x) => {
      const question = cleanText(x.question, 250);
      const answer = cleanText(x.answer, 1500);
      return question && answer ? { question, answer } : null;
    }),
    sourceAuthorityName: organization,
    seo: {
      metaTitle: cleanText(seo.metaTitle, 120),
      metaDescription: cleanText(seo.metaDescription, 300),
      keywords: list(seo.keywords, 20),
      ...(cleanText(seo.ogTitle, 120) ? { ogTitle: cleanText(seo.ogTitle, 120) } : {}),
      ...(cleanText(seo.ogDescription, 300) ? { ogDescription: cleanText(seo.ogDescription, 300) } : {})
    },
    marketing: marketingFor(r, organization)
  };
}

export class IngestService {
  public static async ingest(source: string, records: IngestRecord[]): Promise<IngestResult[]> {
    const results: IngestResult[] = [];

    for (const record of records) {
      const externalId = cleanText(record?.externalId, 150);
      try {
        const data = mapRecord(record || {});
        if (!externalId || !data.title || !data.organization) {
          results.push({ externalId, result: 'invalid', issues: ['externalId, title and organization are required'] });
          continue;
        }
        const evidence: Record<string, string> = {};
        if (record.evidence && typeof record.evidence === 'object') {
          for (const [k, v] of Object.entries(record.evidence).slice(0, 60)) evidence[cleanText(k, 50)] = cleanText(v, 300);
        }
        const outcome = await JobModel.upsertIngested(data, {
          externalId,
          source,
          sourceName: cleanText(record.sourceName, 200),
          sourceUrl: cleanUrl(record.sourceUrl),
          evidence,
          issues: list(record.validationIssues),
          hash: crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex')
        });

        const job = outcome.job;
        results.push({
          externalId,
          result: outcome.result,
          id: job?.id,
          status: job?.approvalStatus,
          issues: job ? checkQuality(job).blocking : [],
          duplicateOf: outcome.result === 'duplicate' ? job?.title : undefined,
          possibleDuplicates: outcome.result === 'duplicate' ? undefined : job?.possibleDuplicates
        });
      } catch (error) {
        results.push({ externalId, result: 'invalid', issues: [error instanceof Error ? error.message : 'Failed to process record'] });
      }
    }

    const count = (...r: IngestResult['result'][]) => results.filter((x) => r.includes(x.result)).length;
    AutomationModel.addLog({
      at: new Date().toISOString(),
      source,
      received: records.length,
      created: count('created'),
      updated: count('updated', 'update_pending'),
      duplicates: count('duplicate'),
      possibleDuplicates: results.filter((x) => x.possibleDuplicates?.length).length,
      invalid: count('invalid'),
      skipped: count('unchanged', 'ignored')
    });
    return results;
  }
}
