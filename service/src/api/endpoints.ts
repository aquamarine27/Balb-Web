// API base URL
export const BASE_URL = import.meta.env.VITE_API_URL ?? '/api/v1';

// Account routes (Auth)
export const AUTH = {
  register: '/auth/register',
  registerConfirm: '/auth/register/confirm',
  registerComplete: '/auth/register/complete',
  login: '/auth/login',
  google: '/auth/oauth/google',
  refresh: '/auth/refresh',
  logout: '/auth/logout',
  forgotPassword: '/auth/forgot-password',
  resetPassword: '/auth/reset-password',
  me: '/auth/me',
} as const;

// Test routes (Tests)
export const TESTS = {
  list: '/tests',
  categories: '/tests/categories',
  one: (id: number) => `/tests/${id}`,
  preview: (id: number) => `/tests/${id}/preview`,
  review: (attemptId: number) => `/tests/me/results/${attemptId}/review`,
  results: (id: number) => `/tests/${id}/results`,
  myResults: '/tests/me/results',
  profile: '/tests/me/profile',
  reviews: '/tests/me/profile/reviews',
} as const;
