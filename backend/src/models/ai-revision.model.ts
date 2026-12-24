import crypto from 'crypto';
import { JsonStore } from '../utils/json-store';

export type AiAction = 'humanize' | 'improve' | 'restore';
export type RevisionStatus = 'proposed' | 'applied' | 'rejected' | 'restored';

/** One AI suggestion (or a restore) for one field of one job. The job itself is never changed here. */
export interface AiRevision {
  id: string;
  /** Job id, or "new" for a job that has not been saved yet. */
  jobId: string;
  field: string;
  action: AiAction;
  engine: string;
  original: string;
  revised: string;
  status: RevisionStatus;
  by: string;
  createdAt: string;
  updatedAt: string;
}

const FILE = 'ai-revisions.json';
/** Kept per job field, newest first; older ones are dropped. */
const PER_FIELD = 30;
const TOTAL = 5000;

export class AiRevisionModel {
  private static all(): AiRevision[] {
    return JsonStore.read<AiRevision[]>(FILE, () => []);
  }

  public static list(jobId: string, field?: string): AiRevision[] {
    return this.all()
      .filter((r) => r.jobId === jobId && (!field || r.field === field))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  /** Every applied revision of one action (e.g. all applied "humanize" results). */
  public static allApplied(action: AiAction): AiRevision[] {
    return JsonStore.readShared<AiRevision>(FILE, () => []).filter((r) => r.action === action && r.status === 'applied');
  }

  public static find(id: string): AiRevision | undefined {
    return this.all().find((r) => r.id === id);
  }

  public static create(input: Omit<AiRevision, 'id' | 'createdAt' | 'updatedAt'>): AiRevision {
    const now = new Date().toISOString();
    const revision: AiRevision = { ...input, id: `rev-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`, createdAt: now, updatedAt: now };
    const sameField = (r: AiRevision) => r.jobId === input.jobId && r.field === input.field;
    const others = this.all().filter((r) => !sameField(r));
    const kept = [revision, ...this.list(input.jobId, input.field)].slice(0, PER_FIELD);
    JsonStore.write(FILE, [...others, ...kept].sort((a, b) => a.createdAt.localeCompare(b.createdAt)).slice(-TOTAL));
    return revision;
  }

  public static setStatus(id: string, status: RevisionStatus): AiRevision | null {
    const list = this.all();
    const index = list.findIndex((r) => r.id === id);
    if (index < 0) return null;
    list[index] = { ...list[index], status, updatedAt: new Date().toISOString() };
    JsonStore.write(FILE, list);
    return list[index];
  }
}
