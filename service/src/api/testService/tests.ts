import api from '../axiosInstance'
import { TESTS } from '../endpoints'
import type { ApiTest, ApiTestResult, ApiTestSummary, Quiz } from '../../types'

function safeImageUrl(url?: string) {
  if (!url) return null
  try {
    const { protocol } = new URL(url, window.location.origin)
    return protocol === 'https:' || protocol === 'http:' ? url : null
  } catch {
    return null
  }
}

function toQuiz(raw: ApiTestSummary): Quiz {
  return {
    id: raw.id,
    title: raw.title,
    description: raw.description ?? null,
    imageUrl: safeImageUrl(raw.image_url),
    // placeholder: бекенд пока не отдаёт категорию и время прохождения
    category: null,
    duration: null,
  }
}

// пустой query — все тесты
export async function searchTests(query = '', limit = 20, signal?: AbortSignal) {
  const { data } = await api.get<{ tests: ApiTestSummary[]; total: number }>(TESTS.list, {
    params: { q: query || undefined, limit },
    signal,
  })
  return { quizzes: data.tests.map(toQuiz), total: data.total }
}

// placeholder: для страницы прохождения теста /tests/:id (ещё не сделана)
export async function getTest(id: number) {
  const { data } = await api.get<ApiTest>(TESTS.one(id))
  return data
}

// value каждого ответа: положение слайдера от -1 до 1. Нужен вход
export async function submitResult(id: number, answers: { question_id: number; value: number }[]) {
  const { data } = await api.post<ApiTestResult>(TESTS.results(id), { answers })
  return data
}

export async function getLatestResult(id: number) {
  const { data } = await api.get<ApiTestResult>(TESTS.results(id))
  return data
}

// placeholder: для последних результатов в профиле (ещё не сделано)
export async function getMyResults(limit = 20) {
  const { data } = await api.get<{ results: ApiTestResult[]; total: number }>(TESTS.myResults, { params: { limit } })
  return data
}
