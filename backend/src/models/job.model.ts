import { JobNotification, JobQueryFilters } from '../types/job.types';
import { PaginationMeta } from '../types/common.types';
import { SEED_JOBS } from '../data/seed-jobs';

export class JobModel {
  // In-memory collection simulating a database table/collection
  private static jobs: JobNotification[] = [...SEED_JOBS];

  /**
   * Find jobs with filtering, sorting, and pagination
   */
  public static async find(filters: JobQueryFilters = {}): Promise<{
    jobs: JobNotification[];
    meta: PaginationMeta;
  }> {
    let result = [...this.jobs];

    // 1. Text search across title, organization, cadre, postNames, department
    if (filters.query && filters.query.trim().length > 0) {
      const q = filters.query.toLowerCase().trim();
      result = result.filter(
        (j) =>
          j.title.toLowerCase().includes(q) ||
          j.organization.toLowerCase().includes(q) ||
          j.department.toLowerCase().includes(q) ||
          j.postNames.some((p) => p.toLowerCase().includes(q)) ||
          j.state.some((s) => s.toLowerCase().includes(q))
      );
    }

    // 2. Department filter
    if (filters.department && filters.department.trim().length > 0) {
      const dept = filters.department.toLowerCase().replace(/[^a-z0-9]/g, '');
      result = result.filter(
        (j) => j.department.toLowerCase().replace(/[^a-z0-9]/g, '') === dept
      );
    }

    // 3. Qualification filter
    if (filters.qualification && filters.qualification.trim().length > 0) {
      const qual = filters.qualification.toLowerCase().replace(/[^a-z0-9]/g, '');
      result = result.filter((j) =>
        j.qualifications.some(
          (q) => q.toLowerCase().replace(/[^a-z0-9]/g, '') === qual
        )
      );
    }

    // 4. State filter
    if (filters.state && filters.state.trim().length > 0) {
      const stateQuery = filters.state.toLowerCase().replace(/[^a-z0-9]/g, '');
      result = result.filter(
        (j) =>
          j.state.some(
            (s) =>
              s.toLowerCase().replace(/[^a-z0-9]/g, '') === stateQuery ||
              s.toLowerCase() === 'all india'
          )
      );
    }

    // 5. Status filter
    if (filters.status) {
      result = result.filter((j) => j.status === filters.status);
    }

    // 6. Walk-in filter
    if (filters.isWalkIn !== undefined) {
      result = result.filter((j) => j.isWalkIn === filters.isWalkIn);
    }

    // 7. Salary range filter
    if (filters.minSalary !== undefined) {
      result = result.filter((j) => (j.minSalary || 0) >= (filters.minSalary || 0));
    }
    if (filters.maxSalary !== undefined) {
      result = result.filter((j) => (j.maxSalary || Infinity) <= (filters.maxSalary || Infinity));
    }

    // 8. Sorting
    switch (filters.sortBy) {
      case 'closing-soon':
        result.sort(
          (a, b) =>
            new Date(a.lastDateToApply).getTime() -
            new Date(b.lastDateToApply).getTime()
        );
        break;
      case 'vacancies-desc':
        result.sort((a, b) => b.totalVacancies - a.totalVacancies);
        break;
      case 'popular':
        result.sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0));
        break;
      case 'latest':
      default:
        result.sort(
          (a, b) =>
            new Date(b.notificationDate).getTime() -
            new Date(a.notificationDate).getTime()
        );
        break;
    }

    // 9. Pagination
    const page = Math.max(1, filters.page || 1);
    const limit = Math.max(1, Math.min(100, filters.limit || 10));
    const totalItems = result.length;
    const totalPages = Math.ceil(totalItems / limit) || 1;
    const startIndex = (page - 1) * limit;
    const paginatedItems = result.slice(startIndex, startIndex + limit);

    const meta: PaginationMeta = {
      page,
      limit,
      totalItems,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1
    };

    return { jobs: paginatedItems, meta };
  }

  /**
   * Find a single job by slug or ID
   */
  public static async findOne(identifier: string): Promise<JobNotification | null> {
    const job = this.jobs.find(
      (j) => j.id === identifier || j.slug === identifier
    );
    return job ? { ...job } : null;
  }

  /**
   * Create a new job notification
   */
  public static async create(
    jobData: Omit<JobNotification, 'id' | 'slug'> & { slug?: string }
  ): Promise<JobNotification> {
    const slug =
      jobData.slug ||
      jobData.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

    const newJob: JobNotification = {
      ...jobData,
      id: `job-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      slug,
      viewsCount: 0,
      lastUpdated: new Date().toISOString().split('T')[0]
    };

    this.jobs.unshift(newJob);
    return { ...newJob };
  }

  /**
   * Update an existing job notification
   */
  public static async update(
    id: string,
    updates: Partial<JobNotification>
  ): Promise<JobNotification | null> {
    const index = this.jobs.findIndex((j) => j.id === id || j.slug === id);
    if (index === -1) return null;

    this.jobs[index] = {
      ...this.jobs[index],
      ...updates,
      lastUpdated: new Date().toISOString().split('T')[0]
    };

    return { ...this.jobs[index] };
  }

  /**
   * Delete a job notification
   */
  public static async delete(id: string): Promise<boolean> {
    const initialLen = this.jobs.length;
    this.jobs = this.jobs.filter((j) => j.id !== id && j.slug !== id);
    return this.jobs.length < initialLen;
  }

  /**
   * Increment view counter for analytics
   */
  public static async incrementViews(id: string): Promise<void> {
    const job = this.jobs.find((j) => j.id === id || j.slug === id);
    if (job) {
      job.viewsCount = (job.viewsCount || 0) + 1;
    }
  }

  /**
   * Get dynamic aggregation taxonomies
   */
  public static async getTaxonomies() {
    const deptMap = new Map<string, number>();
    const qualMap = new Map<string, number>();
    const stateMap = new Map<string, number>();
    const statusMap = new Map<string, number>();

    for (const job of this.jobs) {
      deptMap.set(job.department, (deptMap.get(job.department) || 0) + 1);
      statusMap.set(job.status, (statusMap.get(job.status) || 0) + 1);

      job.qualifications.forEach((q) => {
        qualMap.set(q, (qualMap.get(q) || 0) + 1);
      });

      job.state.forEach((s) => {
        stateMap.set(s, (stateMap.get(s) || 0) + 1);
      });
    }

    const toSlug = (text: string) =>
      text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    return {
      totalJobs: this.jobs.length,
      totalVacancies: this.jobs.reduce((acc, j) => acc + (j.totalVacancies || 0), 0),
      departments: Array.from(deptMap.entries()).map(([name, count]) => ({
        name,
        slug: toSlug(name),
        count
      })),
      qualifications: Array.from(qualMap.entries()).map(([name, count]) => ({
        name,
        slug: toSlug(name),
        count
      })),
      states: Array.from(stateMap.entries()).map(([name, count]) => ({
        name,
        slug: toSlug(name),
        count
      })),
      statuses: Array.from(statusMap.entries()).map(([name, count]) => ({
        name,
        count
      }))
    };
  }
}
