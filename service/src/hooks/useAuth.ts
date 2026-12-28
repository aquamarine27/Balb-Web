import { createContext, useContext } from 'react';

import type { ApiReviewAccess, User } from '../types';

export interface AuthState {
  user: User | null;
  access: ApiReviewAccess | null | undefined;
  refreshAccess: () => Promise<ApiReviewAccess | undefined>;
  loading: boolean;
  signIn: (user: User) => void;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthState | null>(null);

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}
