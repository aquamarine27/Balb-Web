import { useMessages } from '../i18n';
import { useCallback, useEffect, useState } from 'react';

import { isOffline } from '../api/availability';
import { searchTests } from '../api/testService/tests';
import type { Test } from '../types';

export type LoadStatus = 'loading' | 'ready' | 'error';

interface Options {
  enabled?: boolean;
  delay?: number;
  categoryId?: number;
}

// загрузка тестов с состояниями и повтором при ошибке
export function useTests(query: string, limit: number, { enabled = true, delay = 0, categoryId }: Options = {}) {
  const { language } = useMessages();
  const [tests, setTests] = useState<Test[]>([]);
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);
  const [offline, setOffline] = useState(false);
  const [requestedCategory, setRequestedCategory] = useState(categoryId);
  const [lastSearch, setLastSearch] = useState<{ query: string; language: string }>();

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    const id = setTimeout(() => {
      setStatus('loading');
      searchTests(query.trim(), limit, controller.signal, categoryId)
        .then((res) => {
          if (controller.signal.aborted) return;
          setRequestedCategory(categoryId);
          setLastSearch({ query: query.trim(), language });
          setTests(res.tests);
          setStatus('ready');
          setFailed(false);
        })
        .catch((error) => {
          if (controller.signal.aborted) return;
          setTests([]);
          setRequestedCategory(categoryId);
          setStatus('error');
          setFailed(true);
          setOffline(isOffline(error));
        });
    }, delay);
    return () => {
      clearTimeout(id);
      controller.abort();
    };
  }, [query, limit, enabled, delay, attempt, categoryId, language]);

  const retry = useCallback(() => setAttempt((a) => a + 1), []);

  function resetIfStale(nextQuery: string) {
    if (!failed && (!lastSearch || (lastSearch.query === nextQuery.trim() && lastSearch.language === language))) return;
    setLastSearch(undefined);
    setTests([]);
    setStatus('loading');
    setFailed(false);
  }


  //попытка повторного запроса
  useEffect(() => {
    if (!enabled || status !== 'error') return;
    const onVisible = () => document.visibilityState === 'visible' && retry();
    window.addEventListener('online', retry);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('online', retry);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [enabled, status, retry]);

  if (requestedCategory !== categoryId) return { tests: [], status: 'loading' as const, failed: false, retry, resetIfStale };
  return { tests, status, failed, retry, resetIfStale, offline: status === 'error' && offline };
}
