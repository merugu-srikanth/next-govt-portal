import { JobNotification, JobStatus } from '@/types/job';
import { ALL_JOBS } from './jobs-data';

export function getAllJobs(): JobNotification[] {
  return ALL_JOBS;
}

export function getJobBySlug(slug: string): JobNotification | undefined {
  const normalized = slug.toLowerCase().trim().replace(/\/$/, '');
  return ALL_JOBS.find((job) => job.slug.toLowerCase() === normalized);
}

export function getJobsByStatus(status: JobStatus): JobNotification[] {
  return ALL_JOBS.filter((job) => job.status.toLowerCase() === status.toLowerCase());
}

export function getWalkInJobs(): JobNotification[] {
  return ALL_JOBS.filter((job) => job.isWalkIn === true);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getJobsByDepartment(deptSlug: string): { name: string; jobs: JobNotification[] } {
  const normSlug = deptSlug.toLowerCase().trim();
  const matched = ALL_JOBS.filter((j) => slugify(j.department) === normSlug);
  const name = matched.length > 0 ? matched[0].department : normSlug.replace(/-/g, ' ').toUpperCase();
  return { name, jobs: matched };
}

export function getJobsByQualification(qualSlug: string): { name: string; jobs: JobNotification[] } {
  const normSlug = qualSlug.toLowerCase().trim();
  const matched = ALL_JOBS.filter((j) =>
    j.qualifications.some((q) => slugify(q) === normSlug)
  );
  let name = normSlug.replace(/-/g, ' ');
  if (matched.length > 0) {
    const foundQual = matched[0].qualifications.find((q) => slugify(q) === normSlug);
    if (foundQual) name = foundQual;
  }
  return { name, jobs: matched };
}

export function getJobsByState(stateSlug: string): { name: string; jobs: JobNotification[] } {
  const normSlug = stateSlug.toLowerCase().trim();
  const matched = ALL_JOBS.filter((j) =>
    j.state.some((s) => slugify(s) === normSlug)
  );
  let name = normSlug.replace(/-/g, ' ');
  if (matched.length > 0) {
    const foundState = matched[0].state.find((s) => slugify(s) === normSlug);
    if (foundState) name = foundState;
  }
  return { name, jobs: matched };
}

export function getJobsByPost(postSlug: string): { name: string; jobs: JobNotification[] } {
  const normSlug = postSlug.toLowerCase().trim();
  const matched = ALL_JOBS.filter((j) =>
    j.postNames.some((p) => slugify(p) === normSlug)
  );
  let name = normSlug.replace(/-/g, ' ');
  if (matched.length > 0) {
    const foundPost = matched[0].postNames.find((p) => slugify(p) === normSlug);
    if (foundPost) name = foundPost;
  }
  return { name, jobs: matched };
}

export function getRelatedJobs(currentJob: JobNotification, limit: number = 3): JobNotification[] {
  return ALL_JOBS.filter(
    (job) =>
      job.id !== currentJob.id &&
      (job.department === currentJob.department ||
        job.qualifications.some((q) => currentJob.qualifications.includes(q)) ||
        job.status === currentJob.status)
  ).slice(0, limit);
}

export function getAllTaxonomies() {
  const departmentsMap = new Map<string, number>();
  const qualificationsMap = new Map<string, number>();
  const statesMap = new Map<string, number>();
  const postsMap = new Map<string, number>();
  const statusesMap = new Map<string, number>();

  ALL_JOBS.forEach((job) => {
    // Dept
    departmentsMap.set(job.department, (departmentsMap.get(job.department) || 0) + 1);

    // Qualifications
    job.qualifications.forEach((q) => {
      qualificationsMap.set(q, (qualificationsMap.get(q) || 0) + 1);
    });

    // States
    job.state.forEach((s) => {
      statesMap.set(s, (statesMap.get(s) || 0) + 1);
    });

    // Posts
    job.postNames.forEach((p) => {
      postsMap.set(p, (postsMap.get(p) || 0) + 1);
    });

    // Status
    statusesMap.set(job.status, (statusesMap.get(job.status) || 0) + 1);
  });

  return {
    departments: Array.from(departmentsMap.entries()).map(([name, count]) => ({
      name,
      slug: slugify(name),
      count
    })),
    qualifications: Array.from(qualificationsMap.entries()).map(([name, count]) => ({
      name,
      slug: slugify(name),
      count
    })),
    states: Array.from(statesMap.entries()).map(([name, count]) => ({
      name,
      slug: slugify(name),
      count
    })),
    posts: Array.from(postsMap.entries()).map(([name, count]) => ({
      name,
      slug: slugify(name),
      count
    })),
    statuses: Array.from(statusesMap.entries()).map(([name, count]) => ({
      name,
      count
    }))
  };
}
