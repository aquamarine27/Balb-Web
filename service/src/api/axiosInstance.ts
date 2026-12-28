import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';

import { watchRegion } from './availability';
import { AUTH, BASE_URL } from './endpoints';
import { endSession, isSessionRejected, refreshSession, SESSION_EXPIRED } from './authService/session';
import { tokens } from './authService/tokens';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

watchRegion(api);

//перехватчик для токена авторизации
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = tokens.access;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  // cookie с refresh-токеном нужна только запросам авторизации
  if (config.url?.startsWith('/auth/')) config.withCredentials = true;
  return config;
});

//перехватчик для обработки ошибок
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;
    const isAuthCall = original?.url?.startsWith('/auth/') && original.url !== AUTH.me;

    if (error.response?.status === 401 && original && !original._retry && !isAuthCall && tokens.hasSession) {
      original._retry = true;
      try {
        const { access_token } = await refreshSession();
        original.headers.Authorization = `Bearer ${access_token}`;
        return api(original);
      } catch (refreshError) {
        if (!isSessionRejected(refreshError)) throw refreshError;
        endSession();
        window.dispatchEvent(new Event(SESSION_EXPIRED));
      }
    }

    return Promise.reject(error);
  },
);

export default api;
