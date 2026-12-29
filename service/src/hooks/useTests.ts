import { useQuery } from '@tanstack/react-query';

import { isOffline } from '../api/availability';
import { getCategories, searchTests } from '../api/testService/tests';
import { CATALOG_STALE_TIME, CATEGORIES_STALE_TIME, SEARCH_STALE_TIME } from '../constants';
import { useMessages } from '../i18n';

interface Options {
  enabled?: boolean;
  categoryId?: number;
}

export function useCategories() {
  const { language } = useMessages();
  const { data, isLoadingError, refetch } = useQuery({
    queryKey: ['catalog', 'categories', language],
    queryFn: ({ signal }) => getCategories(signal, language),
    staleTime: CATEGORIES_STALE_TIME,
    gcTime: CATEGORIES_STALE_TIME,
  });

  return { categories: data ?? null, hasCategoryError: isLoadingError, retryCategories: () => void refetch() };
}

// Test search (Home, SearchModal)
export function useTests(query: string, limit: number, { enabled = true, categoryId }: Options = {}) {
  const { language } = useMessages();
  const { data, error, isLoadingError, refetch } = useQuery({
    queryKey: ['catalog', 'tests', language, query, limit, categoryId],
    queryFn: ({ signal }) => searchTests(query, limit, signal, categoryId, language),
    enabled,
    subscribed: enabled,
    staleTime: query ? SEARCH_STALE_TIME : CATALOG_STALE_TIME,
  });

  return {
    tests: data?.tests ?? [],
    status: data ? 'ready' : isLoadingError ? 'error' : 'loading',
    offline: isLoadingError && isOffline(error),
    retry: () => void refetch(),
  };
}
