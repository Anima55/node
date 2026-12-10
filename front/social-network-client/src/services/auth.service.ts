import api from './api';
import type {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  User,
} from '@/types/api.types';
import { storage } from '@/utils/storage';

export const authService = {
  async register(payload: RegisterRequest): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>('/auth/register', payload);
    storage.setTokens(data.tokens.accessToken, data.tokens.refreshToken);
    return data;
  },

  async login(payload: LoginRequest): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>('/auth/login', payload);
    storage.setTokens(data.tokens.accessToken, data.tokens.refreshToken);
    return data;
  },

  async logout(): Promise<void> {
    const refreshToken = storage.getRefreshToken();
    try {
      await api.post('/auth/logout', { refreshToken });
    } finally {
      storage.clear();
    }
  },

  async me(): Promise<User> {
    const { data } = await api.get<{ user: User }>('/auth/me');
    return data.user;
  },
};