import { isAxiosError } from 'axios';

import { getLocale } from '../../i18n';
import type {
  ApiCategory,
  ApiReviewAccess,
  ApiTest,
  ApiTestPreview,
  ApiTestResult,
  ApiTestReview,
  ApiTestSummary,
  Test,
} from '../../types';

import api from '../axiosInstance';
import { publicApi } from '../availability';
import { TESTS } from '../endpoints';

interface Submission {
  order_seed?: string;
  test_version: number;
  answers: { question_id: number; value: number }[];
}

interface SavedReview {
  attempt_id: number;
  result: ApiTestReview;
}

// Supported test schema
const MAX_SCHEMA_VERSION = 2;

// Default page size
const DEFAULT_PAGE_SIZE = 20;

export function safeImageUrl(url?: string) {
  if (!url) return null;
  try {
    const { protocol } = new URL(url, window.location.origin);
    return protocol === 'https:' || protocol === 'http:' ? url : null;
  } catch {
    return null;
  }
}

function toTest(raw: ApiTestSummary): Test {
  return {
    id: raw.id,
    title: raw.title,
    imageUrl: safeImageUrl(raw.image_url),
    duration: raw.estimated_minutes ?? null,
  };
}

// Test catalog
export async function searchTests(
  query = '',
  limit = DEFAULT_PAGE_SIZE,
  signal?: AbortSignal,
  categoryId?: number,
  locale = getLocale(),
) {
  const { data } = await api.get<{ tests: ApiTestSummary[]; total: number }>(TESTS.list, {
    params: {
      max_schema_version: MAX_SCHEMA_VERSION,
      q: query || undefined,
      limit,
      categories: categoryId,
      locale,
    },
    signal,
  });
  return { tests: data.tests.map(toTest), total: data.total };
}

export async function getCategories(signal?: AbortSignal, locale = getLocale()) {
  const categories: ApiCategory[] = [];
  let total = 0;
  do {
    const { data } = await api.get<{ categories: ApiCategory[]; total: number }>(TESTS.categories, {
      params: { offset: categories.length, locale },
      signal,
    });
    if (data.categories.length === 0) break;
    categories.push(...data.categories);
    total = data.total;
  } while (categories.length < total);
  return categories;
}

export async function getTest(id: number, signal?: AbortSignal, seed?: string) {
  const { data } = await api.get<ApiTest>(TESTS.one(id), {
    signal,
    params: { locale: getLocale(), max_schema_version: MAX_SCHEMA_VERSION, order_seed: seed },
  });
  return { ...data, image_url: safeImageUrl(data.image_url) ?? undefined };
}

// Guest preview
export async function previewResult(id: number, body: Submission, signal?: AbortSignal) {
  const { data } = await publicApi.post<ApiTestPreview>(TESTS.preview(id), body, {
    signal,
    params: { locale: getLocale() },
  });
  return data;
}

export async function submitResult(id: number, body: Submission) {
  const { data } = await api.post<ApiTestResult>(TESTS.results(id), body, { params: { locale: getLocale() } });
  return data;
}

export async function getTestReview(attemptId: number) {
  const { data } = await api.post<ApiTestReview>(TESTS.review(attemptId), null, { params: { locale: getLocale() } });
  return data;
}

export async function getLatestResult(id: number, signal: AbortSignal) {
  try {
    const { data } = await api.get<ApiTestResult>(TESTS.results(id), { signal, params: { locale: getLocale() } });
    return data;
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404) return null;
    throw error;
  }
}

export async function getReviewAccess(signal: AbortSignal) {
  const { data } = await api.get<ApiReviewAccess>(TESTS.profile, { signal, params: { locale: getLocale() } });
  return data;
}

export async function getSavedReview(attemptId: number, signal: AbortSignal) {
  const { data } = await api.get<{ reviews: SavedReview[] }>(TESTS.reviews, {
    signal,
    params: { locale: getLocale() },
  });
  return data.reviews?.find((item) => item.attempt_id === attemptId)?.result;
}

// Result history (Profile)
export async function getMyResults(limit = DEFAULT_PAGE_SIZE) {
  const { data } = await api.get<{ results: ApiTestResult[]; total: number }>(TESTS.myResults, {
    params: { limit, locale: getLocale() },
  });
  return data;
}
