import { api } from './api';
import { AdminUser, ApiResponse } from '../types';

export interface LoginResponse {
  token: string;
  user: AdminUser;
  expiresIn: string;
}

export const authService = {
  async login(email: string, password: string): Promise<ApiResponse<LoginResponse>> {
    return api.post<LoginResponse>('/admin/login', { email, password });
  },

  async logout(): Promise<void> {
    try {
      await api.post('/admin/logout');
    } finally {
      localStorage.removeItem('bharatrojgar_admin_token');
      localStorage.removeItem('bharatrojgar_admin_user');
    }
  },

  async getProfile(): Promise<ApiResponse<AdminUser>> {
    return api.get<AdminUser>('/admin/me');
  },

  async getUsers(): Promise<ApiResponse<AdminUser[]>> {
    return api.get<AdminUser[]>('/admin/users');
  },

  async createUser(body: { name: string; email: string; role: AdminUser['role']; password: string }) {
    return api.post<AdminUser>('/admin/users', body);
  },

  async updateUser(id: string, body: { name?: string; email?: string; role?: AdminUser['role']; password?: string; disabled?: boolean }) {
    return api.patch<AdminUser>(`/admin/users/${encodeURIComponent(id)}`, body);
  },

  async deleteUser(id: string) {
    return api.delete<{ deleted: boolean }>(`/admin/users/${encodeURIComponent(id)}`);
  }
};
