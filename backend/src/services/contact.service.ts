import { ContactModel } from '../models/contact.model';
import { ContactMessage } from '../types/common.types';

export class ContactService {
  public static async submitInquiry(
    data: Omit<ContactMessage, 'id' | 'createdAt' | 'isResolved'>
  ) {
    if (!data.name || !data.email || !data.message) {
      throw new Error('Name, email, and message are required fields.');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
      throw new Error('Please provide a valid email address.');
    }

    return await ContactModel.create(data);
  }

  public static async getAllInquiries() {
    return await ContactModel.find();
  }

  public static async resolveInquiry(id: string) {
    return await ContactModel.markResolved(id);
  }
}
