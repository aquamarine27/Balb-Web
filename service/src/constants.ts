import type { AuthFieldName, AuthMode } from './types'

// Quiz categories
export const CATEGORIES = ['politics', 'personality', 'love', 'tastes', 'spicy']

// Search placeholder words
export const SEARCH_PLACEHOLDER_WORDS = ['quizzes', ...CATEGORIES]

// Placeholder word time, ms
export const SEARCH_WORD_DURATION = 3200

// Search request delay, ms
export const SEARCH_DELAY = 300

// Email format
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

// Username: 3–32 latin letters or digits
export const USERNAME_PATTERN = /^[a-zA-Z0-9]{3,32}$/

// Password length
export const PASSWORD_MIN = 8
export const PASSWORD_MAX = 72

// Confirmation code length
export const CODE_LENGTH = 6

// localStorage keys
export const STORAGE_KEYS = {
  theme: 'theme',
  accessToken: 'access_token',
  refreshToken: 'refresh_token',
} as const

// Auth modal screens
export const AUTH_MODES = ['login', 'register', 'forgot'] as const

// Checks the ?auth= value
export const isAuthMode = (value: string | null): value is AuthMode => AUTH_MODES.includes(value as AuthMode)

// Modal animation easing
export const MODAL_EASE = [0.65, 0, 0.35, 1] as const

// Auto-typing links on touch screens
export const AUTH_AUTO_LINKS =
  window.matchMedia('(hover: none)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Auth modal titles
export const AUTH_TITLES: Record<AuthMode, string> = { login: 'Log in', register: 'Sign up', forgot: 'Reset password' }

// Auth modal subtitles
export const AUTH_SUBTITLES: Record<AuthMode, string> = {
  login: "don't have an account?",
  register: 'already have an account?',
  forgot: 'remember your password?',
}

// Phrases typed in auth links
export const AUTH_PHRASES = {
  register: ['register new account', 'create an account', 'join Balb today'],
  login: ['log in to my account', 'welcome back', 'back to log in'],
  forgot: ['reset my password', 'recover my access', "forgot it? no worries"],
  resend: ['send a new code', "didn't get it?", 'send again'],
}

// Backend error code → [field, message]
export const AUTH_ERRORS: Record<string, [AuthFieldName, string]> = {
  invalid_credentials: ['password', 'Wrong email or password'],
  email_not_verified: ['email', 'This email is not confirmed yet'],
  email_taken: ['email', 'This email is already registered'],
  send_limit: ['email', 'Too many codes requested, try again later'],
  mail_delivery_failed: ['email', "We couldn't send the code, try again"],
  invalid_code: ['code', 'Wrong or expired code'],
  too_many_attempts: ['code', 'Too many attempts, request a new code'],
  username_taken: ['username', 'This username is already taken'],
  invalid_reset_token: ['password', 'This reset session has expired, start again'],
  invalid_request: ['form', 'Check the fields and try again'],
  network: ['form', "Can't reach the server, check your connection"],
}

// Fallback auth error
export const AUTH_UNKNOWN_ERROR: [AuthFieldName, string] = ['form', 'Something went wrong, try again']

// Skeleton cards while quizzes load
export const SKELETON_COUNT = 8

// Message when the backend doesn't answer
export const LOAD_ERROR = {
  title: 'Quizzes are taking a short break',
  text: "We can't reach the server right now, try again in a moment",
  action: 'Try again',
}

// Profile errors
export const PROFILE_ERRORS: Record<string, string> = {
  username_taken: 'This username is already taken',
  invalid_request: 'Use 3–32 latin letters or digits, no spaces',
  network: "Can't reach the server, check your connection",
}
