export interface ReportCount {
  name: string;
  jobs: number;
  vacancies: number;
}

export interface ReportDay {
  date: string;
  added: number;
  published: number;
  vacancies: number;
  siteViews: number;
  jobViews: number;
}

export interface JobReport {
  generatedAt: string;
  today: string;
  days: number;
  filters: { department: string; state: string; origin: string };
  approval: { all: number; draft: number; pending: number; approved: number; rejected: number };
  live: {
    jobs: number;
    vacancies: number;
    open: number;
    openVacancies: number;
    upcoming: number;
    closed: number;
    walkIn: number;
    closingIn7: number;
  };
  activity: {
    addedToday: number;
    addedYesterday: number;
    addedThisWeek: number;
    addedInPeriod: number;
    publishedToday: number;
    publishedYesterday: number;
    publishedThisWeek: number;
    publishedInPeriod: number;
    vacanciesAddedToday: number;
    aiPending: number;
    incomingUpdates: number;
  };
  views: { siteToday: number; siteTotal: number; siteInPeriod: number; jobPagesInPeriod: number };
  daily: ReportDay[];
  deadlines: { today: number; next3: number; next7: number; next30: number; later: number; notSet: number; passed: number };
  byStatus: Array<{ name: string; jobs: number }>;
  byOrigin: ReportCount[];
  byDepartment: ReportCount[];
  byState: ReportCount[];
  byQualification: ReportCount[];
  departments: string[];
  states: string[];
  topViewed: Array<{ id: string; title: string; slug: string; total: number; today: number; last7: number }>;
  closingSoon: Array<{ id: string; title: string; slug: string; lastDateToApply: string; daysLeft: number; vacancies: number }>;
  recent: Array<{ id: string; title: string; slug: string; addedAt: string; approvalStatus: string; origin: string; vacancies: number }>;
}
