import { useEffect, useEffectEvent, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { motion } from 'motion/react';

import { getErrorCode, googleLogin } from '../../api/authService/auth';
import { EASE, STORAGE_KEYS } from '../../constants';
import { useAuth } from '../../hooks/useAuth';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useMessages } from '../../i18n';

import Loader from '../../components/Loader/Loader';

import styles from './OAuthCallback.module.css';

export default function OAuthCallback() {
  const { auth, AUTH_ERRORS, OAUTH_CALLBACK } = useMessages();
  usePageMeta({ title: auth.oauthTitle, description: auth.oauthText, noindex: true });
  const [params] = useSearchParams();
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  const describeError = useEffectEvent((key: string) => {
    if (key === 'denied') return OAUTH_CALLBACK.denied;
    if (key === 'failed') return OAUTH_CALLBACK.failed;
    return AUTH_ERRORS[key as keyof typeof AUTH_ERRORS] ?? auth.unknown;
  });

  useEffect(() => {
    let isCancelled = false;

    const handleFailure = (key: string) => {
      if (!isCancelled) setError(describeError(key));
    };

    const savedState = sessionStorage.getItem(STORAGE_KEYS.oauthState);
    sessionStorage.removeItem(STORAGE_KEYS.oauthState);

    if (params.get('error')) return handleFailure('denied');
    const code = params.get('code');
    if (!code) return handleFailure('failed');
    if (!savedState || savedState !== params.get('state')) return handleFailure('failed');

    googleLogin(code)
      .then((user) => {
        if (isCancelled) return;
        signIn(user);
        navigate('/', { replace: true });
      })
      .catch((error) => handleFailure(getErrorCode(error)));

    return () => {
      isCancelled = true;
    };
  }, [params, signIn, navigate]);

  return (
    <motion.section className={styles.page}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4, ease: EASE }}
    >
      {error ? (
        <>
          <h1 className={styles.title}>{OAUTH_CALLBACK.failed}</h1>
          <p className={styles.reason}>{error}</p>
          <Link className={styles.retry}
            to="/?auth=login"
          >
            {OAUTH_CALLBACK.backToLogin}
          </Link>
        </>
      ) : (
        <Loader text={OAUTH_CALLBACK.loading} />
      )}
    </motion.section>
  );
}
