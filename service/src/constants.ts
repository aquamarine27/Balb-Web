import type { AuthFieldName, AuthMode } from './types'

// Search placeholder words
export const SEARCH_PLACEHOLDER_WORDS = ['tests', 'by title']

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
  session: 'has_session',
  cookieConsent: 'cookie_consent',
  testResult: 'test_result',
  oauthState: 'oauth_state',
} as const

// Old token keys, wiped once from users who signed in before the cookie switch
export const LEGACY_TOKEN_KEYS = ['access_token', 'refresh_token']

// Session sync between tabs and timing of the silent refresh
export const AUTH_SESSION = {
  channel: 'balb-auth', // BroadcastChannel 
  lock: 'balb-auth-refresh', // Web Lock name 
  refreshAhead: 60_000, // ms before access-token expiry to refresh it
  minDelay: 5_000, // ms, shortest gap between refreshes
}

// Auth modal screens
export const AUTH_MODES = ['login', 'register', 'forgot'] as const

// Checks the ?auth= value
export const isAuthMode = (value: string | null): value is AuthMode => AUTH_MODES.includes(value as AuthMode)

// Modal animation easing
export const MODAL_EASE = [0.65, 0, 0.35, 1] as const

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
  invalid_reset_token: ['email', 'This link is invalid or expired. Enter your email to request a new one.'],
  invalid_request: ['form', 'Check the fields and try again'],
  network: ['form', "Can't reach the server, check your connection"],
  invalid_google_token: ['form', 'Google sign-in failed, try again'],
  google_email_unverified: ['form', 'Your Google email is not verified'],
  oauth_disabled: ['form', 'Google sign-in is unavailable right now'],
}

// Fallback auth error
export const AUTH_UNKNOWN_ERROR: [AuthFieldName, string] = ['form', 'Something went wrong, try again']

// Google OAuth callback page texts
export const OAUTH_CALLBACK = {
  loading: 'Signing you in',
  failed: 'Google sign-in failed',
  denied: 'Google sign-in was cancelled',
  backToLogin: 'Back to login',
}

// One row of skeleton cards while the catalog loads
export const SKELETON_COUNT = 4

// Message when the backend doesn't answer
export const LOAD_ERROR = {
  title: 'Tests are taking a short break',
  text: "We can't reach the server right now, try again in a moment",
  action: 'Try again',
}

// Intro screen before the first question
export const TEST_INTRO = {
  title: 'Drag the circle to answer.',
  text: 'Totally agree? Mostly? Honestly not sure? Put it anywhere — every spot is a real answer.',
}

// Slider label by answer value, from -1 to 1
export const ANSWER_LABELS: [max: number, label: string][] = [
  [-0.6, 'Disagree'],
  [-0.2, 'Mostly disagree'],
  [0.2, 'Not sure'],
  [0.6, 'Mostly agree'],
  [1, 'Agree'],
]

// Question number from which the progress card shrinks to numbers
export const PROGRESS_COLLAPSE_AFTER = 3

// Media query for phones
export const PHONE_QUERY = '(max-width: 640px)'

// Profile errors
export const PROFILE_ERRORS: Record<string, string> = {
  username_taken: 'This username is already taken',
  invalid_request: 'Use 3–32 latin letters or digits, no spaces',
  network: "Can't reach the server, check your connection",
}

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
  exit: 'Log out',
  save: 'Save',
  cancel: 'Cancel',
  saveError: 'Something went wrong, try again',
}

// Default easing for motion animations: fast start, soft stop
export const EASE = [0.22, 1, 0.36, 1] as const

// Test page messages and labels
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
  unlock: 'Save your results and see what your answers reveal.',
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

// Page titles and descriptions for search engines and link previews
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

// Intro demo: the knob glides through answers in an endless loop until the user touches it
export const SLIDER_DEMO = {
  stops: [0.45, 1, 0, -0.45, -1, 0],
  delay: 700, // ms before the first move
  hold: 900, // ms on each stop
  moveBase: 450, // ms for any move
  movePerUnit: 450, // extra ms per unit of distance
  restartAfter: 6000, // ms of no touching before the demo starts over
}

// 404 page texts
export const NOT_FOUND = {
  title: "This page doesn't exist",
  text: 'The link may be broken or the page was removed. Try a test instead.',
  home: 'Back to tests',
  search: 'Search tests',
}

// Terms page texts
export const TERMS_TEXTS = {
  eyebrow: 'Legal',
  title: 'Terms of Service & Privacy Policy',
  updated: 'Last updated',
  contents: 'Contents',
  email: 'Email',
  hours: 'Support hours',
  reply: 'Response time',
}

// Cookie notice texts; "link" leads to the cookies section of /terms
export const COOKIE_NOTICE = {
  label: 'Cookie notice',
  before: 'We use ',
  link: 'cookies',
  after: ' to keep you signed in and remember your settings. By continuing to use Balb, you agree to our use of cookies.',
  accept: 'Accept',
  delay: 1200, 
}

// Support contacts, shown in the Contacts section of /terms
export const CONTACTS = {
  email: 'here will be email',
  hours: 'Mon–Fri, 07:00–14:00 (UTC+0)',
  reply: 'Within 2 business days',
}

// for the Terms page 
export const TERMS_ARRIVE = {
  delay: 1000, // ms at the top before scrolling
  duration: 2.6, // s of the glide 
  easing: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
}
