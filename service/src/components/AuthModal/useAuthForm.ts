import { useEffect, useRef, useState, type FormEvent } from 'react';

import { useMessages } from '../../i18n';
import {
  completeRegistration,
  confirmRegistration,
  forgotPassword,
  getErrorCode,
  login,
  resetPassword,
  startRegistration,
} from '../../api/authService/auth';
import { useAuth } from '../../hooks/useAuth';
import { CODE_LENGTH, EMAIL_PATTERN, PASSWORD_MAX, PASSWORD_MIN, AUTH_FIELDS } from '../../constants';
import { validateUsername } from '../../utils/validateUsername';
import type { AuthErrors, AuthFieldName, AuthMode, AuthStep, User } from '../../types';

interface AuthRequest {
  controller: AbortController;
  isVerifying: boolean;
  isBackground: boolean;
}

export function useAuthForm(onClose: () => void, initialMode: AuthMode, initialToken?: string) {
  const { auth, AUTH_ERRORS, t } = useMessages();
  const { user, loading, signIn, signOut } = useAuth();

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [flowStep, setStep] = useState<AuthStep>(initialToken ? 'reset' : 'email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<AuthErrors>({});
  const [attempt, setAttempt] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  const setupTokenRef = useRef('');
  const resetTokenRef = useRef('');
  const requestRef = useRef<AuthRequest | null>(null);

  const step = mode === 'register' || flowStep === 'reset' ? flowStep : 'email';
  const isLogin = mode === 'login';
  const isForgot = mode === 'forgot';
  const trimmedEmail = email.trim();

  const showCode = step === 'code';
  const showUsername = step === 'details';
  const showConfirm = showUsername || step === 'reset';
  const showPassword = isLogin || showConfirm;

  const canSubmit = isLogin
    ? password.length > 0
    : step === 'email'
      ? email.length > 0
      : step === 'code'
        ? code.length === CODE_LENGTH
        : confirm.length > 0;

  useEffect(() => () => requestRef.current?.controller.abort(), []);

  const clearFields = () => {
    setPassword('');
    setConfirm('');
    setErrors({});
    setNotice(null);
  };

  const cancelRequest = () => {
    requestRef.current?.controller.abort();
    requestRef.current = null;
    setIsPending(false);
  };

  const resetFlow = () => {
    cancelRequest();
    clearFields();
    setStep('email');
    setCode('');
    setUsername('');
    setupTokenRef.current = '';
    resetTokenRef.current = '';
  };

  // Dialog reset
  const resetAll = (initial: AuthMode, token?: string) => {
    setMode(initial);
    setEmail('');
    resetFlow();
    if (token) {
      resetTokenRef.current = token;
      setStep('reset');
    } else if (token === '') {
      setErrors({ email: AUTH_ERRORS.invalid_reset_token });
    }
  };

  const goTo = (next: AuthMode) => {
    setMode(next);
    if (flowStep === 'reset') resetFlow();
    else {
      // Keep code verification
      if (requestRef.current?.isVerifying) requestRef.current.isBackground = next !== 'register';
      else cancelRequest();
      clearFields();
    }
  };

  const clearError = (field: AuthFieldName) => setErrors((prev) => ({ ...prev, [field]: undefined, form: undefined }));

  const showErrors = (found: AuthErrors) => {
    setErrors(found);
    setAttempt((a) => a + 1);
  };

  const validate = () => {
    const found: AuthErrors = {};
    if (step !== 'reset') {
      if (!trimmedEmail) found.email = auth.enterEmail;
      else if (!EMAIL_PATTERN.test(trimmedEmail)) found.email = auth.validEmail;
    }

    if (isLogin) {
      if (!password) found.password = auth.enterPassword;
      return found;
    }
    if (step === 'code' && code.length !== CODE_LENGTH) found.code = t('auth.enterCode', { count: CODE_LENGTH });
    if (step === 'details') {
      const error = validateUsername(username);
      if (error) found.username = error;
    }
    if (step === 'details' || step === 'reset') {
      if (password.length < PASSWORD_MIN) found.password = t('auth.short', { min: PASSWORD_MIN });
      else if (password.length > PASSWORD_MAX) found.password = t('auth.long', { max: PASSWORD_MAX });
      if (confirm !== password) found.confirm = auth.match;
    }
    return found;
  };

  const runRequest = async (action: (signal: AbortSignal) => Promise<void>) => {
    if (requestRef.current) return;
    const active: AuthRequest = {
      controller: new AbortController(),
      isVerifying: showCode,
      isBackground: false,
    };
    requestRef.current = active;
    setIsPending(true);
    try {
      await action(active.controller.signal);
    } catch (err) {
      if (active.controller.signal.aborted || active.isBackground) return;
      const errorCode = getErrorCode(err);
      if (errorCode === 'invalid_reset_token') resetFlow();
      if (errorCode === 'invalid_setup_token') {
        resetFlow();
        showErrors({ email: auth.expired });
        return;
      }
      const key = errorCode as keyof typeof AUTH_FIELDS;
      const field = AUTH_FIELDS[key] ?? 'form';
      const message = AUTH_ERRORS[key] ?? auth.unknown;
      showErrors({ [field]: message });
    } finally {
      if (requestRef.current === active) {
        requestRef.current = null;
        setIsPending(false);
      }
    }
  };

  const finishAuth = (account: User) => {
    signIn(account);
    onClose();
  };

  const sendCode = () =>
    runRequest(async (signal) => {
      await startRegistration(trimmedEmail, signal);
      setErrors({});
      setCode('');
      setStep('code');
    });

  const verifyCode = (value: string) =>
    runRequest(async (signal) => {
      setupTokenRef.current = await confirmRegistration(trimmedEmail, value, signal);
      setCode('');
      setStep('details');
      setNotice(null);
    });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isPending) return;
    const found = validate();
    showErrors(found);
    if (Object.keys(found).length > 0) return;

    if (isLogin) {
      runRequest(async (signal) => finishAuth(await login(trimmedEmail, password, signal)));
    } else if (mode === 'register') {
      if (step === 'email') sendCode();
      else if (step === 'code') verifyCode(code);
      else runRequest(async (signal) => finishAuth(await completeRegistration(setupTokenRef.current, username.trim(), password, signal)));
    } else if (step === 'email') {
      runRequest(async (signal) => {
        await forgotPassword(trimmedEmail, signal);
        setNotice(t('auth.link', { email: trimmedEmail }));
      });
    } else {
      runRequest(async (signal) => {
        await resetPassword(resetTokenRef.current, password, signal);
        if (user) await signOut();
        if (signal.aborted) return;
        goTo('login');
        setNotice(auth.changed);
      });
    }
  };

  const handleEmailChange = (value: string) => {
    setEmail(value);
    clearError('email');
    // Restart registration
    if (flowStep !== 'email' || isPending) resetFlow();
    else setNotice(null);
  };

  const handleCodeChange = (raw: string) => {
    const value = raw.replace(/\D/g, '').slice(0, CODE_LENGTH);
    setCode(value);
    clearError('code');
    if (value.length === CODE_LENGTH) verifyCode(value);
  };

  const handleUsernameChange = (value: string) => {
    setUsername(value);
    setErrors((prev) => ({ ...prev, username: validateUsername(value, 'input'), form: undefined }));
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    clearError('password');
  };

  const handleConfirmChange = (value: string) => {
    setConfirm(value);
    clearError('confirm');
  };

  return {
    mode,
    step,
    email,
    code,
    username,
    password,
    confirm,
    errors,
    attempt,
    notice: showCode ? t('auth.sent', { count: CODE_LENGTH, email: trimmedEmail }) : notice,
    isPending,
    isLogin,
    isForgot,
    showModeSwitch: !isForgot || (!loading && !user),
    showCode,
    showUsername,
    showPassword,
    showConfirm,
    canSubmit,
    cancelRequest,
    resetAll,
    goTo,
    sendCode,
    handleSubmit,
    handleEmailChange,
    handleCodeChange,
    handleUsernameChange,
    handlePasswordChange,
    handleConfirmChange,
  };
}
