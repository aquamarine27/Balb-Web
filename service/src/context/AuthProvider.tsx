import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'

import { getMe, logout } from '../api/authService/auth'
import { SESSION_EXPIRED } from '../api/axiosInstance'
import { tokens } from '../api/authService/tokens'
import { AuthContext } from '../hooks/useAuth'
import type { User } from '../types'

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(() => tokens.refresh !== null)

  // при загрузке: если есть сохранённая сессия, берем пользователя
  useEffect(() => {
    if (!tokens.refresh) return
    let cancelled = false
    getMe()
      .then((me) => !cancelled && setUser(me))
      .catch(() => {})
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const onExpired = () => setUser(null)
    window.addEventListener(SESSION_EXPIRED, onExpired)
    return () => window.removeEventListener(SESSION_EXPIRED, onExpired)
  }, [])

  const signOut = useCallback(async () => {
    setUser(null)
    await logout()
  }, [])

  const value = useMemo(() => ({ user, loading, signIn: setUser, signOut }), [user, loading, signOut])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
