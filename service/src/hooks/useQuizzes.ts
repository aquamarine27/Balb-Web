import { useCallback, useEffect, useState } from 'react'

import { searchTests } from '../api/testService/tests'
import type { Quiz } from '../types'

export type LoadStatus = 'loading' | 'ready' | 'error'

interface Options {
  enabled?: boolean
  delay?: number
  categoryId?: number
}

// загрузка тестов с состояниями и повтором при ошибке
export function useQuizzes(query: string, limit: number, { enabled = true, delay = 0, categoryId }: Options = {}) {
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [status, setStatus] = useState<LoadStatus>('loading')
  const [attempt, setAttempt] = useState(0)
  const [failed, setFailed] = useState(false)
  const [requestedCategory, setRequestedCategory] = useState(categoryId)

  useEffect(() => {
    if (!enabled) return
    const controller = new AbortController()
    const id = setTimeout(() => {
      setStatus('loading')
      searchTests(query.trim(), limit, controller.signal, categoryId)
        .then((res) => {
          if (controller.signal.aborted) return
          setRequestedCategory(categoryId)
          setQuizzes(res.quizzes)
          setStatus('ready')
          setFailed(false)
        })
        .catch(() => {
          if (controller.signal.aborted) return
          if (categoryId !== undefined) setQuizzes([])
          setRequestedCategory(categoryId)
          setStatus('error')
          setFailed(true)
        })
    }, delay)
    return () => {
      clearTimeout(id)
      controller.abort()
    }
  }, [query, limit, enabled, delay, attempt, categoryId])

  const retry = useCallback(() => setAttempt((a) => a + 1), [])


  //попытка повторного запроса
  useEffect(() => {
    if (!enabled || status !== 'error') return
    const onVisible = () => document.visibilityState === 'visible' && retry()
    window.addEventListener('online', retry)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.removeEventListener('online', retry)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [enabled, status, retry])

  if (requestedCategory !== categoryId) return { quizzes: [], status: 'loading' as const, failed: false, retry }
  return { quizzes, status, failed, retry }
}
