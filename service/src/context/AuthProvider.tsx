import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

import { logout, restoreSession } from '../api/authService/auth';
import { onConsentChange, onSessionChange, SESSION_EXPIRED } from '../api/authService/session';
import { tokens } from '../api/authService/tokens';
import { AuthContext } from '../hooks/useAuth';
import { useSubscription } from '../hooks/useSubscription';
import type { User } from '../types';

import ErrorScreen from '../pages/ErrorScreen/ErrorScreen';

interface Props {
  children: ReactNode;
}

export default function AuthProvider({ children }: Props) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(() => tokens.hasSession);
  const [isUnavailable, setIsUnavailable] = useState(false);
  const { access, refreshAccess } = useSubscription(user?.id);

  useEffect(() => {
    return onConsentChange((id, aiConsent) => {
      setUser((current) => {
        if (!current || current.id !== id || current.aiConsent === aiConsent) return current;
        return { ...current, aiConsent };
      });
    });
  }, []);

  // Session restore (AuthProvider)
  useEffect(() => {
    if (!tokens.hasSession) return;
    let isCancelled = false;

    restoreSession()
      .then((me) => !isCancelled && setUser(me))
      .catch(() => !isCancelled && setIsUnavailable(true))
      .finally(() => !isCancelled && setIsLoading(false));

    return () => {
      isCancelled = true;
    };
  }, []);

  useEffect(() => {
    const handleSessionExpired = () => setUser(null);
    window.addEventListener(SESSION_EXPIRED, handleSessionExpired);

    const unsubscribe = onSessionChange((event) => {
      if (event === 'logout') {
        setUser(null);
        return;
      }

      void restoreSession().then(setUser).catch(() => setIsUnavailable(true));
    });

    return () => {
      window.removeEventListener(SESSION_EXPIRED, handleSessionExpired);
      unsubscribe();
    };
  }, []);

  const handleSignOut = useCallback(async () => {
    setUser(null);
    await logout();
  }, []);

  const value = useMemo(() => ({
    user,
    access,
    refreshAccess,
    loading: isLoading,
    signIn: setUser,
    signOut: handleSignOut,
  }), [user, access, refreshAccess, isLoading, handleSignOut]);

  if (isUnavailable) return <ErrorScreen kind="OFF" onRetry={() => window.location.reload()} />;

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
