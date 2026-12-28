export interface User {
  id: string;
  username: string;
  email: string;
  avatarIndex: number;
  backgroundIndex: number;
  aiConsent: boolean;
}

// Session data (AuthProvider)
export interface ApiUser {
  id: string;
  username: string | null;
  email: string | null;
  avatar_index: number;
  background_index?: number;
  ai_consent: boolean;
  is_verified: boolean;
  created_at: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  user: ApiUser;
}

export interface Test {
  id: number;
  title: string;
  imageUrl: string | null;
  duration: number | null;
}

// Test catalog (Home, SearchModal)
export interface ApiCategory {
  id: number;
  title: string;
}

export interface ApiTestSummary {
  estimated_minutes?: number | null;
  id: number;
  title: string;
  image_url?: string;
  locale: string;
}

// Test content (TestPage)
export interface ApiEducationCard {
  key: string;
  placement: 'before_test' | 'after_question' | 'after_block' | 'after_result';
  after_position?: number;
  when?: { question: number; min?: number; max?: number };
  title?: string;
  text: string;
}

export type ResponseScale = {
  type:
    | 'agreement'
    | 'frequency'
    | 'likelihood'
    | 'importance'
    | 'intensity'
    | 'confidence'
    | 'preference'
    | 'profundity'
    | 'custom';
  min_label: string;
  max_label: string;
} & ({ mode: 'continuous' } | { mode: 'discrete'; options: { label: string; raw_value: number; value: number }[] });

export interface ApiTest extends ApiTestSummary {
  schema_version?: 1 | 2;
  order_seed?: string;
  response_scale?: ResponseScale;
  education?: ApiEducationCard[];
  version: number;
  categories?: ApiCategory[];
  scales: { key: string; title: string }[];
  questions: { id: number; position: number; text: string; response_scale?: ResponseScale }[];
}

// Test results (TestResult)
export interface ApiTestPreview {
  education?: ApiEducationCard[];
  review_enabled?: boolean;
  show_scales?: boolean;
  result?: {
    type: 'numeric' | 'verdict' | 'category';
    score: number;
    title: string;
    description?: string;
    image_url?: string;
  };
  test_id: number;
  test_version: number;
  test_title: string;
  locale: string;
  scores: { key: string; title: string; normalized_score: number }[];
}

export interface ApiTestResult extends ApiTestPreview {
  attempt_id: number;
  completed_at: string;
}

// AI analysis (TestResult)
interface ReviewAnswer {
  question_id: number;
  question: string;
  agreement_hundredths: number;
}

export interface ApiTestReview {
  analysis?: { text: string }[];
  locale: string;
  summary: string;
  observations: (ReviewAnswer & { contrast?: ReviewAnswer })[];
}

export interface ApiReviewAccess {
  subscribed: boolean;
  free_monthly?: {
    resets_at: string;
    features: { reviews: { remaining: number; limit: number; reserved: number } };
  };
}

// Auth forms (AuthModal)
export type AuthMode = 'login' | 'register' | 'forgot';
export type AuthStep = 'email' | 'code' | 'details' | 'reset';
export type AuthFieldName = 'email' | 'code' | 'username' | 'password' | 'confirm' | 'form';
export type AuthErrors = Partial<Record<AuthFieldName, string>>;
