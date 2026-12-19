import type { AuthFieldName, AuthMode } from './types';

// Navbar languages
export const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'ru', name: 'Русский' },
] as const;

// Placeholder interval, ms (SearchModal)
export const SEARCH_WORD_DURATION = 3200;

// Search delay, ms (SearchModal)
export const SEARCH_DELAY = 300;

// Email format (AuthModal)
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Minimum username length (Profile, AuthModal)
export const USERNAME_MIN = 3;

// Maximum username length (Profile, AuthModal)
export const USERNAME_MAX = 32;

// Minimum password length (AuthModal)
export const PASSWORD_MIN = 8;

// Maximum password length (AuthModal)
export const PASSWORD_MAX = 72;

// Confirmation code length (AuthModal)
export const CODE_LENGTH = 6;

// Browser storage keys
export const STORAGE_KEYS = {
  theme: 'theme',
  language: 'language',
  session: 'has_session',
  cookieConsent: 'cookie_consent',
  testResult: 'test_result',
  oauthState: 'oauth_state',
} as const;

// Legacy token keys
export const LEGACY_TOKEN_KEYS = ['access_token', 'refresh_token'];

// Session synchronization
export const AUTH_SESSION = {
  channel: 'balb-auth', // Auth channel
  lock: 'balb-auth-refresh', // Refresh lock
  refreshAhead: 60_000, // Refresh buffer (ms)
  minDelay: 5_000, // Minimum interval (ms)
};

// Auth modes
export const AUTH_MODES = ['login', 'register', 'forgot'] as const;

// Auth mode validation (NavBar)
export const isAuthMode = (value: string | null): value is AuthMode => AUTH_MODES.includes(value as AuthMode);

// Modal easing (AuthModal)
export const MODAL_EASE = [0.65, 0, 0.35, 1] as const;

// Catalog skeleton count (Home)
export const SKELETON_COUNT = 4;

// Progress collapse threshold (TestProgress)
export const PROGRESS_COLLAPSE_AFTER = 3;

// Mobile breakpoint (TestProgress)
export const PHONE_QUERY = '(max-width: 640px)';

// Default easing
export const EASE = [0.22, 1, 0.36, 1] as const;

// Slider demo (TestPage)
export const SLIDER_DEMO = {
  stops: [0.45, 1, 0, -0.45, -1, 0], // Slider positions
  delay: 700, // Initial delay (ms)
  hold: 900, // Pause duration (ms)
  moveBase: 450, // Base duration (ms)
  movePerUnit: 450, // Milliseconds per unit
  restartAfter: 6000, // Restart delay (ms)
};

// Terms anchor scrolling
export const TERMS_ARRIVE = {
  delay: 1000, // Scroll delay (ms)
  duration: 2.6, // Scroll duration (s)
  easing: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
};

// Answer thresholds
export const ANSWER_THRESHOLDS = [-0.6, -0.2, 0.2, 0.6, 1];

// Cookie notice delay
export const COOKIE_DELAY = 1200;

// Auth error fields
export const AUTH_FIELDS = {
  'invalid_credentials': 'password',
  'email_not_verified': 'email',
  'email_taken': 'email',
  'send_limit': 'email',
  'mail_delivery_failed': 'email',
  'invalid_code': 'code',
  'too_many_attempts': 'code',
  'username_taken': 'username',
  'invalid_reset_token': 'email',
  'invalid_request': 'form',
  'network': 'form',
  'invalid_google_token': 'form',
  'google_email_unverified': 'form',
  'oauth_disabled': 'form'
} satisfies Record<string, AuthFieldName>;
