import { isAxiosError } from 'axios';

import { STORAGE_KEYS } from '../../constants';
import type { ApiUser, TokenResponse, User } from '../../types';

import api from '../axiosInstance';
import { AUTH } from '../endpoints';
import { endSession, isSessionRejected, refreshSession, startSession } from './session';

interface ProfileChanges {
  username?: string;
  avatar_index?: number;
  background_index?: number;
  ai_consent?: boolean;
}

// Email fallback (Profile)
function maskEmail(email: ApiUser['email']) {
  if (!email) return '';

  const at = email.lastIndexOf('@');
  const dot = email.indexOf('.', at + 1);
  if (at <= 0 || dot <= at + 1) return '******';

  const local = Array.from(email.slice(0, at));
  const domain = Array.from(email.slice(at + 1, dot));
  return `${local[0]}******${local.at(-1)}@${domain[0]}***${email.slice(dot)}`;
}

function toUser(raw: ApiUser): User {
  return {
    id: raw.id,
    username: raw.username ?? '',
    email: maskEmail(raw.email),
    avatarIndex: raw.avatar_index,
    backgroundIndex: raw.background_index ?? 0,
    aiConsent: raw.ai_consent === true,
  };
}

function saveSession(data: TokenResponse) {
  startSession(data);
  return toUser(data.user);
}

// Session recovery
export async function restoreSession() {
  try {
    return toUser((await refreshSession()).user);
  } catch (error) {
    if (!isSessionRejected(error)) throw error;
    endSession(false);
    return null;
  }
}

// Email registration
export async function startRegistration(email: string, signal: AbortSignal) {
  await api.post(AUTH.register, { email }, { signal });
}

export async function confirmRegistration(email: string, code: string, signal: AbortSignal) {
  const { data } = await api.post<{ setup_token: string }>(AUTH.registerConfirm, { email, code }, { signal });
  return data.setup_token;
}

export async function completeRegistration(setupToken: string, username: string, password: string, signal: AbortSignal) {
  const { data } = await api.post<TokenResponse>(AUTH.registerComplete, {
    setup_token: setupToken,
    username,
    password,
  }, { signal });
  return saveSession(data);
}

// Password login
export async function login(email: string, password: string, signal: AbortSignal) {
  const { data } = await api.post<TokenResponse>(AUTH.login, { email, password }, { signal });
  return saveSession(data);
}

// Google OAuth
export function googleAuthUrl() {
  const query = new URLSearchParams({
    client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID ?? '',
    redirect_uri: `${window.location.origin}/oauth/callback`,
    response_type: 'code',
    scope: 'openid email profile',
    state: crypto.randomUUID().replace(/-/g, ''),
  });
  sessionStorage.setItem(STORAGE_KEYS.oauthState, query.get('state') ?? '');
  return `https://accounts.google.com/o/oauth2/v2/auth?${query}`;
}

export async function googleLogin(code: string) {
  const { data } = await api.post<TokenResponse>(AUTH.google, { code });
  return saveSession(data);
}

// Profile settings
export async function getMe() {
  const { data } = await api.get<ApiUser>(AUTH.me);
  return toUser(data);
}

export async function updateProfile(changes: ProfileChanges) {
  const { data } = await api.patch<ApiUser>(AUTH.me, changes);
  return toUser(data);
}

export async function logout() {
  endSession();
  await api.post(AUTH.logout).catch(() => {});
}

// Password recovery
export async function forgotPassword(email: string, signal: AbortSignal) {
  await api.post(AUTH.forgotPassword, { email }, { signal });
}

export async function resetPassword(resetToken: string, newPassword: string, signal: AbortSignal) {
  await api.post(AUTH.resetPassword, { reset_token: resetToken, new_password: newPassword }, { signal });
}

// API errors
export function getErrorCode(error: unknown): string {
  if (!isAxiosError(error)) return 'unknown';
  if (!error.response) return 'network';
  return (error.response.data as { error?: { code?: string } })?.error?.code ?? 'unknown';
}
