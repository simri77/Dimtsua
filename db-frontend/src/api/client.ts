import axios from 'axios';

export interface ApiErrorShape {
  code: string;
  message: string;
  details?: unknown;
}

export interface ApiEnvelope<T> {
  success: boolean;
  data: T | null;
  error: ApiErrorShape | null;
}

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_ADMIN_API_URL || 'http://localhost:5001/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function extractApiError(error: unknown, fallbackMessage: string): string {
  if (axios.isAxiosError<ApiEnvelope<unknown>>(error)) {
    return error.response?.data?.error?.message ?? fallbackMessage;
  }
  return fallbackMessage;
}
