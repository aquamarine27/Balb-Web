import { useCallback, useEffect, useMemo, useState } from 'react'
import { isAxiosError } from 'axios'

import { getTest, submitResult } from '../api/testService/tests'
import { useAuth } from './useAuth'
import type { ApiTest, ApiTestResult } from '../types'

export type TestLoad = 'loading' | 'ready' | 'error' | 'missing'
export type TestFinish = 'idle' | 'login' | 'sending' | 'error' | 'done'

// прохождение теста: загрузка, шаги, ответы и отправка результата
export function useTestRun(id: number) {
  const { user } = useAuth()
  const [test, setTest] = useState<ApiTest | null>(null)
  const [load, setLoad] = useState<TestLoad>('loading')
  const [attempt, setAttempt] = useState(0)
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [practice, setPractice] = useState(0)
  const [finish, setFinish] = useState<TestFinish>('idle')
  const [result, setResult] = useState<ApiTestResult | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    getTest(id, controller.signal)
      .then((data) => {
        setTest(data)
        setLoad('ready')
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        setLoad(isAxiosError(err) && err.response?.status === 404 ? 'missing' : 'error')
      })
    return () => controller.abort()
  }, [id, attempt])

  const questions = useMemo(() => [...(test?.questions ?? [])].sort((a, b) => a.position - b.position), [test])
  const total = questions.length
  const question = step > 0 ? questions[step - 1] : null
  const value = question ? (answers[question.id] ?? 0) : practice

  const setValue = (next: number) => {
    if (question) setAnswers((prev) => ({ ...prev, [question.id]: next }))
    else setPractice(next)
  }

  const submit = useCallback(() => {
    if (!user) return setFinish('login')
    setFinish('sending')
    submitResult(id, questions.map((q) => ({ question_id: q.id, value: answers[q.id] ?? 0 })))
      .then((data) => {
        setResult(data)
        setFinish('done')
      })
      .catch(() => setFinish('error'))
  }, [user, id, questions, answers])

  useEffect(() => {
    if (finish !== 'login' || !user) return
    const id = setTimeout(submit)
    return () => clearTimeout(id)
  }, [finish, user, submit])

  const next = () => (step < total ? setStep(step + 1) : submit())
  const prev = () => setStep((s) => Math.max(0, s - 1))

  const restart = () => {
    setAnswers({})
    setStep(0)
    setResult(null)
    setFinish('idle')
  }

  return {
    test,
    load,
    reload: () => {
      setLoad('loading')
      setAttempt((a) => a + 1)
    },
    step,
    total,
    question,
    value,
    setValue,
    next,
    prev,
    finish,
    result,
    submit,
    restart,
  }
}
