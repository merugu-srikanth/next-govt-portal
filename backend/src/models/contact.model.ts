import { ContactMessage } from '../types/common.types';

export class ContactModel {
  private static messages: ContactMessage[] = [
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

  public static async create(
    data: Omit<ContactMessage, 'id' | 'createdAt' | 'isResolved'>
  ): Promise<ContactMessage> {
    const newMsg: ContactMessage = {
      ...data,
      id: `contact-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString(),
      isResolved: false
    };

    this.messages.unshift(newMsg);
    return { ...newMsg };
  }

  public static async find(): Promise<ContactMessage[]> {
    return [...this.messages];
  }

  public static async findById(id: string): Promise<ContactMessage | null> {
    const msg = this.messages.find((m) => m.id === id);
    return msg ? { ...msg } : null;
  }

  public static async markResolved(id: string): Promise<boolean> {
    const msg = this.messages.find((m) => m.id === id);
    if (!msg) return false;
    msg.isResolved = true;
    return true;
  }
}
