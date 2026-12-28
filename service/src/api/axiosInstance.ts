import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';

import { watchRegion } from './availability';
import { AUTH, BASE_URL } from './endpoints';
import { endSession, isSessionRejected, refreshSession, SESSION_EXPIRED } from './authService/session';
import { tokens } from './authService/tokens';

type RetryRequest = InternalAxiosRequestConfig & { _retry?: boolean };

// Auth cookie scope
const AUTH_PREFIX = '/auth/';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

watchRegion(api);

function handleRequest(config: InternalAxiosRequestConfig) {
  const token = tokens.access;

  if (token) config.headers.Authorization = `Bearer ${token}`;
  if (config.url?.startsWith(AUTH_PREFIX)) config.withCredentials = true;

  return config;
}

async function handleResponseError(error: AxiosError) {
  const original: RetryRequest | undefined = error.config;
  if (error.response?.status !== 401 || !original || original._retry) throw error;

  const isAuthCall = original.url?.startsWith(AUTH_PREFIX) && original.url !== AUTH.me;
  if (isAuthCall || !tokens.hasSession) throw error;

  original._retry = true;
  try {
    const { access_token } = await refreshSession();
    original.headers.Authorization = `Bearer ${access_token}`;
    return api(original);
  } catch (refreshError) {
    if (!isSessionRejected(refreshError)) throw refreshError;
    endSession();
    window.dispatchEvent(new Event(SESSION_EXPIRED));
    throw error;
  }
}

api.interceptors.request.use(handleRequest);
api.interceptors.response.use(undefined, handleResponseError);

export default api;
