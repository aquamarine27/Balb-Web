import { useEffect, useEffectEvent, useRef } from 'react'
import { useLenis } from 'lenis/react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'

import googleIcon from '../../assets/google.png'
import { googleAuthUrl } from '../../api/authService/auth'
import {
  AUTH_PHRASES,
  AUTH_SUBTITLES,
  AUTH_TITLES,
  CODE_LENGTH,
  MODAL_EASE,
} from '../../constants'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { Terms } from '../../pages/lazy'
import type { AuthMode, AuthStep } from '../../types'
import { onIntent } from '../../utils/lazyWithPreload'
import Collapse from './parts/Collapse'
import { ErrorText, Field } from './parts/Field'
import PasswordInput from './parts/PasswordInput'
import SubmitButton from './parts/SubmitButton'
import TextLink from './parts/TextLink'
import { useAuthForm } from './useAuthForm'
import styles from './AuthModal.module.css'

const termsLink = { target: '_blank', rel: 'noopener noreferrer', ...onIntent(Terms.preload) }

// текст главной кнопки для текущего экрана
function submitLabel(mode: AuthMode, step: AuthStep) {
  if (mode === 'login') return 'Log in'
  if (step === 'code') return 'Verify'
  if (step === 'details') return 'Sign up'
  if (step === 'reset') return 'Set new password'
  return 'Continue'
}

interface Props {
  open: boolean;
  onClose: () => void;
  initialMode?: AuthMode;
  resetToken?: string;
  onModeChange?: (mode: AuthMode) => void;
}

export default function AuthModal({ open, onClose, initialMode = 'login', resetToken, onModeChange }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const lenis = useLenis()
  const form = useAuthForm(onClose, initialMode)
  const { mode, step, errors, attempt, isLogin } = form
  const isTouch = useMediaQuery('(hover: none)')
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const autoLinks = open && isTouch && !reducedMotion

  const reportMode = useEffectEvent(() => {
    if (open) onModeChange?.(mode)
  })
  useEffect(() => {
    reportMode()
  }, [mode])

  const syncDialog = useEffectEvent(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      form.resetAll(initialMode, resetToken)
      dialog.autofocus = window.matchMedia('(pointer: coarse)').matches
      dialog.showModal()
    }
    if (!open && dialog.open) {
      dialog.close()
      form.resetAll('login')
    }
  })
  useEffect(() => {
    syncDialog()
  }, [open])

  useEffect(() => {
    if (open) lenis?.stop()
    else lenis?.start()
  }, [open, lenis])

  return (
    <dialog ref={ref} className={styles.dialog} onClose={onClose} onCancel={(e) => e.preventDefault()}>
      <MotionConfig reducedMotion="user">
        <div className={styles.card}>
          <button type="button" className={styles.close} aria-label="Close" onClick={onClose}>
            <span className={styles.closeIcon} />
          </button>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={mode}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: MODAL_EASE }}
            >
              <h2 className={styles.title}>{AUTH_TITLES[mode]}</h2>
              {form.showModeSwitch && (
                <p className={styles.subtitle}>
                  {AUTH_SUBTITLES[mode]}{' '}
                  <TextLink
                    key={mode}
                    phrases={isLogin ? AUTH_PHRASES.register : AUTH_PHRASES.login}
                    auto={autoLinks}
                    onClick={() => form.goTo(isLogin ? 'register' : 'login')}
                  >
                    {isLogin ? 'register' : 'log in'}
                  </TextLink>
                </p>
              )}
            </motion.div>
          </AnimatePresence>

          <form className={styles.form} onSubmit={form.handleSubmit} noValidate>
            {step !== 'reset' && (
              <Field error={errors.email} attempt={attempt}>
                <input
                  className={styles.input}
                  type="email"
                  placeholder="Email"
                  autoComplete={isLogin ? 'email' : 'username'}
                  required
                  aria-invalid={!!errors.email}
                  value={form.email}
                  onChange={(e) => form.changeEmail(e.target.value)}
                />
              </Field>
            )}

            <AnimatePresence initial={false}>
              {form.showCode && (
                <Collapse key="code">
                  <Field error={errors.code} attempt={attempt}>
                    <input
                      className={`${styles.input} ${styles.codeInput}`}
                      type="text"
                      inputMode="numeric"
                      placeholder={`${CODE_LENGTH}-digit code`}
                      autoComplete="one-time-code"
                      readOnly={form.pending}
                      autoFocus
                      maxLength={CODE_LENGTH}
                      aria-label="Confirmation code"
                      aria-invalid={!!errors.code}
                      value={form.code}
                      onChange={(e) => form.changeCode(e.target.value)}
                    />
                  </Field>
                </Collapse>
              )}

              {form.showUsername && (
                <Collapse key="username">
                  <Field error={errors.username} attempt={attempt} errorId="register-name-error">
                    <input
                      className={styles.input}
                      type="text"
                      placeholder="Username"
                      autoComplete="nickname"
                      readOnly={form.pending}
                      autoFocus
                      autoCapitalize="none"
                      spellCheck={false}
                      aria-describedby={errors.username ? 'register-name-error' : undefined}
                      aria-invalid={!!errors.username}
                      value={form.username}
                      onChange={(e) => form.changeUsername(e.target.value)}
                    />
                  </Field>
                </Collapse>
              )}

              {form.showPassword && (
                <Collapse key="password">
                  <Field error={errors.password} attempt={attempt}>
                    <PasswordInput
                      key={mode}
                      readOnly={form.pending}
                      placeholder={step === 'reset' ? 'New password' : 'Password'}
                      autoComplete={isLogin ? 'current-password' : 'new-password'}
                      required
                      aria-invalid={!!errors.password}
                      value={form.password}
                      onChange={(e) => form.changePassword(e.target.value)}
                    />
                  </Field>
                </Collapse>
              )}

              {form.showConfirm && (
                <Collapse key="confirm">
                  <Field error={errors.confirm} attempt={attempt}>
                    <PasswordInput
                      key={mode}
                      readOnly={form.pending}
                      placeholder="Confirm password"
                      autoComplete="new-password"
                      required
                      aria-invalid={!!errors.confirm}
                      value={form.confirm}
                      onChange={(e) => form.changeConfirm(e.target.value)}
                    />
                  </Field>
                </Collapse>
              )}

              {mode === 'register' && step === 'email' && (
                <Collapse key="terms">
                  <label className={styles.terms}>
                    <input
                      type="checkbox"
                      required
                      checked={form.termsAccepted}
                      disabled={form.pending}
                      onChange={(e) => form.setTermsAccepted(e.target.checked)}
                    />
                    <span>
                      I agree to the <a href="/terms#acceptance" {...termsLink}>Terms of Service</a>{' '}
                      and acknowledge the <a href="/terms#privacy" {...termsLink}>Privacy Policy</a>.
                    </span>
                  </label>
                </Collapse>
              )}

              {isLogin && (
                <Collapse key="forgot">
                  <TextLink phrases={AUTH_PHRASES.forgot} auto={autoLinks} onClick={() => form.goTo('forgot')}>
                    forgot password
                  </TextLink>
                </Collapse>
              )}

              {form.notice && (
                <Collapse key="notice">
                  <p className={styles.notice} role="status">
                    {form.notice}
                    {form.showCode && (
                      <>
                        {' '}
                        <TextLink phrases={AUTH_PHRASES.resend} auto={autoLinks} onClick={form.sendCode}>
                          resend
                        </TextLink>
                      </>
                    )}
                  </p>
                </Collapse>
              )}

              {errors.form && (
                <Collapse key="form-error" inner={styles.errorInner}>
                  <ErrorText message={errors.form} />
                </Collapse>
              )}

              {form.canSubmit && (
                <Collapse key="submit">
                  <motion.div
                    className={styles.submitWrap}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{ duration: 0.7, ease: MODAL_EASE }}
                  >
                    <SubmitButton pending={form.pending}>{submitLabel(mode, step)}</SubmitButton>
                  </motion.div>
                </Collapse>
              )}
            </AnimatePresence>
          </form>

          <AnimatePresence initial={false}>
            {!form.isForgot && step === 'email' && (
              <Collapse key="social" inner={styles.social}>
                {/* TODO(auth): Sign in with Apple */}
                <button type="button" className={`${styles.socialButton} ${styles.apple}`} disabled={form.needsTerms}>
                  <span className={styles.appleIcon} />
                  Continue with Apple
                </button>
                <button
                  type="button"
                  className={`${styles.socialButton} ${styles.google}`}
                  disabled={form.needsTerms || form.pending}
                  onClick={() => window.location.assign(googleAuthUrl())}
                >
                  <img className={styles.googleIcon} src={googleIcon} alt="" />
                  Continue with Google
                </button>
              </Collapse>
            )}
          </AnimatePresence>
        </div>
      </MotionConfig>
    </dialog>
  )
}
