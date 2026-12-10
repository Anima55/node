import axios, { AxiosError } from 'axios';
import type { ApiErrorBody } from '@/types/api.types';
import { storage } from '@/utils/storage';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15_000,
});

// Request interceptor — додає Bearer-токен
api.interceptors.request.use((config) => {
  const token = storage.getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor — централізована обробка помилок
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorBody>) => {
    const status = error.response?.status;

    if (status === 401) {
      storage.clear();
      // Уникаємо нескінченного циклу, якщо ми вже на /login
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
    }

    // Нормалізуємо повідомлення
    const message =
      error.response?.data?.message ??
      error.message ??
      'Невідома помилка мережі';

    return Promise.reject(Object.assign(error, { friendlyMessage: message }));
  }
);

export default api;