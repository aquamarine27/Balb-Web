import { useEffect, useRef } from 'react'
import { useLenis } from 'lenis/react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'

import googleIcon from '../../assets/google.png'
import { AUTO_LINKS, CODE_LENGTH, EASE, PHRASES, SUBTITLES, TITLES, submitLabel } from './constants'
import Collapse from './parts/Collapse'
import { ErrorText, Field } from './parts/Field'
import PasswordInput from './parts/PasswordInput'
import SubmitButton from './parts/SubmitButton'
import TextLink from './parts/TextLink'
import { useAuthForm } from './useAuthForm'
import styles from './AuthModal.module.css'

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function AuthModal({ open, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const lenis = useLenis()
  const form = useAuthForm(onClose)
  const { mode, step, errors, attempt, isLogin } = form
  const autoLinks = open && AUTO_LINKS

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      form.resetAll()
      dialog.autofocus = window.matchMedia('(pointer: coarse)').matches
      dialog.showModal()
    }
    if (!open && dialog.open) dialog.close()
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
              transition={{ duration: 0.35, ease: EASE }}
            >
              <h2 className={styles.title}>{TITLES[mode]}</h2>
              <p className={styles.subtitle}>
                {SUBTITLES[mode]}{' '}
                <TextLink
                  key={mode}
                  phrases={isLogin ? PHRASES.register : PHRASES.login}
                  auto={autoLinks}
                  onClick={() => form.goTo(isLogin ? 'register' : 'login')}
                >
                  {isLogin ? 'register' : 'log in'}
                </TextLink>
              </p>
            </motion.div>
          </AnimatePresence>

          <form className={styles.form} onSubmit={form.handleSubmit} noValidate>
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
                  <Field error={errors.username} attempt={attempt}>
                    <input
                      className={styles.input}
                      type="text"
                      placeholder="Username"
                      autoComplete="nickname"
                      autoFocus
                      maxLength={32}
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

              {isLogin && (
                <Collapse key="forgot">
                  <TextLink phrases={PHRASES.forgot} auto={autoLinks} onClick={() => form.goTo('forgot')}>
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
                        <TextLink phrases={PHRASES.resend} auto={autoLinks} onClick={form.sendCode}>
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
                    transition={{ duration: 0.7, ease: EASE }}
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
                <button type="button" className={`${styles.socialButton} ${styles.apple}`}>
                  <span className={styles.appleIcon} />
                  Continue with Apple
                </button>
                {/* TODO(auth): Sign in with Google */}
                <button type="button" className={`${styles.socialButton} ${styles.google}`}>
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
