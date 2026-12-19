import { Trans } from 'react-i18next';
import { useMessages } from '../../i18n';
import { useEffect, useEffectEvent, useLayoutEffect, useRef } from 'react';
import { useLenis } from 'lenis/react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';

import googleIcon from '../../assets/google.png';
import { googleAuthUrl } from '../../api/authService/auth';
import { CODE_LENGTH, MODAL_EASE } from '../../constants';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { Terms } from '../../pages/lazy';
import type { AuthMode, AuthStep } from '../../types';
import { onIntent } from '../../utils/lazyWithPreload';
import Collapse from './parts/Collapse';
import { ErrorText, Field } from './parts/Field';
import PasswordInput from './parts/PasswordInput';
import SubmitButton from './parts/SubmitButton';
import TextLink from './parts/TextLink';
import { useAuthForm } from './useAuthForm';
import styles from './AuthModal.module.css';

const termsLink = { target: '_blank', rel: 'noopener noreferrer', ...onIntent(Terms.preload) };

// текст главной кнопки для текущего экрана
function useSubmitLabel(mode: AuthMode, step: AuthStep) {
  const { AUTH_TITLES, auth } = useMessages();
  if (mode === 'login') return AUTH_TITLES.login;
  if (step === 'code') return auth.verify;
  if (step === 'details') return AUTH_TITLES.register;
  if (step === 'reset') return auth.reset;
  return auth.continue;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onExited: () => void;
  initialMode?: AuthMode;
  resetToken?: string;
  onModeChange?: (mode: AuthMode) => void;
}

export default function AuthModal({ open, onClose, onExited, initialMode = 'login', resetToken, onModeChange }: Props) {
  const { auth, AUTH_PHRASES, AUTH_SUBTITLES, AUTH_TITLES, common, t } = useMessages();
  const ref = useRef<HTMLDialogElement>(null);
  const lenis = useLenis();
  const form = useAuthForm(onClose, initialMode, resetToken);
  const { mode, step, errors, attempt, isLogin } = form;
  const submitLabel = useSubmitLabel(mode, step);
  const isTouch = useMediaQuery('(hover: none)');
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const autoLinks = open && isTouch && !reducedMotion;

  const reportMode = useEffectEvent(() => {
    if (open && step !== 'reset') onModeChange?.(mode);
  });
  useEffect(() => {
    reportMode();
  }, [mode, step]);

  function closeAuth() {
    if (!ref.current?.open) return;
    ref.current.close();
    onClose();
  }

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

  return (
    <dialog className={styles.dialog}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        closeAuth();
      }}
    >
      <MotionConfig reducedMotion="user">
        <div className={styles.card}>
          <button className={styles.close}
            type="button"
            aria-label={common.close}
            onClick={closeAuth}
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
                    phrases={isLogin ? AUTH_PHRASES.register : AUTH_PHRASES.login}
                    auto={autoLinks}
                    onClick={() => form.goTo(isLogin ? 'register' : 'login')}
                  >
                    {isLogin ? auth.register : auth.login}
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
                  placeholder={auth.email}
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
                <Collapse
                  key="code"
                  field
                >
                  <Field error={errors.code} attempt={attempt}>
                    <input
                      className={`${styles.input} ${styles.codeInput}`}
                      type="text"
                      inputMode="numeric"
                      placeholder={t('auth.code', { count: CODE_LENGTH })}
                      autoComplete="one-time-code"
                      readOnly={form.pending}
                      autoFocus
                      maxLength={CODE_LENGTH}
                      aria-label={auth.confirmation}
                      aria-invalid={!!errors.code}
                      value={form.code}
                      onChange={(e) => form.changeCode(e.target.value)}
                    />
                  </Field>
                </Collapse>
              )}

              {form.showUsername && (
                <Collapse
                  key="username"
                  field
                >
                  <Field error={errors.username} attempt={attempt} errorId="register-name-error">
                    <input
                      className={styles.input}
                      type="text"
                      placeholder={auth.username}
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
                <Collapse
                  key="password"
                  field
                >
                  <Field error={errors.password} attempt={attempt}>
                    <PasswordInput
                      key={`${mode}-${open}`}
                      readOnly={form.pending}
                      placeholder={step === 'reset' ? auth.newPassword : auth.password}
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
                <Collapse
                  key="confirm"
                  field
                >
                  <Field error={errors.confirm} attempt={attempt}>
                    <PasswordInput
                      key={`${mode}-${open}`}
                      readOnly={form.pending}
                      placeholder={auth.confirm}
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
                  <TextLink phrases={AUTH_PHRASES.forgot} auto={autoLinks} onClick={() => form.goTo('forgot')}>
                    {auth.forgot}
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
                  <motion.div
                    className={styles.submitWrap}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{ duration: 0.7, ease: MODAL_EASE }}
                  >
                    <SubmitButton pending={form.pending}>{submitLabel}</SubmitButton>
                  </motion.div>
                </Collapse>
              )}
            </AnimatePresence>
          </form>

          <AnimatePresence initial={false}>
            {!form.isForgot && step === 'email' && (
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
                  disabled={form.pending}
                  onClick={() => window.location.assign(googleAuthUrl())}
                >
                  <img className={styles.googleIcon} src={googleIcon} alt="" />
                  {auth.google}
                </button>
              </Collapse>
            )}
            {mode === 'register' && step === 'email' && (
              <Collapse key="terms" inner={styles.terms}>
                <p>
                  <Trans i18nKey="auth.agreement" components={{
                    terms: <a href="/terms#acceptance" {...termsLink} />,
                    privacy: <a href="/terms#privacy" {...termsLink} />,
                  }} />
                </p>
              </Collapse>
            )}
          </AnimatePresence>
        </div>
      </MotionConfig>
    </dialog>
  );
}
