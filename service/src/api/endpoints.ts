export const BASE_URL = import.meta.env.VITE_API_URL ?? '/api/v1'

export const AUTH = {
  register: '/auth/register',
  registerConfirm: '/auth/register/confirm',
  registerComplete: '/auth/register/complete',
  login: '/auth/login',
  refresh: '/auth/refresh',
  logout: '/auth/logout',
  forgotPassword: '/auth/forgot-password',
  resetPassword: '/auth/reset-password',
  me: '/auth/me',
} as const

export const TESTS = {
  list: '/tests',
  categories: '/tests/categories',
  one: (id: number) => `/tests/${id}`,
  results: (id: number) => `/tests/${id}/results`,
  myResults: '/tests/me/results',
} as const
