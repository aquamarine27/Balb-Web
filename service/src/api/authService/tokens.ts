// TODO(security): refresh-токен в localStorage виден любому JS (XSS).
// Нужна правка бекенда: отдавать его в HttpOnly; Secure; SameSite=Strict cookie,
// тогда здесь храним только access-токен в памяти
import { STORAGE_KEYS } from '../../constants'

const ACCESS_KEY = STORAGE_KEYS.accessToken
const REFRESH_KEY = STORAGE_KEYS.refreshToken

function read(key: string) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export const tokens = {
  get access() {
    return read(ACCESS_KEY)
  },
  get refresh() {
    return read(REFRESH_KEY)
  },
  set(access: string, refresh: string) {
    try {
      localStorage.setItem(ACCESS_KEY, access)
      localStorage.setItem(REFRESH_KEY, refresh) // TODO(security): перенести в HttpOnly cookie на бекенде
    } catch {
    }
  },
  clear() {
    try {
      localStorage.removeItem(ACCESS_KEY)
      localStorage.removeItem(REFRESH_KEY)
    } catch {
      
    }
  },
}
