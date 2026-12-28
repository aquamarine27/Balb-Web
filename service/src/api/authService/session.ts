import { isAxiosError } from 'axios';
import { publicApi } from '../availability';

import { AUTH_SESSION } from '../../constants';
import { AUTH } from '../endpoints';
import { tokens } from './tokens';
import type { TokenResponse } from '../../types';

export const SESSION_EXPIRED = 'auth:session-expired';

export function isSessionRejected(error: unknown) {
  return isAxiosError(error) && error.response?.status === 401;
}

type SessionEvent = 'login' | 'logout' | 'settings';

const channel = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel(AUTH_SESSION.channel);
let timer = 0;
let refreshing: Promise<TokenResponse> | null = null;
const consentListeners = new Set<(id: string, enabled: boolean) => void>();

export function onConsentChange(listener: (id: string, enabled: boolean) => void) {
  consentListeners.add(listener);
  return () => { consentListeners.delete(listener); };
}

function notifyConsent(id: string, enabled: boolean) {
  consentListeners.forEach((listener) => listener(id, enabled));
}

function schedule(expiresIn: number) {
  clearTimeout(timer);
  const delay = Math.max(AUTH_SESSION.minDelay, expiresIn * 1000 - AUTH_SESSION.refreshAhead);
  timer = window.setTimeout(() => void refreshSession().catch(() => {}), delay);
}

function apply(data: TokenResponse) {
  tokens.set(data.access_token);
  schedule(data.expires_in);
}

// refresh_token
export function startSession(data: TokenResponse) {
  apply(data);
  channel?.postMessage('login' satisfies SessionEvent);
}

export function endSession(notify = true) {
  clearTimeout(timer);
  tokens.clear();
  if (notify) channel?.postMessage('logout' satisfies SessionEvent);
}


export function refreshSession() {
  const run = () =>
    publicApi.post<TokenResponse>(AUTH.refresh, null, { withCredentials: true }).then(({ data }) => {
      apply(data);
      notifyConsent(data.user.id, data.user.ai_consent === true);
      return data;
    });
  refreshing ??= (navigator.locks ? navigator.locks.request(AUTH_SESSION.lock, run) : run()).finally(() => {
    refreshing = null;
  });
  return refreshing;
}

// Refresh after PATCH
async function refreshSettings() {
  if (refreshing) await refreshing;
  return refreshSession();
}

export async function syncConsent(id: string, enabled: boolean) {
  notifyConsent(id, enabled);
  channel?.postMessage('settings' satisfies SessionEvent);
  return refreshSettings();
}

// вход или выход в другой вкладке
export function onSessionChange(listener: (event: SessionEvent) => void) {
  if (!channel) return () => {};
  const handle = ({ data }: MessageEvent<SessionEvent>) => {
    if (data === 'logout') endSession(false);
    if (data === 'settings' && tokens.hasSession) void refreshSettings().catch(() => {});
    if (data === 'login' || data === 'logout') listener(data);
  };
  channel.addEventListener('message', handle);
  return () => channel.removeEventListener('message', handle);
}
