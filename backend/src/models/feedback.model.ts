import { JsonStore } from '../utils/json-store';

const FEEDBACK_FILE = 'feedback.json';
const MAX_KEEP = 5000;

export interface PageFeedback {
  id: string;
  /** Page the visitor was on, e.g. /jobs/ssc-cgl-recruitment-2026 */
  pagePath: string;
  pageTitle: string;
  /** 1–5 stars, if given */
  rating?: number;
  /** "Was this page helpful?" */
  helpful?: 'yes' | 'no';
  message: string;
  name?: string;
  createdAt: string;
  status: 'new' | 'read';
}

export class FeedbackModel {
  private static load(): PageFeedback[] {
    return JsonStore.read<PageFeedback[]>(FEEDBACK_FILE, () => []);
  }

  private static save(items: PageFeedback[]): void {
    JsonStore.write(FEEDBACK_FILE, items.slice(0, MAX_KEEP));
  }

  public static async create(data: Omit<PageFeedback, 'id' | 'createdAt' | 'status'>): Promise<PageFeedback> {
    const items = this.load();
    const item: PageFeedback = {
      ...data,
      id: `fb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
      status: 'new'
    };
    items.unshift(item);
    this.save(items);
    return { ...item };
  }

  public static async list(): Promise<PageFeedback[]> {
    return this.load();
  }

  public static async setStatus(id: string, status: PageFeedback['status']): Promise<boolean> {
    const items = this.load();
    const item = items.find((f) => f.id === id);
    if (!item) return false;
    item.status = status;
    this.save(items);
    return true;
  }

  public static async remove(id: string): Promise<boolean> {
    const items = this.load();
    const next = items.filter((f) => f.id !== id);
    if (next.length === items.length) return false;
    this.save(next);
    return true;
  }
}
