import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'

import { AUTH } from './endpoints'
import { tokens } from './authService/tokens'
import type { TokenResponse } from '../types'

export const BASE_URL = import.meta.env.VITE_API_URL ?? '/api/v1'

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})


export const SESSION_EXPIRED = 'auth:session-expired'

//перехватчик для токена авторизации
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = tokens.access
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

let refreshing: Promise<string> | null = null

function refreshAccessToken() {
  refreshing ??= axios
    .post<TokenResponse>(`${BASE_URL}${AUTH.refresh}`, { refresh_token: tokens.refresh })
    .then(({ data }) => {
      tokens.set(data.access_token, data.refresh_token)
      return data.access_token
    })
    .finally(() => {
      refreshing = null
    })
  return refreshing
}

//перехватчик для обработки ошибок
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined
    const isAuthCall = original?.url?.startsWith('/auth/') && original.url !== AUTH.me

    // access-токен живёт 15 минут: на 401 один раз пробуем обновить и повторить запрос
    if (error.response?.status === 401 && original && !original._retry && !isAuthCall && tokens.refresh) {
      original._retry = true
      try {
        const access = await refreshAccessToken()
        original.headers.Authorization = `Bearer ${access}`
        return api(original)
      } catch {
        tokens.clear()
        window.dispatchEvent(new Event(SESSION_EXPIRED))
      }
    }

    return Promise.reject(error)
  },
)

export default api
