import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

import { logout, restoreSession } from '../api/authService/auth';
import { onConsentChange, onSessionChange, SESSION_EXPIRED } from '../api/authService/session';
import { tokens } from '../api/authService/tokens';
import { AuthContext } from '../hooks/useAuth';
import type { User } from '../types';

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(() => tokens.hasSession);

  useEffect(() => onConsentChange((id, aiConsent) => {
    setUser((current) => current && current.id === id && current.aiConsent !== aiConsent
      ? { ...current, aiConsent }
      : current);
  }), []);

  // восстанавливаем сессию по cookie
  useEffect(() => {
    if (!tokens.hasSession) return;
    let cancelled = false;
    restoreSession()
      .then((me) => !cancelled && setUser(me))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onExpired = () => setUser(null);
    window.addEventListener(SESSION_EXPIRED, onExpired);
    const off = onSessionChange((event) => {
      if (event === 'logout') setUser(null);
      else void restoreSession().then(setUser);
    });
    return () => {
      window.removeEventListener(SESSION_EXPIRED, onExpired);
      off();
    };
  }, []);

  const signOut = useCallback(async () => {
    setUser(null);
    await logout();
  }, []);

  const value = useMemo(() => ({ user, loading, signIn: setUser, signOut }), [user, loading, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
