import axios from 'axios'

import { AUTH_SESSION } from '../../constants'
import { AUTH, BASE_URL } from '../endpoints'
import { tokens } from './tokens'
import type { TokenResponse } from '../../types'

export const SESSION_EXPIRED = 'auth:session-expired'

type SessionEvent = 'login' | 'logout'

const channel = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel(AUTH_SESSION.channel)
let timer = 0
let refreshing: Promise<TokenResponse> | null = null

// обновляем заранее, за минуту до истечения, а не после ошибки 401
function schedule(expiresIn: number) {
  clearTimeout(timer)
  const delay = Math.max(AUTH_SESSION.minDelay, expiresIn * 1000 - AUTH_SESSION.refreshAhead)
  timer = window.setTimeout(() => void refreshSession().catch(() => {}), delay)
}

function apply(data: TokenResponse) {
  tokens.set(data.access_token)
  schedule(data.expires_in)
}

// refresh_token из тела ответа сайт не хранит
export function startSession(data: TokenResponse) {
  apply(data)
  channel?.postMessage('login' satisfies SessionEvent)
}

export function endSession(notify = true) {
  clearTimeout(timer)
  tokens.clear()
  if (notify) channel?.postMessage('logout' satisfies SessionEvent)
}


export function refreshSession() {
  const run = () =>
    axios.post<TokenResponse>(`${BASE_URL}${AUTH.refresh}`, null, { withCredentials: true }).then(({ data }) => {
      apply(data)
      return data
    })
  refreshing ??= (navigator.locks ? navigator.locks.request(AUTH_SESSION.lock, run) : run()).finally(() => {
    refreshing = null
  })
  return refreshing
}

// вход или выход в другой вкладке
export function onSessionChange(listener: (event: SessionEvent) => void) {
  if (!channel) return () => {}
  const handle = ({ data }: MessageEvent<SessionEvent>) => {
    if (data === 'logout') endSession(false)
    if (data === 'login' || data === 'logout') listener(data)
  }
  channel.addEventListener('message', handle)
  return () => channel.removeEventListener('message', handle)
}
