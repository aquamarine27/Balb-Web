import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { motion } from 'motion/react'

import { getErrorCode, googleLogin } from '../../api/authService/auth'
import Loader from '../../components/Loader/Loader'
import {
  AUTH_ERRORS,
  AUTH_UNKNOWN_ERROR,
  EASE,
  OAUTH_CALLBACK,
  STORAGE_KEYS,
} from '../../constants'
import { useAuth } from '../../hooks/useAuth'
import { usePageMeta } from '../../hooks/usePageMeta'
import styles from './OAuthCallback.module.css'

export default function OAuthCallback() {
  usePageMeta({ title: 'Google sign-in · Balb', description: 'Signing in with Google.', noindex: true })
  const [params] = useSearchParams()
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    const fail = (message: string) => {
      if (!cancelled) setError(message)
    }
    const saved = sessionStorage.getItem(STORAGE_KEYS.oauthState)
    sessionStorage.removeItem(STORAGE_KEYS.oauthState)
    if (params.get('error')) return fail(OAUTH_CALLBACK.denied)
    const code = params.get('code')
    if (!code) return fail(OAUTH_CALLBACK.failed)
    if (!saved || saved !== params.get('state')) return fail(OAUTH_CALLBACK.failed)
    googleLogin(code)
      .then((user) => {
        if (cancelled) return
        signIn(user)
        navigate('/', { replace: true })
      })
      .catch((err) => fail((AUTH_ERRORS[getErrorCode(err)] ?? AUTH_UNKNOWN_ERROR)[1]))
    return () => {
      cancelled = true
    }
  }, [params, signIn, navigate])

  return (
    <motion.section
      className={styles.page}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4, ease: EASE }}
    >
      {error ? (
        <>
          <h1 className={styles.title}>{OAUTH_CALLBACK.failed}</h1>
          <p className={styles.reason}>{error}</p>
          <Link to="/?auth=login" className={styles.retry}>
            {OAUTH_CALLBACK.backToLogin}
          </Link>
        </>
      ) : (
        <Loader text={OAUTH_CALLBACK.loading} />
      )}
    </motion.section>
  )
}
