import { useEffect, useEffectEvent, useLayoutEffect, useRef, type SyntheticEvent } from 'react';
import { Trans } from 'react-i18next';
import { useLenis } from 'lenis/react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';

import { useMessages } from '../../i18n';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { useAuthForm } from './useAuthForm';
import { googleAuthUrl } from '../../api/authService/auth';
import { CODE_LENGTH, MODAL_EASE } from '../../constants';
import type { AuthMode, AuthStep } from '../../types';
import { onIntent } from '../../utils/lazyWithPreload';

import { Terms } from '../../pages/lazy';
import Collapse from './parts/Collapse';
import { ErrorText, Field } from './parts/Field';
import PasswordInput from './parts/PasswordInput';
import SubmitButton from './parts/SubmitButton';
import TextLink from './parts/TextLink';

import googleIcon from '../../assets/google.png';
import styles from './AuthModal.module.css';

interface Props {
  open: boolean;
  onClose: () => void;
  onExited: () => void;
  initialMode?: AuthMode;
  resetToken?: string;
  onModeChange?: (mode: AuthMode) => void;
}

// Legal links (Registration)
const termsLink = { target: '_blank', rel: 'noopener noreferrer', ...onIntent(Terms.preload) };

// Submit label
function useSubmitLabel(mode: AuthMode, step: AuthStep) {
  const { AUTH_TITLES, auth } = useMessages();
  if (mode === 'login') return AUTH_TITLES.login;
  if (step === 'code') return auth.verify;
  if (step === 'details') return AUTH_TITLES.register;
  if (step === 'reset') return auth.reset;
  return auth.continue;
}

export default function AuthModal({ open, onClose, onExited, initialMode = 'login', resetToken, onModeChange }: Props) {
  const { auth, AUTH_PHRASES, AUTH_SUBTITLES, AUTH_TITLES, common, t } = useMessages();
  const ref = useRef<HTMLDialogElement>(null);
  const lenis = useLenis();
  const form = useAuthForm(onClose, initialMode, resetToken);
  const { mode, step, errors, attempt, isLogin } = form;
  const submitLabel = useSubmitLabel(mode, step);
  const isTouch = useMediaQuery('(hover: none)');
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  const nextMode = isLogin ? 'register' : 'login';
  const showSocialLogin = !form.isForgot && step === 'email';
  const showTerms = mode === 'register' && step === 'email';
  const shouldAnimateLinks = open && isTouch && !prefersReducedMotion;

  const reportMode = useEffectEvent(() => {
    if (open && step !== 'reset') onModeChange?.(mode);
  });

  useEffect(() => {
    reportMode();
  }, [mode, step]);

  const syncDialog = useEffectEvent(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      form.resetAll(initialMode, resetToken);
      dialog.autofocus = window.matchMedia('(pointer: coarse)').matches;
      dialog.showModal();
    }
    if (!open) {
      dialog.close();
      form.cancelRequest();
      const animations = dialog.getAnimations();
      Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
        if (dialog.isConnected && !dialog.open) onExited();
      });
    }
  });

  useLayoutEffect(() => {
    syncDialog();
  }, [open]);

  useEffect(() => {
    if (open) lenis?.stop();
    else lenis?.start();
  }, [open, lenis]);

  function handleClose() {
    if (!ref.current?.open) return;
    ref.current.close();
    onClose();
  }

  function handleCancel(event: SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault();
    handleClose();
  }

  function handleGoogleLogin() {
    window.location.assign(googleAuthUrl());
  }

  return (
    <dialog className={styles.dialog}
      ref={ref}
      onCancel={handleCancel}
    >
      <MotionConfig reducedMotion="user">
        <div className={styles.card}>
          <button className={styles.close}
            type="button"
            aria-label={common.close}
            onClick={handleClose}
          >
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
                    phrases={AUTH_PHRASES[nextMode]}
                    auto={shouldAnimateLinks}
                    onClick={() => form.goTo(nextMode)}
                  >
                    {auth[nextMode]}
                  </TextLink>
                </p>
              )}
            </motion.div>
          </AnimatePresence>

          <form className={styles.form}
            onSubmit={form.handleSubmit}
            noValidate
          >
            {step !== 'reset' && (
              <Field error={errors.email} attempt={attempt}>
                <input className={styles.input}
                  type="email"
                  placeholder={auth.email}
                  autoComplete={isLogin ? 'email' : 'username'}
                  required
                  aria-invalid={!!errors.email}
                  value={form.email}
                  onChange={(e) => form.handleEmailChange(e.target.value)}
                />
              </Field>
            )}

            <AnimatePresence initial={false}>
              {form.showCode && (
                <Collapse key="code" field>
                  <Field error={errors.code} attempt={attempt}>
                    <input className={`${styles.input} ${styles.codeInput}`}
                      type="text"
                      inputMode="numeric"
                      placeholder={t('auth.code', { count: CODE_LENGTH })}
                      autoComplete="one-time-code"
                      readOnly={form.isPending}
                      autoFocus
                      maxLength={CODE_LENGTH}
                      aria-label={auth.confirmation}
                      aria-invalid={!!errors.code}
                      value={form.code}
                      onChange={(e) => form.handleCodeChange(e.target.value)}
                    />
                  </Field>
                </Collapse>
              )}

              {form.showUsername && (
                <Collapse key="username" field>
                  <Field
                    error={errors.username}
                    attempt={attempt}
                    errorId="register-name-error"
                  >
                    <input className={styles.input}
                      type="text"
                      placeholder={auth.username}
                      autoComplete="nickname"
                      readOnly={form.isPending}
                      autoFocus
                      autoCapitalize="none"
                      spellCheck={false}
                      aria-describedby={errors.username ? 'register-name-error' : undefined}
                      aria-invalid={!!errors.username}
                      value={form.username}
                      onChange={(e) => form.handleUsernameChange(e.target.value)}
                    />
                  </Field>
                </Collapse>
              )}

              {form.showPassword && (
                <Collapse key="password" field>
                  <Field error={errors.password} attempt={attempt}>
                    <PasswordInput
                      key={`${mode}-${open}`}
                      readOnly={form.isPending}
                      placeholder={step === 'reset' ? auth.newPassword : auth.password}
                      autoComplete={isLogin ? 'current-password' : 'new-password'}
                      required
                      aria-invalid={!!errors.password}
                      value={form.password}
                      onChange={(e) => form.handlePasswordChange(e.target.value)}
                    />
                  </Field>
                </Collapse>
              )}

              {form.showConfirm && (
                <Collapse key="confirm" field>
                  <Field error={errors.confirm} attempt={attempt}>
                    <PasswordInput
                      key={`${mode}-${open}`}
                      readOnly={form.isPending}
                      placeholder={auth.confirm}
                      autoComplete="new-password"
                      required
                      aria-invalid={!!errors.confirm}
                      value={form.confirm}
                      onChange={(e) => form.handleConfirmChange(e.target.value)}
                    />
                  </Field>
                </Collapse>
              )}

              {isLogin && (
                <Collapse key="forgot">
                  <TextLink
                    phrases={AUTH_PHRASES.forgot}
                    auto={shouldAnimateLinks}
                    onClick={() => form.goTo('forgot')}
                  >
                    {auth.forgot}
                  </TextLink>
                </Collapse>
              )}

              {form.notice && (
                <Collapse key="notice">
                  <p className={styles.notice}
                    role="status"
                  >
                    {form.notice}
                    {form.showCode && (
                      <>
                        {' '}
                        <TextLink
                          phrases={AUTH_PHRASES.resend}
                          auto={shouldAnimateLinks}
                          onClick={form.sendCode}
                        >
                          {auth.resend}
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
                  <motion.div className={styles.submitWrap}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{ duration: 0.7, ease: MODAL_EASE }}
                  >
                    <SubmitButton pending={form.isPending}>{submitLabel}</SubmitButton>
                  </motion.div>
                </Collapse>
              )}
            </AnimatePresence>
          </form>

          <AnimatePresence initial={false}>
            {showSocialLogin && (
              <Collapse key="social" inner={styles.social}>
                {/* TODO(auth): Sign in with Apple */}
                <button className={`${styles.socialButton} ${styles.apple}`}
                  type="button"
                  disabled
                >
                  <span className={styles.appleIcon} />
                  {auth.apple}
                </button>
                <button className={`${styles.socialButton} ${styles.google}`}
                  type="button"
                  disabled={form.isPending}
                  onClick={handleGoogleLogin}
                >
                  <img className={styles.googleIcon}
                    src={googleIcon}
                    alt=""
                  />
                  {auth.google}
                </button>
              </Collapse>
            )}
            {showTerms && (
              <Collapse key="terms" inner={styles.terms}>
                <p>
                  <Trans
                    i18nKey="auth.agreement"
                    components={{
                      terms: <a href="/terms#acceptance" {...termsLink} />,
                      privacy: <a href="/terms#privacy" {...termsLink} />,
                    }}
                  />
                </p>
              </Collapse>
            )}
          </AnimatePresence>
        </div>
      </MotionConfig>
    </dialog>
  );
}
