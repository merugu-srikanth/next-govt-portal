import { Request, Response } from 'express';
import { JsonStore } from '../utils/json-store';

/** Admin panel look only (sidebar title). Never sent to the public site. */
export interface AdminUi {
  sidebarTitle: string;
  sidebarSubtitle: string;
}

const FILE = 'admin-ui.json';
const DEFAULTS: AdminUi = { sidebarTitle: 'Govt Career Alerts', sidebarSubtitle: 'Control & Verification Console' };

const clean = (v: unknown, max: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

export class AdminUiController {
  public static get(_req: Request, res: Response): void {
    const saved = JsonStore.read<Partial<AdminUi>>(FILE, () => ({}));
    res.json({ success: true, data: { ...DEFAULTS, ...saved } });
  }

  public static update(req: Request, res: Response): void {
    const title = clean(req.body?.sidebarTitle, 40);
    const subtitle = clean(req.body?.sidebarSubtitle, 60);
    const data: AdminUi = { sidebarTitle: title || DEFAULTS.sidebarTitle, sidebarSubtitle: subtitle };
    JsonStore.write(FILE, data);
    res.json({ success: true, data });
  }
}
