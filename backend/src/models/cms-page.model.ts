import { ApprovalStatus, CmsPageContent, SeoMetadata } from '../types/common.types';
import { SEED_CMS_PAGES } from '../data/seed-cms';
import { JsonStore } from '../utils/json-store';

const CMS_PAGES_FILE = 'cms-pages.json';

function toSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function buildAutoPageSeo(page: Partial<CmsPageContent>, slug: string): SeoMetadata {
  const existing = page.seo || {};
  return {
    metaTitle: existing.metaTitle?.trim() || page.title || page.mainHeading || 'Government Portal Guide',
    metaDescription:
      existing.metaDescription?.trim() ||
      page.quickAnswer ||
      page.subtitle ||
      'Verified Indian government recruitment guide and official links.',
    keywords:
      existing.keywords && existing.keywords.length > 0
        ? existing.keywords
        : page.keywords || [page.title || slug, 'sarkari job hub'],
    canonicalUrl: existing.canonicalUrl?.trim() || (slug === 'home' ? '/' : `/${slug}`),
    ogTitle: existing.ogTitle?.trim() || existing.metaTitle || page.title,
    ogDescription: existing.ogDescription?.trim() || existing.metaDescription || page.subtitle,
    ogImage: existing.ogImage?.trim() || '',
    noIndex: Boolean(existing.noIndex)
  };
}

const CMS_UPGRADES_FILE = 'cms-upgrades.json';
const ABOUT_UPGRADE = 'about-2026-12';

export class CmsPageModel {
  private static loadPages(): CmsPageContent[] {
    const pages = JsonStore.read<CmsPageContent[]>(CMS_PAGES_FILE, () => [...SEED_CMS_PAGES]);
    return this.applyContentUpgrades(pages);
  }

  /**
   * One-time content refreshes of built-in pages (e.g. the new About Us text). Each runs once; after that
   * admins can edit the page as usual and their changes are kept.
   */
  private static applyContentUpgrades(pages: CmsPageContent[]): CmsPageContent[] {
    const done = JsonStore.read<Record<string, boolean>>(CMS_UPGRADES_FILE, () => ({}));
    if (done[ABOUT_UPGRADE]) return pages;
    const fresh = SEED_CMS_PAGES.find((p) => p.slug === 'about');
    if (fresh) {
      const i = pages.findIndex((p) => p.slug === 'about');
      const updated = { ...fresh, id: i >= 0 ? pages[i].id : fresh.id, updatedAt: new Date().toISOString() };
      if (i >= 0) pages[i] = updated;
      else pages.push(updated);
      this.savePages(pages);
    }
    JsonStore.write(CMS_UPGRADES_FILE, { ...done, [ABOUT_UPGRADE]: true });
    return pages;
  }

  private static savePages(pages: CmsPageContent[]): void {
    JsonStore.write(CMS_PAGES_FILE, pages);
  }

  public static async findAll(approvalStatus?: ApprovalStatus | 'all'): Promise<CmsPageContent[]> {
    const pages = this.loadPages();
    if (approvalStatus && approvalStatus !== 'all') {
      return pages.filter((p) => p.approvalStatus === approvalStatus);
    }
    return pages;
  }

  /**
   * Public pages: returns ONLY publishedSnapshot (last admin-approved content) for active pages
   */
  public static async findPublicAll(): Promise<Array<Omit<CmsPageContent, 'publishedSnapshot'>>> {
    const pages = this.loadPages();
    return pages
      .filter((p) => p.isActive && p.publishedSnapshot)
      .map((p) => p.publishedSnapshot as Omit<CmsPageContent, 'publishedSnapshot'>);
  }

  public static async findBySlug(
    slug: string,
    onlyApproved = false
  ): Promise<CmsPageContent | null> {
    const pages = this.loadPages();
    const norm = slug.toLowerCase().trim();
    const found = pages.find(
      (p) => p.slug.toLowerCase() === norm || p.id === slug
    );
    if (!found) return null;

    if (onlyApproved) {
      if (!found.isActive || !found.publishedSnapshot) return null;
      return { ...found.publishedSnapshot };
    }

    return { ...found };
  }

  /**
   * Create or update a CMS page -> always lands as 'pending' approval.
   * Existing publishedSnapshot remains untouched until admin approves.
   */
  public static async upsertDraft(
    slugOrId: string,
    payload: Partial<CmsPageContent>,
    submittedBy = 'admin'
  ): Promise<CmsPageContent> {
    const pages = this.loadPages();
    const cleanSlug = toSlug(payload.slug || slugOrId || payload.title || `page-${Date.now()}`);
    const index = pages.findIndex(
      (p) => p.slug.toLowerCase() === cleanSlug || p.id === slugOrId
    );

    const nowIso = new Date().toISOString();

    if (index >= 0) {
      const existing = pages[index];
      const updated: CmsPageContent = {
        ...existing,
        ...payload,
        id: existing.id,
        slug: existing.slug,
        sections: payload.sections ?? existing.sections,
        faqs: payload.faqs ?? existing.faqs,
        approvalStatus: 'pending',
        submittedBy,
        submittedAt: nowIso,
        updatedAt: nowIso,
        rejectionReason: undefined,
        publishedSnapshot: existing.publishedSnapshot ?? null
      };
      updated.seo = buildAutoPageSeo(updated, updated.slug);
      pages[index] = updated;
      this.savePages(pages);
      return { ...updated };
    }

    const created: CmsPageContent = {
      id: `page-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      slug: cleanSlug,
      title: payload.title || cleanSlug,
      pageType: payload.pageType || 'custom',
      eyebrow: payload.eyebrow || 'Career Guide',
      mainHeading: payload.mainHeading || payload.title || cleanSlug,
      subtitle: payload.subtitle || '',
      quickAnswerTitle: payload.quickAnswerTitle || '',
      quickAnswer: payload.quickAnswer || '',
      lastReviewed: payload.lastReviewed || 'Updated December 2026',
      keywords: payload.keywords || [],
      sections: payload.sections || [],
      checklistTitle: payload.checklistTitle,
      checklist: payload.checklist,
      highlightCards: payload.highlightCards,
      faqs: payload.faqs || [],
      seo: buildAutoPageSeo(payload, cleanSlug),
      isActive: payload.isActive ?? true,
      approvalStatus: 'pending',
      submittedBy,
      submittedAt: nowIso,
      updatedAt: nowIso,
      publishedSnapshot: null
    };

    pages.push(created);
    this.savePages(pages);
    return { ...created };
  }

  public static async createMany(
    items: Array<Partial<CmsPageContent>>,
    submittedBy = 'admin'
  ): Promise<CmsPageContent[]> {
    const results: CmsPageContent[] = [];
    for (const item of items) {
      if (!item.slug && !item.title) continue;
      const saved = await this.upsertDraft(item.slug || item.title || '', item, submittedBy);
      results.push(saved);
    }
    return results;
  }

  public static async setApproval(
    idOrSlug: string,
    status: ApprovalStatus,
    adminEmail: string,
    rejectionReason?: string
  ): Promise<CmsPageContent | null> {
    const pages = this.loadPages();
    const index = pages.findIndex(
      (p) => p.id === idOrSlug || p.slug.toLowerCase() === idOrSlug.toLowerCase()
    );
    if (index === -1) return null;

    const nowIso = new Date().toISOString();
    const current = pages[index];

    if (status === 'approved') {
      const { publishedSnapshot: _omit, ...rest } = current;
      const approvedData: Omit<CmsPageContent, 'publishedSnapshot'> = {
        ...rest,
        approvalStatus: 'approved',
        approvedBy: adminEmail,
        approvedAt: nowIso,
        rejectionReason: undefined
      };
      pages[index] = {
        ...approvedData,
        publishedSnapshot: { ...approvedData }
      };
    } else {
      pages[index] = {
        ...current,
        approvalStatus: status,
        rejectionReason: status === 'rejected' ? (rejectionReason || 'Rejected by admin') : undefined
      };
    }

    this.savePages(pages);
    return { ...pages[index] };
  }

  public static async bulkSetApproval(
    ids: string[],
    status: ApprovalStatus,
    adminEmail: string,
    rejectionReason?: string
  ): Promise<number> {
    let count = 0;
    for (const id of ids) {
      const updated = await this.setApproval(id, status, adminEmail, rejectionReason);
      if (updated) count++;
    }
    return count;
  }

  public static async delete(idOrSlug: string): Promise<boolean> {
    const pages = this.loadPages();
    const filtered = pages.filter(
      (p) => p.id !== idOrSlug && p.slug.toLowerCase() !== idOrSlug.toLowerCase()
    );
    if (filtered.length === pages.length) return false;
    this.savePages(filtered);
    return true;
  }
}
