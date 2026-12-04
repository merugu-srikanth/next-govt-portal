import { ContactMessage } from '../types/common.types';
import { JsonStore } from '../utils/json-store';

const CONTACTS_FILE = 'contacts.json';

const INITIAL_CONTACTS: ContactMessage[] = [
  {
    id: 'msg-sample-1',
    name: 'Ravi Teja',
    email: 'ravi.teja@example.com',
    topic: 'Job Correction',
    message: 'Kindly verify the last date for TS Police Constable recruitment notification.',
    createdAt: '2026-09-20T10:30:00Z',
    isResolved: true
  }
];

export class ContactModel {
  private static loadMessages(): ContactMessage[] {
    return JsonStore.read<ContactMessage[]>(CONTACTS_FILE, () => [...INITIAL_CONTACTS]);
  }

  private static saveMessages(messages: ContactMessage[]): void {
    JsonStore.write(CONTACTS_FILE, messages);
  }

  public static async create(
    data: Omit<ContactMessage, 'id' | 'createdAt' | 'isResolved'>
  ): Promise<ContactMessage> {
    const messages = this.loadMessages();
    const newMsg: ContactMessage = {
      ...data,
      id: `contact-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString(),
      isResolved: false
    };

    messages.unshift(newMsg);
    this.saveMessages(messages);
    return { ...newMsg };
  }

  public static async find(): Promise<ContactMessage[]> {
    return this.loadMessages();
  }

  public static async findById(id: string): Promise<ContactMessage | null> {
    const msg = this.loadMessages().find((m) => m.id === id);
    return msg ? { ...msg } : null;
  }

  public static async markResolved(id: string): Promise<boolean> {
    const messages = this.loadMessages();
    const msg = messages.find((m) => m.id === id);
    if (!msg) return false;
    msg.isResolved = true;
    this.saveMessages(messages);
    return true;
  }
}
