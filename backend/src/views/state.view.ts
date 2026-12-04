import { StateInfo } from '../types/state.types';
import { JobNotification } from '../types/job.types';
import { JobView } from './job.view';

export class StateView {
  public static renderState(state: StateInfo, stateJobs?: JobNotification[]) {
    return {
      ...state,
      portalUrl: `/jobs-by-state/${state.slug}/`,
      jobs: stateJobs ? JobView.renderList(stateJobs) : undefined
    };
  }

  public static renderList(states: StateInfo[]) {
    return states.map((s) => ({
      name: s.name,
      slug: s.slug,
      capital: s.capital,
      region: s.region,
      isUnionTerritory: Boolean(s.isUnionTerritory),
      pscName: s.pscName,
      pscFullName: s.pscFullName,
      description: s.description,
      seo: s.seo,
      pscWebsite: s.pscWebsite,
      activeJobsCount: s.activeJobsCount,
      totalVacancies: s.totalVacancies,
      keyRecruitments: s.keyRecruitments,
      portalUrl: `/jobs-by-state/${s.slug}/`
    }));
  }
}
