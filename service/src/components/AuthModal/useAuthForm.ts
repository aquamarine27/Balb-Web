import { useEffect, useRef, useState, type FormEvent } from 'react'

import {
  completeRegistration,
  confirmRegistration,
  forgotPassword,
  getErrorCode,
  login,
  resetPassword,
  startRegistration,
} from '../../api/authService/auth'
import { useAuth } from '../../hooks/useAuth'
import {
  AUTH_ERRORS,
  AUTH_UNKNOWN_ERROR,
  CODE_LENGTH,
  EMAIL_PATTERN,
  PASSWORD_MAX,
  PASSWORD_MIN,
} from '../../constants'
import { validateUsername } from '../../utils/validateUsername'
import type { AuthErrors, AuthFieldName, AuthMode, AuthStep, User } from '../../types'

// вся логика формы: состояние, валидация, шаги и запросы к бекенду
export function useAuthForm(onClose: () => void, initialMode: AuthMode) {
  const { user, loading, signIn, signOut } = useAuth()
  const [mode, setMode] = useState<AuthMode>(initialMode)
  const [flowStep, setStep] = useState<AuthStep>('email')
  const step = mode === 'register' || flowStep === 'reset' ? flowStep : 'email'
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [errors, setErrors] = useState<AuthErrors>({})
  const [attempt, setAttempt] = useState(0)
  const [notice, setNotice] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const setupToken = useRef('')
  const resetToken = useRef('')
  const request = useRef<{ controller: AbortController; verifying: boolean; background: boolean } | null>(null)

  useEffect(() => () => request.current?.controller.abort(), [])

  const isLogin = mode === 'login'
  const isForgot = mode === 'forgot'
  const needsTerms = mode === 'register' && !termsAccepted
  const trimmedEmail = email.trim()

  const showCode = step === 'code'
  const showUsername = step === 'details'
  const showPassword = isLogin || step === 'details' || step === 'reset'
  const showConfirm = step === 'details' || step === 'reset'

  const canSubmit = isLogin
    ? password.length > 0
    : step === 'email'
      ? email.length > 0
      : step === 'code'
        ? code.length === CODE_LENGTH
        : confirm.length > 0

  const clearFields = () => {
    setPassword('')
    setConfirm('')
    setErrors({})
    setNotice(null)
  }

  const cancelRequest = () => {
    request.current?.controller.abort()
    request.current = null
    setPending(false)
  }

  const resetFlow = () => {
    cancelRequest()
    clearFields()
    setStep('email')
    setCode('')
    setUsername('')
    setTermsAccepted(false)
    setupToken.current = ''
    resetToken.current = ''
  }

  // при каждом открытии модалки
  const resetAll = (initial: AuthMode, token?: string) => {
    setMode(initial)
    setEmail('')
    resetFlow()
    if (token) {
      resetToken.current = token
      setStep('reset')
    } else if (token === '') {
      setErrors({ email: AUTH_ERRORS.invalid_reset_token[1] })
    }
  }

  const goTo = (next: AuthMode) => {
    setMode(next)
    if (flowStep === 'reset') resetFlow()
    else {
      // Keep code verification
      if (request.current?.verifying) request.current.background = next !== 'register'
      else cancelRequest()
      clearFields()
    }
  }

  const clearError = (field: AuthFieldName) => setErrors((prev) => ({ ...prev, [field]: undefined, form: undefined }))

  const showErrors = (found: AuthErrors) => {
    setErrors(found)
    setAttempt((a) => a + 1)
  }

  const validate = () => {
    const found: AuthErrors = {}
    if (step !== 'reset') {
      if (!trimmedEmail) found.email = 'Enter your email'
      else if (!EMAIL_PATTERN.test(trimmedEmail)) found.email = 'Enter a valid email, like name@mail.com'
    }

    if (isLogin) {
      if (!password) found.password = 'Enter your password'
      return found
    }
    if (step === 'code' && code.length !== CODE_LENGTH) found.code = `Enter the ${CODE_LENGTH}-digit code`
    if (step === 'details') {
      const error = validateUsername(username)
      if (error) found.username = error
    }
    if (step === 'details' || step === 'reset') {
      if (password.length < PASSWORD_MIN) found.password = `Password must be at least ${PASSWORD_MIN} characters`
      else if (password.length > PASSWORD_MAX) found.password = `Password must be at most ${PASSWORD_MAX} characters`
      if (confirm !== password) found.confirm = "Passwords don't match"
    }
    return found
  }

  const run = async (action: (signal: AbortSignal) => Promise<void>) => {
    if (request.current) return
    const active = { controller: new AbortController(), verifying: showCode, background: false }
    request.current = active
    setPending(true)
    try {
      await action(active.controller.signal)
    } catch (err) {
      if (active.controller.signal.aborted || active.background) return
      const errorCode = getErrorCode(err)
      if (errorCode === 'invalid_reset_token') resetFlow()
      if (errorCode === 'invalid_setup_token') {
        resetFlow()
        showErrors({ email: 'Confirmation expired, please verify your email again' })
        return
      }
      const [field, message] = AUTH_ERRORS[errorCode] ?? AUTH_UNKNOWN_ERROR
      showErrors({ [field]: message })
    } finally {
      if (request.current === active) {
        request.current = null
        setPending(false)
      }
    }
  }

  const finish = (user: User) => {
    signIn(user)
    onClose()
  }

  const sendCode = () =>
    run(async (signal) => {
      await startRegistration(trimmedEmail, signal)
      setErrors({})
      setCode('')
      setStep('code')
    })

  const verifyCode = (value: string) =>
    run(async (signal) => {
      setupToken.current = await confirmRegistration(trimmedEmail, value, signal)
      setCode('')
      setStep('details')
      setNotice(null)
    })

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (needsTerms || pending) return
    const found = validate()
    showErrors(found)
    if (Object.keys(found).length > 0) return

    if (isLogin) {
      run(async (signal) => finish(await login(trimmedEmail, password, signal)))
    } else if (mode === 'register') {
      if (step === 'email') sendCode()
      else if (step === 'code') verifyCode(code)
      else run(async (signal) => finish(await completeRegistration(setupToken.current, username.trim(), password, signal)))
    } else if (step === 'email') {
      run(async (signal) => {
        await forgotPassword(trimmedEmail, signal)
        setNotice(`If ${trimmedEmail} has an account, we sent a reset link`)
      })
    } else {
      run(async (signal) => {
        await resetPassword(resetToken.current, password, signal)
        if (user) await signOut()
        if (signal.aborted) return
        goTo('login')
        setNotice('Password updated, log in with your new password')
      })
    }
  }

  const changeEmail = (value: string) => {
    setEmail(value)
    clearError('email')
    // другой email — начинаем шаги заново
    if (flowStep !== 'email' || pending) resetFlow()
    else setNotice(null)
  }

  const changeCode = (raw: string) => {
    const value = raw.replace(/\D/g, '').slice(0, CODE_LENGTH)
    setCode(value)
    clearError('code')
    if (value.length === CODE_LENGTH) verifyCode(value)
  }

  const changeUsername = (value: string) => {
    setUsername(value)
    setErrors((prev) => ({ ...prev, username: validateUsername(value, 'input'), form: undefined }))
  }

  const changePassword = (value: string) => {
    setPassword(value)
    clearError('password')
  }

  const changeConfirm = (value: string) => {
    setConfirm(value)
    clearError('confirm')
  }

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
    notice: showCode ? `We sent a ${CODE_LENGTH}-digit code to ${trimmedEmail}` : notice,
    pending,
    isLogin,
    isForgot,
    showModeSwitch: !isForgot || (!loading && !user),
    showCode,
    showUsername,
    showPassword,
    showConfirm,
    canSubmit: canSubmit && !needsTerms,
    termsAccepted,
    setTermsAccepted,
    needsTerms,
    resetAll,
    goTo,
    sendCode,
    handleSubmit,
    changeEmail,
    changeCode,
    changeUsername,
    changePassword,
    changeConfirm,
  }
}
