// ===== Users =====
export type Role = 'USER' | 'MODERATOR' | 'ADMIN';

export interface User {
  id: number;
  email: string;
  username: string;
  fullName?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
  role: Role;
  createdAt: string;
  updatedAt: string;
}

// ===== Posts =====
export interface Post {
  id: number;
  content: string;
  imageUrl?: string | null;
  authorId: number;
  author?: Pick<User, 'id' | 'username' | 'fullName' | 'avatarUrl'>;
  createdAt: string;
  updatedAt: string;
  _count?: { comments: number; likes: number };
}

// ===== Comments =====
export interface Comment {
  id: number;
  content: string;
  authorId: number;
  postId: number;
  author?: Pick<User, 'id' | 'username' | 'fullName' | 'avatarUrl'>;
  createdAt: string;
  updatedAt: string;
}

// ===== Likes =====
export interface Like {
  id: number;
  userId: number;
  postId: number;
  createdAt: string;
}

// ===== Follows =====
export interface Follow {
  id: number;
  followerId: number;
  followingId: number;
  createdAt: string;
}

// ===== Auth =====
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  username: string;
  password: string;
  fullName?: string;
}

export interface AuthResponse {
  message: string;
  user: User;
  tokens: { accessToken: string; refreshToken: string };
}

// ===== Common =====
export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
  hasMore?: boolean;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: Pagination;
}

export interface SingleResponse<T> {
  success: true;
  data: T;
}

export interface ApiErrorBody {
  success?: false;
  message?: string;
  error?: string; // Додаємо це поле для сумісності
  errors?: Array<{ field: string; message: string }>;
}