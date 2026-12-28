import { isAxiosError } from 'axios';

import { AUTH_SESSION } from '../../constants';
import type { TokenResponse } from '../../types';

import { publicApi } from '../availability';
import { AUTH } from '../endpoints';
import { tokens } from './tokens';

type SessionEvent = 'login' | 'logout' | 'settings';
type ConsentListener = (id: string, enabled: boolean) => void;

// Session event (AuthProvider)
export const SESSION_EXPIRED = 'auth:session-expired';

// Cross-tab sync
const channel = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel(AUTH_SESSION.channel);
const consentListeners = new Set<ConsentListener>();

let refreshTimer = 0;
let refreshing: Promise<TokenResponse> | null = null;

export function isSessionRejected(error: unknown) {
  return isAxiosError(error) && error.response?.status === 401;
}

export function onConsentChange(listener: ConsentListener) {
  consentListeners.add(listener);
  return () => { consentListeners.delete(listener); };
}

function notifyConsent(id: string, enabled: boolean) {
  consentListeners.forEach((listener) => listener(id, enabled));
}

function scheduleRefresh(expiresIn: number) {
  clearTimeout(refreshTimer);
  const delay = Math.max(AUTH_SESSION.minDelay, expiresIn * 1000 - AUTH_SESSION.refreshAhead);
  refreshTimer = window.setTimeout(() => void refreshSession().catch(() => {}), delay);
}

function applySession(data: TokenResponse) {
  tokens.set(data.access_token);
  scheduleRefresh(data.expires_in);
}

export function startSession(data: TokenResponse) {
  applySession(data);
  channel?.postMessage('login' satisfies SessionEvent);
}

export function endSession(shouldNotify = true) {
  clearTimeout(refreshTimer);
  tokens.clear();
  if (shouldNotify) channel?.postMessage('logout' satisfies SessionEvent);
}

async function requestRefresh() {
  const { data } = await publicApi.post<TokenResponse>(AUTH.refresh, null, { withCredentials: true });
  applySession(data);
  notifyConsent(data.user.id, data.user.ai_consent === true);
  return data;
}

export function refreshSession() {
  if (refreshing) return refreshing;

  const request = navigator.locks ? navigator.locks.request(AUTH_SESSION.lock, requestRefresh) : requestRefresh();
  refreshing = request.finally(() => {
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

// Cross-tab events
export function onSessionChange(listener: (event: SessionEvent) => void) {
  if (!channel) return () => {};

  const handleMessage = ({ data }: MessageEvent<SessionEvent>) => {
    if (data === 'logout') endSession(false);
    if (data === 'settings' && tokens.hasSession) void refreshSettings().catch(() => {});
    if (data === 'login' || data === 'logout') listener(data);
  };

  channel.addEventListener('message', handleMessage);
  return () => channel.removeEventListener('message', handleMessage);
}
