import { useCallback, useEffect, useState } from 'react';

import { isOffline } from '../api/availability';
import { searchTests } from '../api/testService/tests';
import { useMessages } from '../i18n';
import type { Test } from '../types';

export type LoadStatus = 'loading' | 'ready' | 'error';

interface Options {
  enabled?: boolean;
  delay?: number;
  categoryId?: number;
}

// Test search (Home, SearchModal)
export function useTests(query: string, limit: number, { enabled = true, delay = 0, categoryId }: Options = {}) {
  const { language } = useMessages();
  const [tests, setTests] = useState<Test[]>([]);
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [attempt, setAttempt] = useState(0);
  const [hasFailed, setHasFailed] = useState(false);
  const [isOfflineError, setIsOfflineError] = useState(false);
  const [requestedCategory, setRequestedCategory] = useState(categoryId);
  const [lastSearch, setLastSearch] = useState<{ query: string; language: string }>();

  useEffect(() => {
    if (!enabled) return;

    const controller = new AbortController();
    const trimmedQuery = query.trim();
    const timer = setTimeout(() => {
      setStatus('loading');
      searchTests(trimmedQuery, limit, controller.signal, categoryId)
        .then((response) => {
          if (controller.signal.aborted) return;
          setRequestedCategory(categoryId);
          setLastSearch({ query: trimmedQuery, language });
          setTests(response.tests);
          setStatus('ready');
          setHasFailed(false);
        })
        .catch((error) => {
          if (controller.signal.aborted) return;
          setTests([]);
          setRequestedCategory(categoryId);
          setStatus('error');
          setHasFailed(true);
          setIsOfflineError(isOffline(error));
        });
    }, delay);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, limit, enabled, delay, attempt, categoryId, language]);

  const retry = useCallback(() => setAttempt((count) => count + 1), []);

  // Automatic retry (useTests)
  useEffect(() => {
    if (!enabled || status !== 'error') return;

    const handleVisibilityChange = () => document.visibilityState === 'visible' && retry();
    window.addEventListener('online', retry);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('online', retry);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [enabled, status, retry]);

  function resetIfStale(nextQuery: string) {
    const isCurrent = lastSearch && lastSearch.query === nextQuery.trim() && lastSearch.language === language;
    if (!hasFailed && (!lastSearch || isCurrent)) return;

    setLastSearch(undefined);
    setTests([]);
    setStatus('loading');
    setHasFailed(false);
  }

  if (requestedCategory !== categoryId) {
    return { tests: [], status: 'loading' as const, failed: false, retry, resetIfStale };
  }

  return { tests, status, failed: hasFailed, retry, resetIfStale, offline: status === 'error' && isOfflineError };
}
