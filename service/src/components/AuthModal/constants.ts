export const EASE = [0.65, 0, 0.35, 1] as const

export type Mode = 'login' | 'register' | 'forgot'
// register: email → code → details, forgot: email → reset
export type Step = 'email' | 'code' | 'details' | 'reset'
export type FieldName = 'email' | 'code' | 'username' | 'password' | 'confirm' | 'form'
export type Errors = Partial<Record<FieldName, string>>

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
export const USERNAME_PATTERN = /^[a-zA-Z0-9]{3,32}$/
export const CODE_LENGTH = 6
export const PASSWORD_MIN = 8
export const PASSWORD_MAX = 72

export const SERVER_ERRORS: Record<string, [FieldName, string]> = {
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
export const UNKNOWN_ERROR: [FieldName, string] = ['form', 'Something went wrong, try again']

export const AUTO_LINKS =
  window.matchMedia('(hover: none)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const TITLES: Record<Mode, string> = { login: 'Log in', register: 'Sign up', forgot: 'Reset password' }
export const SUBTITLES: Record<Mode, string> = {
  login: "don't have an account?",
  register: 'already have an account?',
  forgot: 'remember your password?',
}

export function submitLabel(mode: Mode, step: Step) {
  if (mode === 'login') return 'Log in'
  if (step === 'code') return 'Verify'
  if (step === 'details') return 'Sign up'
  if (step === 'reset') return 'Set new password'
  return 'Continue'
}

export const PHRASES = {
  register: ['register new account', 'create an account', 'join Balb today'],
  login: ['log in to my account', 'welcome back', 'back to log in'],
  forgot: ['reset my password', 'recover my access', "forgot it? no worries"],
  resend: ['send a new code', "didn't get it?", 'send again'],
}
