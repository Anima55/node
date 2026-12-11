import api from './api';
import type { PaginatedResponse, User } from '@/types/api.types';
import type { UserFormData } from '@/schemas/user.schema';

export const usersService = {
  getAll: async (params: { page?: number; limit?: number; search?: string }) => {
    const { data } = await api.get<PaginatedResponse<User>>('/users', { params });
    return data;
  },
  getById: async (id: number) => {
    const { data } = await api.get<{ success: boolean; data: User }>(`/users/${id}`);
    return data.data;
  },
  create: async (payload: UserFormData) => {
    const { data } = await api.post<{ success: boolean; data: User }>('/users', payload);
    return data.data;
  },
  update: async (id: number, payload: Partial<UserFormData>) => {
    const { data } = await api.put<{ success: boolean; data: User }>(`/users/${id}`, payload);
    return data.data;
  },
  remove: async (id: number) => {
    await api.delete(`/users/${id}`);
  },
};