export interface User {
  id: string;
  username: string;
  email: string;
  avatarIndex: number;
  backgroundIndex: number;
}

// пользователь из API
export interface ApiUser {
  id: string;
  username: string | null;
  email: string | null;
  avatar_index: number;
  background_index?: number;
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

export interface Quiz {
  id: number;
  title: string;
  imageUrl: string | null;
  duration: number | null; // placeholder: на бекенде нет, минуты
}

// тесты из API
export interface ApiCategory {
  id: number;
  title: string;
}

export interface ApiTestSummary {
  id: number;
  title: string;
  image_url?: string;
  locale: string;
}

export interface ApiTest extends ApiTestSummary {
  version: number;
  categories?: ApiCategory[];
  scales: { key: string; title: string }[];
  questions: { id: number; position: number; text: string }[];
}

export interface ApiTestResult {
  attempt_id: number;
  test_id: number;
  test_version: number;
  test_title: string;
  locale: string;
  completed_at: string;
  scores: { key: string; title: string; normalized_score: number }[];
}

// экраны модалки входа
export type AuthMode = 'login' | 'register' | 'forgot'
export type AuthStep = 'email' | 'code' | 'details' | 'reset'
export type AuthFieldName = 'email' | 'code' | 'username' | 'password' | 'confirm' | 'form'
export type AuthErrors = Partial<Record<AuthFieldName, string>>
