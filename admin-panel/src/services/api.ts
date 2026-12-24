import { ApiResponse } from '../types';
import { notify } from '../components/Dialogs';

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

/** Sent after anything is saved, so the sidebar numbers refresh at once. */
export const CHANGED_EVENT = 'admin:changed';
const REMEMBER = 40;

class ApiClient {
  /** Last answer of each list, shown while the fresh one loads. Memory only: gone on reload and logout. */
  private answers = new Map<string, ApiResponse<unknown>>();
  /** Requests on their way: two parts of a page asking for the same list share one. */
  private waiting = new Map<string, Promise<ApiResponse<unknown>>>();
  private peeked: string | null = null;
  private peeking = false;

  /** The last answer for whatever `request` would ask, without asking. */
  public lastAnswer<T>(request: () => Promise<ApiResponse<T>>): ApiResponse<T> | undefined {
    this.peeking = true;
    this.peeked = null;
    try {
      void request();
    } finally {
      this.peeking = false;
    }
    return this.peeked === null ? undefined : (this.answers.get(this.peeked) as ApiResponse<T> | undefined);
  }

  /** After a save or logout every remembered list may be out of date. */
  public forget() {
    this.answers.clear();
    this.waiting.clear();
  }

  private getAuthToken(): string | null {
    return localStorage.getItem('bharatrojgar_admin_token');
  }

  public async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const token = this.getAuthToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...((options.headers as Record<string, string>) || {})
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;

    try {
      const response = await fetch(url, {
        ...options,
        headers
      });

      // Handle 401 Unauthorized globally
      if (response.status === 401) {
        localStorage.removeItem('bharatrojgar_admin_token');
        localStorage.removeItem('bharatrojgar_admin_user');
        this.forget();
        window.dispatchEvent(new Event('auth:unauthorized'));
      }

      const data = await response.json();

      if (response.status === 403) {
        notify.error(data?.error?.message || 'You do not have permission for this action.');
      }

      if (!response.ok) {
        throw Object.assign(new Error(data?.error?.message || data?.message || `HTTP Error ${response.status}`), {
          code: data?.error?.code as string | undefined
        });
      }

      if (options.method && options.method !== 'GET') {
        this.forget();
        window.dispatchEvent(new Event(CHANGED_EVENT));
      }
      return data as ApiResponse<T>;
    } catch (error) {
      console.error(`[API Client Error] ${endpoint}:`, error);
      throw error;
    }
  }

  public get<T>(endpoint: string, options: RequestInit = {}) {
    if (this.peeking) {
      this.peeked = endpoint;
      return new Promise<ApiResponse<T>>(() => {});
    }
    const busy = this.waiting.get(endpoint);
    if (busy) return busy as Promise<ApiResponse<T>>;
    const asked: Promise<ApiResponse<T>> = this.request<T>(endpoint, { ...options, method: 'GET' })
      .then((res) => {
        // Not when something was saved meanwhile: this answer may be from before the save
        if (this.waiting.get(endpoint) === asked) {
          this.answers.delete(endpoint);
          this.answers.set(endpoint, res);
          if (this.answers.size > REMEMBER) this.answers.delete(this.answers.keys().next().value as string);
        }
        return res;
      })
      .finally(() => {
        if (this.waiting.get(endpoint) === asked) this.waiting.delete(endpoint);
      });
    this.waiting.set(endpoint, asked);
    return asked;
  }

  public post<T>(endpoint: string, body?: unknown, options: RequestInit = {}) {
    return this.request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined
    });
  }

  public put<T>(endpoint: string, body?: unknown, options: RequestInit = {}) {
    return this.request<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined
    });
  }

  public patch<T>(endpoint: string, body?: unknown, options: RequestInit = {}) {
    return this.request<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: body ? JSON.stringify(body) : undefined
    });
  }

  public delete<T>(endpoint: string, options: RequestInit = {}) {
    return this.request<T>(endpoint, { ...options, method: 'DELETE' });
  }
}

export const api = new ApiClient();
