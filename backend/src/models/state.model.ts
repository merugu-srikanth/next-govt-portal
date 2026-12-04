import { StateInfo, StateQueryFilters } from '../types/state.types';
import { ApprovalStatus, SeoMetadata } from '../types/common.types';
import { ALL_INDIAN_STATES } from '../data/seed-states';
import { JsonStore } from '../utils/json-store';

const STATES_FILE = 'states.json';

function toSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function buildAutoStateSeo(state: Partial<StateInfo>, slug: string): SeoMetadata {
  const existing = state.seo || {};
  const name = state.name || 'State';
  const psc = state.pscName || 'State PSC';
  return {
    metaTitle:
      existing.metaTitle?.trim() ||
      `${name} Govt Jobs 2026 – ${psc}, Police & State Vacancies`,
    metaDescription:
      existing.metaDescription?.trim() ||
      `Latest ${name} Government jobs, ${psc} recruitment notifications, eligibility rules, and official portal links (${state.pscWebsite || ''}).`,
    keywords:
      existing.keywords && existing.keywords.length > 0
        ? existing.keywords
        : [`${name} govt jobs`, `${psc} recruitment`, `${name} sarkari naukri`],
    canonicalUrl: existing.canonicalUrl?.trim() || `/jobs-by-state/${slug}`,
    noIndex: Boolean(existing.noIndex)
  };
}

function normalizeStateDefaults(
  raw: Partial<StateInfo>,
  submittedBy = 'admin',
  forcePending = true
): StateInfo {
  const name = (raw.name || 'New State').trim();
  const slug = toSlug(raw.slug || name);
  const nowIso = new Date().toISOString();
  const approvalStatus: ApprovalStatus = forcePending
    ? 'pending'
    : (raw.approvalStatus || 'approved');

  const normalized: StateInfo = {
    name,
    slug,
    capital: raw.capital || name,
    region: raw.region || 'Central',
    isUnionTerritory: Boolean(raw.isUnionTerritory),
    pscName: raw.pscName || `${name.slice(0, 3).toUpperCase()}PSC`,
    pscFullName: raw.pscFullName || `${name} Public Service Commission`,
    pscWebsite: raw.pscWebsite || 'https://www.india.gov.in/',
    activeJobsCount: Number(raw.activeJobsCount) || 0,
    totalVacancies: raw.totalVacancies || '0+',
    keyRecruitments:
      Array.isArray(raw.keyRecruitments) && raw.keyRecruitments.length > 0
        ? raw.keyRecruitments
        : ['State PSC', 'State Police'],
    color: raw.color || '#2563EB',
    bgColor: raw.bgColor || 'bg-blue-50',
    borderColor: raw.borderColor || 'border-blue-200',
    highlightBadge: raw.highlightBadge,
    highlightColor: raw.highlightColor,
    description:
      raw.description ||
      `Verified government recruitment drives across ${name} including ${raw.pscName || 'State PSC'} and state departments.`,
    approvalStatus,
    submittedBy: raw.submittedBy || submittedBy,
    submittedAt: raw.submittedAt || nowIso,
    approvedBy: approvalStatus === 'approved' ? (raw.approvedBy || 'admin@bharatrojgar.in') : undefined,
    approvedAt: approvalStatus === 'approved' ? (raw.approvedAt || nowIso) : undefined,
    rejectionReason: raw.rejectionReason
  };

  normalized.seo = buildAutoStateSeo({ ...normalized, seo: raw.seo }, slug);
  return normalized;
}

export class StateModel {
  private static loadStates(): StateInfo[] {
    return JsonStore.read<StateInfo[]>(STATES_FILE, () =>
      ALL_INDIAN_STATES.map((s) =>
        normalizeStateDefaults(
          { ...s, approvalStatus: 'approved', submittedBy: 'seed' },
          'seed',
          false
        )
      )
    );
  }

  private static saveStates(states: StateInfo[]): void {
    JsonStore.write(STATES_FILE, states);
  }

  public static async find(filters: StateQueryFilters = {}): Promise<StateInfo[]> {
    let result = this.loadStates();

    if (filters.onlyApproved) {
      result = result.filter((s) => s.approvalStatus === 'approved');
    } else if (filters.approvalStatus && filters.approvalStatus !== 'all') {
      result = result.filter((s) => (s.approvalStatus || 'approved') === filters.approvalStatus);
    }

    if (filters.region) {
      result = result.filter(
        (s) => s.region.toLowerCase() === filters.region?.toLowerCase()
      );
    }

    if (filters.isUnionTerritory !== undefined) {
      result = result.filter(
        (s) => Boolean(s.isUnionTerritory) === filters.isUnionTerritory
      );
    }

    if (filters.search && filters.search.trim().length > 0) {
      const q = filters.search.toLowerCase().trim();
      result = result.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.capital.toLowerCase().includes(q) ||
          s.pscName.toLowerCase().includes(q) ||
          s.keyRecruitments.some((k) => k.toLowerCase().includes(q))
      );
    }

    return result;
  }

  public static async findOne(
    identifier: string,
    onlyApproved = false
  ): Promise<StateInfo | null> {
    const states = this.loadStates();
    const slug = identifier.toLowerCase().replace(/[^a-z0-9]/g, '');
    const state = states.find(
      (s) =>
        (s.slug.toLowerCase().replace(/[^a-z0-9]/g, '') === slug ||
          s.name.toLowerCase().replace(/[^a-z0-9]/g, '') === slug) &&
        (!onlyApproved || s.approvalStatus === 'approved')
    );
    return state ? { ...state } : null;
  }

  public static async create(
    raw: Partial<StateInfo>,
    submittedBy = 'admin'
  ): Promise<StateInfo> {
    const states = this.loadStates();
    const created = normalizeStateDefaults(raw, submittedBy, true);
    const exists = states.some((s) => s.slug === created.slug);
    if (exists) {
      created.slug = `${created.slug}-${Date.now().toString().slice(-4)}`;
    }
    states.unshift(created);
    this.saveStates(states);
    return { ...created };
  }

  public static async createMany(
    items: Array<Partial<StateInfo>>,
    submittedBy = 'admin'
  ): Promise<StateInfo[]> {
    const states = this.loadStates();
    const created: StateInfo[] = [];

    for (const item of items) {
      if (!item.name) continue;
      const normalized = normalizeStateDefaults(item, submittedBy, true);
      const existingIndex = states.findIndex((s) => s.slug === normalized.slug);
      if (existingIndex >= 0) {
        states[existingIndex] = { ...states[existingIndex], ...normalized };
      } else {
        states.push(normalized);
      }
      created.push(normalized);
    }

    this.saveStates(states);
    return created;
  }

  public static async update(
    slug: string,
    updates: Partial<StateInfo>,
    submittedBy = 'admin'
  ): Promise<StateInfo | null> {
    const states = this.loadStates();
    const index = states.findIndex(
      (s) => s.slug.toLowerCase() === slug.toLowerCase()
    );
    if (index === -1) return null;

    const merged: StateInfo = {
      ...states[index],
      ...updates,
      slug: states[index].slug,
      approvalStatus: 'pending',
      submittedBy,
      submittedAt: new Date().toISOString(),
      rejectionReason: undefined
    };
    merged.seo = buildAutoStateSeo(merged, merged.slug);

    states[index] = merged;
    this.saveStates(states);
    return { ...merged };
  }

  public static async setApproval(
    slug: string,
    status: ApprovalStatus,
    adminEmail: string,
    rejectionReason?: string
  ): Promise<StateInfo | null> {
    const states = this.loadStates();
    const index = states.findIndex((s) => s.slug.toLowerCase() === slug.toLowerCase());
    if (index === -1) return null;

    const nowIso = new Date().toISOString();
    states[index] = {
      ...states[index],
      approvalStatus: status,
      approvedBy: status === 'approved' ? adminEmail : states[index].approvedBy,
      approvedAt: status === 'approved' ? nowIso : states[index].approvedAt,
      rejectionReason: status === 'rejected' ? (rejectionReason || 'Rejected by admin') : undefined
    };

    this.saveStates(states);
    return { ...states[index] };
  }

  public static async bulkSetApproval(
    slugs: string[],
    status: ApprovalStatus,
    adminEmail: string,
    rejectionReason?: string
  ): Promise<number> {
    const states = this.loadStates();
    const slugSet = new Set(slugs.map((s) => s.toLowerCase()));
    const nowIso = new Date().toISOString();
    let count = 0;

    for (let i = 0; i < states.length; i++) {
      if (slugSet.has(states[i].slug.toLowerCase())) {
        states[i] = {
          ...states[i],
          approvalStatus: status,
          approvedBy: status === 'approved' ? adminEmail : states[i].approvedBy,
          approvedAt: status === 'approved' ? nowIso : states[i].approvedAt,
          rejectionReason: status === 'rejected' ? (rejectionReason || 'Bulk rejected') : undefined
        };
        count++;
      }
    }

    if (count > 0) this.saveStates(states);
    return count;
  }

  public static async delete(slug: string): Promise<boolean> {
    const states = this.loadStates();
    const filtered = states.filter((s) => s.slug.toLowerCase() !== slug.toLowerCase());
    if (filtered.length === states.length) return false;
    this.saveStates(filtered);
    return true;
  }

  public static async getStatistics(onlyApproved = true) {
    const allStates = this.loadStates();
    const states = onlyApproved
      ? allStates.filter((s) => s.approvalStatus === 'approved')
      : allStates;

    const totalStates = states.filter((s) => !s.isUnionTerritory).length;
    const totalUTs = states.filter((s) => s.isUnionTerritory).length;
    const totalActiveJobs = states.reduce(
      (acc, s) => acc + (s.activeJobsCount || 0),
      0
    );

    const regionCounts: Record<string, number> = {};
    for (const s of states) {
      regionCounts[s.region] = (regionCounts[s.region] || 0) + 1;
    }

    return {
      totalEntities: states.length,
      totalStates,
      totalUTs,
      totalActiveJobs,
      pendingApprovalCount: allStates.filter((s) => s.approvalStatus === 'pending').length,
      regionCounts
    };
  }
}
