import { SiteSettingsData, SiteSettingsState } from '../types/common.types';
import { DEFAULT_SITE_SETTINGS } from '../data/seed-cms';
import { JsonStore } from '../utils/json-store';

const SETTINGS_FILE = 'site-settings.json';
const OLD_HOURS = 'Mon–Sat (10 AM – 6 PM IST)';

function mergeSettings(
  base: SiteSettingsData,
  updates: Partial<SiteSettingsData>
): SiteSettingsData {
  return {
    branding: { ...base.branding, ...(updates.branding || {}) },
    theme: { ...base.theme, ...(updates.theme || {}) },
    hero: { ...base.hero, ...(updates.hero || {}) },
    headerNav: updates.headerNav ?? base.headerNav,
    leftSidebarLinks: updates.leftSidebarLinks ?? base.leftSidebarLinks,
    rightQuickLinks: updates.rightQuickLinks ?? base.rightQuickLinks,
    footer: { ...base.footer, ...(updates.footer || {}) },
    seo: { ...base.seo, ...(updates.seo || {}) }
  };
}

export class SiteSettingsModel {
  private static loadState(): SiteSettingsState {
    const state = JsonStore.read<SiteSettingsState>(SETTINGS_FILE, () => ({
      published: DEFAULT_SITE_SETTINGS,
      pending: null,
      approvalStatus: 'approved',
      approvedAt: '2026-12-01T00:00:00.000Z',
      approvedBy: 'admin@bharatrojgar.in'
    }));
    // The site is open 24/7: replace the first default text where nobody has changed it
    for (const s of [state.published, state.pending]) {
      if (s?.branding.editorialHours === OLD_HOURS) {
        s.branding = { ...s.branding, editorialHours: DEFAULT_SITE_SETTINGS.branding.editorialHours };
      }
    }
    return state;
  }

  private static saveState(state: SiteSettingsState): void {
    JsonStore.write(SETTINGS_FILE, state);
  }

  /**
   * Public settings: strictly returns ONLY approved & published branding, colors, logo, favicon, nav & SEO
   */
  public static async getPublished(): Promise<SiteSettingsData> {
    const state = this.loadState();
    return state.published;
  }

  /**
   * Admin view: returns both published and any pending draft awaiting approval
   */
  public static async getAdminState(): Promise<SiteSettingsState> {
    return this.loadState();
  }

  /**
   * Save changes as a Pending Draft (does NOT go live on Enduser until Admin approves!)
   */
  public static async saveDraft(
    updates: Partial<SiteSettingsData>,
    adminEmail: string
  ): Promise<SiteSettingsState> {
    const state = this.loadState();
    const base = state.pending || state.published;
    const nextPending = mergeSettings(base, updates);

    const nextState: SiteSettingsState = {
      ...state,
      pending: nextPending,
      approvalStatus: 'pending',
      updatedAt: new Date().toISOString(),
      updatedBy: adminEmail,
      rejectionReason: undefined
    };

    this.saveState(nextState);
    return nextState;
  }

  /**
   * Admin approves pending site settings -> makes colors, logo, favicon, SEO, nav live on Enduser
   */
  public static async approvePending(adminEmail: string): Promise<SiteSettingsState> {
    const state = this.loadState();
    if (!state.pending) {
      return state;
    }

    const nextState: SiteSettingsState = {
      published: state.pending,
      pending: null,
      approvalStatus: 'approved',
      updatedAt: state.updatedAt,
      updatedBy: state.updatedBy,
      approvedAt: new Date().toISOString(),
      approvedBy: adminEmail
    };

    this.saveState(nextState);
    return nextState;
  }

  /**
   * Reject pending site settings draft (keeps live published site unchanged)
   */
  public static async rejectPending(
    adminEmail: string,
    reason?: string
  ): Promise<SiteSettingsState> {
    const state = this.loadState();
    const nextState: SiteSettingsState = {
      ...state,
      approvalStatus: 'rejected',
      rejectionReason: reason || `Rejected by ${adminEmail}`
    };
    this.saveState(nextState);
    return nextState;
  }

  /**
   * Discard pending draft and revert draft editor to current published settings
   */
  public static async discardDraft(): Promise<SiteSettingsState> {
    const state = this.loadState();
    const nextState: SiteSettingsState = {
      ...state,
      pending: null,
      approvalStatus: 'approved',
      rejectionReason: undefined
    };
    this.saveState(nextState);
    return nextState;
  }
}
