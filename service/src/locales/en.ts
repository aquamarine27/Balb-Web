export default {
  // Username errors (Profile, AuthModal)
  USERNAME_ERRORS: {
    empty: 'Enter a username',
    short: 'Use at least {{min}} characters',
    long: 'Use no more than {{max}} characters',
    spaces: 'Remove spaces from your username',
    underscore: 'Underscores (_) aren’t allowed',
    emoji: 'Emojis aren’t allowed',
    special: 'Special characters aren’t allowed',
    characters: 'Use only A–Z, a–z and 0–9',
    taken: 'This username is already taken',
  },

  // Auth titles (AuthModal)
  AUTH_TITLES: {
    login: 'Log in',
    register: 'Sign up',
    forgot: 'Reset password',
  },

  // Auth subtitles (AuthModal)
  AUTH_SUBTITLES: {
    login: "don't have an account?",
    register: 'already have an account?',
    forgot: 'remember your password?',
  },

  // Auth link phrases (AuthModal)
  AUTH_PHRASES: {
    register: ['register new account', 'create an account', 'join Balb today'],
    login: ['log in to my account', 'welcome back', 'back to log in'],
    forgot: ['reset my password', 'recover my access', 'forgot it? no worries'],
    resend: ['send a new code', "didn't get it?", 'send again'],
  },

  // Auth errors (useAuthForm, OAuthCallback)
  AUTH_ERRORS: {
    invalid_credentials: 'Wrong email or password',
    email_not_verified: 'This email is not confirmed yet',
    email_taken: 'This email is already registered',
    send_limit: 'Too many codes requested, try again later',
    mail_delivery_failed: "We couldn't send the code, try again",
    invalid_code: 'Wrong or expired code',
    too_many_attempts: 'Too many attempts, request a new code',
    username_taken: 'This username is already taken',
    invalid_reset_token: 'This link is invalid or expired. Enter your email to request a new one.',
    invalid_request: 'Check the fields and try again',
    network: "Can't reach the server, check your connection",
    invalid_google_token: 'Google sign-in failed, try again',
    google_email_unverified: 'Your Google email is not verified',
    oauth_disabled: 'Google sign-in is unavailable right now',
  },

  // Google sign-in (OAuthCallback)
  OAUTH_CALLBACK: {
    loading: 'Signing you in',
    failed: 'Google sign-in failed',
    denied: 'Google sign-in was cancelled',
    backToLogin: 'Back to login',
  },

  // Catalog errors (Home, SearchModal, TestPage, TestResult)
  LOAD_ERROR: {
    title: 'Tests are taking a short break',
    text: "We can't reach the server right now, try again in a moment",
    action: 'Try again',
  },

  // Test introduction (TestPage)
  TEST_INTRO: {
    choose: 'Choose an answer',
    practice: 'Try selecting an option. Your answers count from the first question.',
    scale:
      'Pick a point between the two labels. Move the circle closer to the label that better describes your answer.',
    title: 'Drag the circle to answer.',
    text: 'Totally agree? Mostly? Honestly not sure? Put it anywhere — every spot is a real answer.',
  },

  // Profile errors (Profile, AvatarPicker)
  PROFILE_ERRORS: {
    username_taken: 'This username is already taken',
    invalid_request: 'Use only A–Z, a–z and 0–9',
    network: "Can't reach the server, check your connection",
  },

  // Profile settings (Profile, AvatarPicker, NavBar)
  PROFILE_TEXTS: {
    subscribed: 'Premium',
    subscriberProfile: 'Profile, active subscription',
    retrySubscription: 'Retry subscription check',
    title: 'Profile',
    changeAvatar: 'change',
    chooseAvatar: 'Choose an avatar',
    chooseBackground: 'Choose a background',
    avatarPicker: 'Customize avatar',
    avatarControls:
      'Swipe or use up and down to choose an avatar, left and right to choose a background. Changes save automatically. Press Escape to close.',
    retryAvatar: 'Try again',
    name: 'Name',
    email: 'Email',
    resetPassword: 'Reset password',
    saved: 'Saved',
    savedUnavailable: 'Saved tests are coming later',
    aiConsent: 'Allow AI analysis',
    aiDetails:
      'Allow Balb to share your answers and scores with an external AI provider for analysis. You can turn this off at any time.',
    aiSaveError: 'Couldn’t save this setting. Please try again.',
    aiSyncError: 'Setting saved. Reload the page to refresh your session.',
    backToResult: 'Back to result',
    exit: 'Log out',
    save: 'Save',
    cancel: 'Cancel',
    saveError: 'Something went wrong, try again',
  },

  // Test interface (TestPage, AnswerSlider, TestProgress, TestResult)
  TEST_TEXTS: {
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
    progress: '{{title}}, question',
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
    reviewsLeft: '{{remaining}} of {{limit}} free analyses left this month',
    reviewSubscription: 'A subscription is required for this analysis.',
    reviewQuota: 'Too many requests. Please try again later.',
    outdatedReview: 'This attempt is out of date. Retake the test for a new analysis.',
    monthlyLimit: 'You’ve used all your free analyses this month.',
    resets: 'Resets on',
    busy: 'Your analysis is still being prepared. Check again in a moment.',
    unavailable: 'Analysis is temporarily unavailable. Please try again later.',
    saveError: 'We couldn’t save your result.',
    save: 'Save result',
    cardTitle: 'By the way',
    insights: 'Result insights',
    previousInsight: 'Previous insight',
    nextInsight: 'Next insight',
    cardBack: 'Back',
    cardNext: 'Continue',
  },

  // Error pages (ErrorScreen)
  ERRORS: {
    exit: 'Exit',
    retry: 'try again',
    hint: 'tap the dots to launch a glider',
    '404': {
      title: 'Nothing here',
      text: 'This page wandered off. The dots are playing Life while you decide where to go next.',
    },
    OFF: {
      title: 'No connection',
      text: 'Check your internet and try again. The dots will keep living in the meantime.',
    },
    '451': {
      title: 'Not available here',
      text: "Balb isn't available in your region yet.\nWe're working on it.",
    },
  },

  // Legal page (Terms)
  TERMS_TEXTS: {
    eyebrow: 'Legal',
    title: 'Terms of Service & Privacy Policy',
    updated: 'Last updated',
    contents: 'Contents',
    email: 'Email',
    hours: 'Support hours',
    reply: 'Response time',
  },

  // Cookie notice (CookieNotice)
  COOKIE_NOTICE: {
    label: 'Cookie notice',
    before: 'We use ',
    link: 'cookies',
    after:
      ' to keep you signed in and remember your settings. By continuing to use Balb, you agree to our use of cookies.',
    accept: 'Accept',
  },

  // Support contacts (Terms)
  CONTACTS: {
    email: 'here will be email',
    hours: 'Mon–Fri, 07:00–14:00 (UTC+0)',
    reply: 'Within 2 business days',
  },

  // Page metadata (usePageMeta)
  SEO: {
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
      description:
        'Balb terms of service, privacy policy and cookie policy: rules of use, what data we collect, how we protect it and your rights.',
    },
  },

  // Answer slider (AnswerSlider)
  ANSWER_LABELS: ['Disagree', 'Mostly disagree', 'Not sure', 'Mostly agree', 'Agree'],
  SCALE_LABELS: {
    agreement: ['Mostly disagree', 'Not sure', 'Mostly agree'],
    frequency: ['Rarely', 'Sometimes', 'Often'],
    likelihood: ['Unlikely', 'Even odds', 'Likely'],
    importance: ['Slightly important', 'Moderately important', 'Quite important'],
    intensity: ['Weak', 'Moderate', 'Strong'],
    confidence: ['Not very confident', 'Somewhat confident', 'Quite confident'],
    preference: ['Somewhat dislike', 'Neutral', 'Somewhat like'],
    profundity: ['Slightly profound', 'Moderately profound', 'Quite profound'],
    custom: ['Near the start', 'In the middle', 'Near the end'],
  },

  // Search placeholders (SearchModal)
  SEARCH_PLACEHOLDER: {
    start: 'tests',
    prefix: 'by',
    topics: ['title', 'topic', 'interest', 'mood', 'hobby', 'taste'],
    end: 'for answers',
  },

  // Shared labels (App-wide)
  common: {
    settings: 'Settings',
    appearance: 'Appearance',
    darkMode: 'Dark mode',
    light: 'Light',
    dark: 'Dark',
    language: 'Language',
    search: 'Search',
    closeSearch: 'Close search',
    nothing: 'Nothing found',
    trySearch: 'Try a different keyword or check the spelling',
    loading: 'Loading, please wait',
    close: 'Close',
    minute: 'min',
    featured: 'Featured tests',
    slide: 'Show slide {{index}}',
    carousel: 'carousel',
    filter: 'Filter by category',
    retry: 'Retry loading categories',
    noCategories: 'No categories yet',
    noTests: 'No tests yet',
    empty: 'No tests in {{title}} yet',
    soon: 'New ones are on the way, check back soon',
    all: 'Show all tests',
    headline: 'Balb — tests about you and your friends',
    login: 'Login',
    test_one:
      '{{title}} — {{count}} quick question on Balb. Drag the slider, get your result and compare with friends.',
    test_few:
      '{{title}} — {{count}} quick questions on Balb. Drag the slider, get your result and compare with friends.',
    test_many:
      '{{title}} — {{count}} quick questions on Balb. Drag the slider, get your result and compare with friends.',
    test_other:
      '{{title}} — {{count}} quick questions on Balb. Drag the slider, get your result and compare with friends.',
  },

  // Footer links (Footer)
  footer: {
    nav: 'Footer',
    explore: 'Explore',
    all: 'All tests',
    categories: 'Categories',
    company: 'Company',
    subscription: 'Subscription',
    contact: 'Contact',
    privacy: 'Privacy',
    terms: 'Terms',
    rights: 'Balb. All rights reserved.',
    tagline: 'Get to know yourself, one test at a time.',
  },

  // Auth forms (AuthModal, useAuthForm, PasswordInput, OAuthCallback)
  auth: {
    unknown: 'Something went wrong, try again',
    verify: 'Verify',
    reset: 'Set new password',
    continue: 'Continue',
    email: 'Email',
    username: 'Username',
    password: 'Password',
    newPassword: 'New password',
    confirm: 'Confirm password',
    forgot: 'forgot password',
    resend: 'resend',
    register: 'register',
    login: 'log in',
    code: '{{count}}-digit code',
    confirmation: 'Confirmation code',
    hide: 'Hide password',
    show: 'Show password',
    apple: 'Continue with Apple',
    google: 'Continue with Google',
    agreement:
      'By continuing, you agree to our <terms>Terms of Service</terms> and acknowledge our <privacy>Privacy Policy</privacy>.',
    enterEmail: 'Enter your email',
    validEmail: 'Enter a valid email, like name@mail.com',
    enterPassword: 'Enter your password',
    enterCode: 'Enter the {{count}}-digit code',
    short: 'Password must be at least {{min}} characters',
    long: 'Password must be at most {{max}} characters',
    match: "Passwords don't match",
    expired: 'Confirmation expired, please verify your email again',
    link: 'If {{email}} has an account, we sent a reset link',
    changed: 'Password updated, log in with your new password',
    sent: 'We sent a {{count}}-digit code to {{email}}',
    oauthTitle: 'Google sign-in · Balb',
    oauthText: 'Signing in with Google.',
  },

  // Avatar names (AvatarPicker)
  avatars: ['Alien', 'Teddy bear', 'Daisy', 'Mushroom', 'Maneki-neko', 'Walker', 'Surfboard'],

  // Avatar backgrounds (AvatarPicker)
  colors: ['Lavender', 'Periwinkle', 'Gold'],
};
