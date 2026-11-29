import { createContext, useContext } from 'react'

import type { User } from '../types'

export interface AuthState {
  user: User | null;
  // true, пока при загрузке страницы проверяем сохранённую сессию
  loading: boolean;
  signIn: (user: User) => void;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthState | null>(null)

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
