export const ROUTES = {
  HOME: '/',
  ABOUT: '/about',
  LOGIN: '/login',
  REGISTER: '/register',
} as const;

export const APP_NAME = import.meta.env.VITE_APP_NAME ?? 'Social Network';