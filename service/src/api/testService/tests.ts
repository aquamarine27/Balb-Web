import axios from 'axios'
import api from '../axiosInstance'
import { BASE_URL, TESTS } from '../endpoints'
import type { ApiCategory, ApiReviewAccess, ApiTest, ApiTestPreview, ApiTestResult, ApiTestReview, ApiTestSummary, Quiz } from '../../types'

const locale = 'en'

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
    imageUrl: safeImageUrl(raw.image_url),
    duration: raw.estimated_minutes ?? null,
  }
}

// пустой query — все тесты
export async function searchTests(query = '', limit = 20, signal?: AbortSignal, categoryId?: number) {
  const { data } = await api.get<{ tests: ApiTestSummary[]; total: number }>(TESTS.list, {
    params: { q: query || undefined, limit, categories: categoryId, locale },
    signal,
  })
  return { quizzes: data.tests.map(toQuiz), total: data.total }
}

export async function getCategories(signal?: AbortSignal) {
  const categories: ApiCategory[] = []
  let total = 0
  do {
    const { data } = await api.get<{ categories: ApiCategory[]; total: number }>(TESTS.categories, {
      params: { offset: categories.length, locale },
      signal,
    })
    if (data.categories.length === 0) break
    categories.push(...data.categories)
    total = data.total
  } while (categories.length < total)
  return categories
}

export async function getTest(id: number, signal?: AbortSignal) {
  const { data } = await api.get<ApiTest>(TESTS.one(id), { signal, params: { locale } })
  return { ...data, image_url: safeImageUrl(data.image_url) ?? undefined }
}

interface Submission {
  test_version: number
  answers: { question_id: number; value: number }[]
}

export async function previewResult(id: number, body: Submission) {
  const { data } = await axios.post<ApiTestPreview>(TESTS.preview(id), body, { baseURL: BASE_URL, params: { locale } })
  return data
}

export async function submitResult(id: number, body: Submission) {
  const { data } = await api.post<ApiTestResult>(TESTS.results(id), body, { params: { locale } })
  return data
}

export async function getTestReview(attemptId: number) {
  const { data } = await api.post<ApiTestReview>(TESTS.review(attemptId), null, { params: { locale } })
  return data
}

export async function getLatestResult(id: number, signal: AbortSignal) {
  try {
    const { data } = await api.get<ApiTestResult>(TESTS.results(id), { signal, params: { locale } })
    return data
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) return null
    throw error
  }
}

export async function getReviewAccess(signal: AbortSignal) {
  const { data } = await api.get<ApiReviewAccess>(TESTS.profile, { signal })
  return data
}

export async function getSavedReview(attemptId: number, signal: AbortSignal) {
  const { data } = await api.get<{ reviews: { attempt_id: number; result: ApiTestReview }[] }>(TESTS.reviews, { signal })
  return data.reviews?.find((item) => item.attempt_id === attemptId)?.result
}

// placeholder: для последних результатов в профиле (ещё не сделано)
export async function getMyResults(limit = 20) {
  const { data } = await api.get<{ results: ApiTestResult[]; total: number }>(TESTS.myResults, { params: { limit, locale } })
  return data
}
