import { isAxiosError } from 'axios'

import api from '../axiosInstance'
import { AUTH } from '../endpoints'
import { tokens } from './tokens'
import type { ApiUser, TokenResponse, User } from '../../types'

function toUser(raw: ApiUser): User {
  return {
    id: raw.id,
    username: raw.username ?? '',
    email: raw.email ?? '',
    avatarIndex: raw.avatar_index,
  }
}

function saveSession(data: TokenResponse) {
  tokens.set(data.access_token, data.refresh_token)
  return toUser(data.user)
}

// - registration flow
export async function startRegistration(email: string) {
  await api.post(AUTH.register, { email })
}

// -confirmRegistration
export async function confirmRegistration(email: string, code: string) {
  const { data } = await api.post<{ setup_token: string }>(AUTH.registerConfirm, { email, code })
  return data.setup_token
}

// - finalizeRegistration
export async function completeRegistration(setupToken: string, username: string, password: string) {
  const { data } = await api.post<TokenResponse>(AUTH.registerComplete, {
    setup_token: setupToken,
    username,
    password,
  })
  return saveSession(data)
}

// - login flow
export async function login(email: string, password: string) {
  const { data } = await api.post<TokenResponse>(AUTH.login, { email, password })
  return saveSession(data)
}

// - refresh flow
export async function getMe() {
  const { data } = await api.get<ApiUser>(AUTH.me)
  return toUser(data)
}

// - logout flow
export async function updateProfile(changes: { username?: string }) {
  const { data } = await api.patch<ApiUser>(AUTH.me, changes)
  return toUser(data)
}

export async function logout() {
  const refresh = tokens.refresh
  tokens.clear()
  if (refresh) await api.post(AUTH.logout, { refresh_token: refresh }).catch(() => {})
}

// - forgot password flow (placeholder for future implementation)
export async function forgotPassword(email: string) {
  const { data } = await api.post<{ reset_token?: string }>(AUTH.forgotPassword, { email })
  return data.reset_token ?? null
}

// - reset password flow
export async function resetPassword(resetToken: string, newPassword: string) {
  await api.post(AUTH.resetPassword, { reset_token: resetToken, new_password: newPassword })
}

// - change password flow
export function getErrorCode(error: unknown): string {
  if (!isAxiosError(error)) return 'unknown'
  if (!error.response) return 'network'
  return (error.response.data as { error?: { code?: string } })?.error?.code ?? 'unknown'
}
