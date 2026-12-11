import axios, { AxiosError } from 'axios';
import type { ApiErrorBody } from '@/types/api.types';
import { useAuthStore } from '@/stores/authStore';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15_000,
});

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorBody>) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
    }
    
    // Бекенд може повертати "message" або "error"
    const message = error.response?.data?.message ?? error.response?.data?.error ?? error.message;
      
    return Promise.reject(Object.assign(error, { friendlyMessage: message }));
  }
);

export default api;