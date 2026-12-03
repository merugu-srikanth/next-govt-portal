import { StateInfo, StateQueryFilters } from '../types/state.types';
import { ALL_INDIAN_STATES } from '../data/seed-states';

export class StateModel {
  private static states: StateInfo[] = [...ALL_INDIAN_STATES];

  /**
   * Find states with optional search, region, and UT filters
   */
  public static async find(filters: StateQueryFilters = {}): Promise<StateInfo[]> {
    let result = [...this.states];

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

  /**
   * Find a single state by slug or name
   */
  public static async findOne(identifier: string): Promise<StateInfo | null> {
    const slug = identifier.toLowerCase().replace(/[^a-z0-9]/g, '');
    const state = this.states.find(
      (s) =>
        s.slug.toLowerCase().replace(/[^a-z0-9]/g, '') === slug ||
        s.name.toLowerCase().replace(/[^a-z0-9]/g, '') === slug
    );
    return state ? { ...state } : null;
  }

  /**
   * Update active job count or details for a state
   */
  public static async update(
    slug: string,
    updates: Partial<StateInfo>
  ): Promise<StateInfo | null> {
    const index = this.states.findIndex(
      (s) => s.slug.toLowerCase() === slug.toLowerCase()
    );
    if (index === -1) return null;

    this.states[index] = {
      ...this.states[index],
      ...updates
    };

    return { ...this.states[index] };
  }

  /**
   * Get overall states statistics
   */
  public static async getStatistics() {
    const totalStates = this.states.filter((s) => !s.isUnionTerritory).length;
    const totalUTs = this.states.filter((s) => s.isUnionTerritory).length;
    const totalActiveJobs = this.states.reduce(
      (acc, s) => acc + (s.activeJobsCount || 0),
      0
    );

    const regionCounts: Record<string, number> = {};
    for (const s of this.states) {
      regionCounts[s.region] = (regionCounts[s.region] || 0) + 1;
    }

    return {
      totalEntities: this.states.length,
      totalStates,
      totalUTs,
      totalActiveJobs,
      regionCounts
    };
  }
}
