import type { AuthFieldName, AuthMode } from './types'

// Navbar languages
export const LANGUAGES = [
  { code: 'en', label: 'ENG', name: 'English' },
  { code: 'ru', label: 'RUS', name: 'Русский' },
] as const

// Search placeholders (SearchModal)
export const SEARCH_PLACEHOLDER_WORDS = ['tests', 'by title']

// Placeholder interval, ms (SearchModal)
export const SEARCH_WORD_DURATION = 3200

// Search delay, ms (SearchModal)
export const SEARCH_DELAY = 300

// Email format (AuthModal)
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

// Minimum username length (Profile, AuthModal)
export const USERNAME_MIN = 3

// Maximum username length (Profile, AuthModal)
export const USERNAME_MAX = 32

// Username errors (Profile, AuthModal)
export const USERNAME_ERRORS = {
  empty: 'Enter a username',
  short: `Use at least ${USERNAME_MIN} characters`,
  long: `Use no more than ${USERNAME_MAX} characters`,
  spaces: 'Remove spaces from your username',
  underscore: "Underscores (_) aren’t allowed",
  emoji: "Emojis aren’t allowed",
  special: "Special characters aren’t allowed",
  characters: 'Use only A–Z, a–z and 0–9',
  taken: 'This username is already taken',
}

// Minimum password length (AuthModal)
export const PASSWORD_MIN = 8

// Maximum password length (AuthModal)
export const PASSWORD_MAX = 72

// Confirmation code length (AuthModal)
export const CODE_LENGTH = 6

// Browser storage keys
export const STORAGE_KEYS = {
  theme: 'theme',
  session: 'has_session',
  cookieConsent: 'cookie_consent',
  testResult: 'test_result',
  oauthState: 'oauth_state',
} as const

// Legacy token keys
export const LEGACY_TOKEN_KEYS = ['access_token', 'refresh_token']

// Session synchronization
export const AUTH_SESSION = {
  channel: 'balb-auth', // Auth channel
  lock: 'balb-auth-refresh', // Refresh lock
  refreshAhead: 60_000, // Refresh buffer (ms)
  minDelay: 5_000, // Minimum interval (ms)
}

// Auth modes
export const AUTH_MODES = ['login', 'register', 'forgot'] as const

// Auth mode validation (NavBar)
export const isAuthMode = (value: string | null): value is AuthMode => AUTH_MODES.includes(value as AuthMode)

// Modal easing (AuthModal)
export const MODAL_EASE = [0.65, 0, 0.35, 1] as const

// Auth titles
export const AUTH_TITLES: Record<AuthMode, string> = { login: 'Log in', register: 'Sign up', forgot: 'Reset password' }

// Auth subtitles
export const AUTH_SUBTITLES: Record<AuthMode, string> = {
  login: "don't have an account?",
  register: 'already have an account?',
  forgot: 'remember your password?',
}

// Auth link phrases
export const AUTH_PHRASES = {
  register: ['register new account', 'create an account', 'join Balb today'],
  login: ['log in to my account', 'welcome back', 'back to log in'],
  forgot: ['reset my password', 'recover my access', "forgot it? no worries"],
  resend: ['send a new code', "didn't get it?", 'send again'],
}

// Auth errors
export const AUTH_ERRORS: Record<string, [AuthFieldName, string]> = {
  invalid_credentials: ['password', 'Wrong email or password'],
  email_not_verified: ['email', 'This email is not confirmed yet'],
  email_taken: ['email', 'This email is already registered'],
  send_limit: ['email', 'Too many codes requested, try again later'],
  mail_delivery_failed: ['email', "We couldn't send the code, try again"],
  invalid_code: ['code', 'Wrong or expired code'],
  too_many_attempts: ['code', 'Too many attempts, request a new code'],
  username_taken: ['username', USERNAME_ERRORS.taken],
  invalid_reset_token: ['email', 'This link is invalid or expired. Enter your email to request a new one.'],
  invalid_request: ['form', 'Check the fields and try again'],
  network: ['form', "Can't reach the server, check your connection"],
  invalid_google_token: ['form', 'Google sign-in failed, try again'],
  google_email_unverified: ['form', 'Your Google email is not verified'],
  oauth_disabled: ['form', 'Google sign-in is unavailable right now'],
}

// Fallback auth error
export const AUTH_UNKNOWN_ERROR: [AuthFieldName, string] = ['form', 'Something went wrong, try again']

// Google OAuth callback
export const OAUTH_CALLBACK = {
  loading: 'Signing you in',
  failed: 'Google sign-in failed',
  denied: 'Google sign-in was cancelled',
  backToLogin: 'Back to login',
}

// Catalog skeleton count (Home)
export const SKELETON_COUNT = 4

// Loading errors
export const LOAD_ERROR = {
  title: 'Tests are taking a short break',
  text: "We can't reach the server right now, try again in a moment",
  action: 'Try again',
}

// Test introduction (TestPage)
export const TEST_INTRO = {
  title: 'Drag the circle to answer.',
  text: 'Totally agree? Mostly? Honestly not sure? Put it anywhere — every spot is a real answer.',
}

// Answer slider labels
export const ANSWER_LABELS: [max: number, label: string][] = [
  [-0.6, 'Disagree'],
  [-0.2, 'Mostly disagree'],
  [0.2, 'Not sure'],
  [0.6, 'Mostly agree'],
  [1, 'Agree'],
]

// Progress collapse threshold (TestProgress)
export const PROGRESS_COLLAPSE_AFTER = 3

// Mobile breakpoint (TestProgress)
export const PHONE_QUERY = '(max-width: 640px)'

// Profile errors
export const PROFILE_ERRORS: Record<string, string> = {
  username_taken: USERNAME_ERRORS.taken,
  invalid_request: USERNAME_ERRORS.characters,
  network: "Can't reach the server, check your connection",
}

// Profile labels
export const PROFILE_TEXTS = {
  title: 'Profile',
  changeAvatar: 'change',
  chooseAvatar: 'Choose an avatar',
  chooseBackground: 'Choose a background',
  avatarPicker: 'Customize avatar',
  avatarControls: 'Swipe or use up and down to choose an avatar, left and right to choose a background. Changes save automatically. Press Escape to close.',
  retryAvatar: 'Try again',
  name: 'Name',
  email: 'Email',
  resetPassword: 'Reset password',
  saved: 'Saved',
  savedUnavailable: 'Saved tests are coming later',
  aiConsent: 'Allow AI analysis',
  aiDetails: 'Allow Balb to share your answers and scores with an external AI provider for analysis. You can turn this off at any time.',
  aiSaveError: 'Couldn’t save this setting. Please try again.',
  aiSyncError: 'Setting saved. Reload the page to refresh your session.',
  backToResult: 'Back to result',
  exit: 'Log out',
  save: 'Save',
  cancel: 'Cancel',
  saveError: 'Something went wrong, try again',
}

// Default easing
export const EASE = [0.22, 1, 0.36, 1] as const

// Test interface text
export const TEST_TEXTS = {
  updated: 'This test has changed',
  updatedHint: 'Open the latest version to take it again.',
  submitError: "We couldn't count your result",
  counting: 'Counting your result',
  intro: 'How it works',
  nav: 'Questions',
  prev: 'Previous question',
  next: 'Next question',
  finish: 'See your result',
  exit: 'Exit',
  answer: 'Your answer',
  progress: (title: string) => `${title}, question`,
  again: 'retake',
  otherAccount: 'Log in with the account you used to take this test.',
  saving: 'Saving…',
  resultExit: 'exit',
  analysis: 'AI-detailed analysis',
  reviewDisabled: 'AI analysis is unavailable for this test.',
  savePrompt: 'Log in to save your result.',
  login: 'Log in',
  unlock: 'Save your results and manage AI analysis in your profile.',
  aiOff: 'AI analysis is off',
  aiHint: 'Enable AI analysis in your profile to explore what your answers mean.',
  aiSettings: 'Go to AI settings',
  unlockAction: 'Log in to unlock',
  generate: 'Get AI analysis',
  generating: 'Preparing your analysis…',
  reviewsLeft: (remaining: number, limit: number) => `${remaining} of ${limit} free analyses left this month`,
  reviewSubscription: 'A subscription is required for this analysis.',
  reviewQuota: 'Too many requests. Please try again later.',
  outdatedReview: 'This attempt is out of date. Retake the test for a new analysis.',
  monthlyLimit: 'You’ve used all your free analyses this month.',
  resets: 'Resets on',
  busy: 'Your analysis is still being prepared. Check again in a moment.',
  unavailable: 'Analysis is temporarily unavailable. Please try again later.',
  saveError: 'We couldn’t save your result.',
  save: 'Save result',
  observations: 'Highlighted answers',
}

// Page metadata
export const SEO = {
  home: {
    title: 'Balb · Tests about you and your friends',
    description: 'Balb — fun tests about you and your friends: politics, personality, love, tastes and more.',
  },
  profile: {
    title: 'Profile · Balb',
    description: 'Your Balb profile: username, account and test results.',
    noindex: true,
  },
  testFallback: {
    title: 'Test · Balb',
    description: 'Take a test on Balb and find out where you stand.',
  },
  missing: {
    title: 'Test not found · Balb',
    description: "This test doesn't exist or has been removed.",
    noindex: true,
  },
  notFound: {
    title: 'Page not found · Balb',
    description: "This page doesn't exist. Find a test about you and your friends on Balb.",
    noindex: true,
  },
  terms: {
    title: 'Terms of Service & Privacy Policy · Balb',
    description: 'Balb terms of service, privacy policy and cookie policy: rules of use, what data we collect, how we protect it and your rights.',
  },
  test: (title: string, count: number, image?: string) => ({
    title: `${title} · Balb`,
    description: `${title} — ${count} quick questions on Balb. Drag the slider, get your result and compare with friends.`,
    image,
  }),
}

// Slider demo (TestPage)
export const SLIDER_DEMO = {
  stops: [0.45, 1, 0, -0.45, -1, 0], // Slider positions
  delay: 700, // Initial delay (ms)
  hold: 900, // Pause duration (ms)
  moveBase: 450, // Base duration (ms)
  movePerUnit: 450, // Milliseconds per unit
  restartAfter: 6000, // Restart delay (ms)
}

// 404 page text
export const NOT_FOUND = {
  title: "This page doesn't exist",
  text: 'The link may be broken or the page was removed. Try a test instead.',
  home: 'Back to tests',
  search: 'Search tests',
}

// Terms page labels
export const TERMS_TEXTS = {
  eyebrow: 'Legal',
  title: 'Terms of Service & Privacy Policy',
  updated: 'Last updated',
  contents: 'Contents',
  email: 'Email',
  hours: 'Support hours',
  reply: 'Response time',
}

// Cookie notice
export const COOKIE_NOTICE = {
  label: 'Cookie notice',
  before: 'We use ',
  link: 'cookies',
  after: ' to keep you signed in and remember your settings. By continuing to use Balb, you agree to our use of cookies.',
  accept: 'Accept',
  delay: 1200, // Display delay (ms)
}

// Support contacts (Terms)
export const CONTACTS = {
  email: 'here will be email',
  hours: 'Mon–Fri, 07:00–14:00 (UTC+0)',
  reply: 'Within 2 business days',
}

// Terms anchor scrolling
export const TERMS_ARRIVE = {
  delay: 1000, // Scroll delay (ms)
  duration: 2.6, // Scroll duration (s)
  easing: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
}
