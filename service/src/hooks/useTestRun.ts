import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router';
import { isAxiosError } from 'axios';

import { isOffline } from '../api/availability';
import { getLatestResult, getTest, previewResult, submitResult } from '../api/testService/tests';
import { STORAGE_KEYS } from '../constants';
import { useMessages } from '../i18n';
import type { ApiTest, ApiTestPreview, ApiTestResult } from '../types';

import { answerValue, submission, testSteps } from './testSteps';
import { useAuth } from './useAuth';

export type TestLoad = 'loading' | 'ready' | 'error' | 'offline' | 'missing';
export type TestFinish = 'idle' | 'sending' | 'error' | 'offline' | 'missing' | 'updated' | 'done';

export interface TestRunResult extends ApiTestPreview {
  completed_at: string;
  saved?: { owner: string; attemptId: number };
}

interface RunSnapshot {
  key: string;
  id: number;
  owner?: string;
  version: number;
  language: string;
  seed?: string;
  step: number;
  answers: Record<number, number>;
  result?: TestRunResult;
}

function savedResult(data: ApiTestResult, owner: string): TestRunResult {
  return { ...data, saved: { owner, attemptId: data.attempt_id } };
}

function restoreRun(id: number, key: string, owner?: string) {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEYS.testResult);
    if (!raw) return null;
    const entry: RunSnapshot = JSON.parse(raw);
    if (entry.key !== key || entry.id !== id || entry.owner !== owner || !entry.answers) return null;
    if (!Number.isSafeInteger(entry.step) || entry.step < 0 || !Number.isSafeInteger(entry.version)) return null;
    if (entry.seed !== undefined && !/^[a-f0-9]{16}$/i.test(entry.seed)) return null;
    const { result } = entry;
    if (result && (
      result.saved ||
      result.test_id !== id ||
      result.test_version !== entry.version ||
      !Array.isArray(result.scores) ||
      !Number.isFinite(Date.parse(result.completed_at))
    )) return null;

    return entry;
  } catch {
    return null;
  }
}

function clearRun() {
  try {
    sessionStorage.removeItem(STORAGE_KEYS.testResult);
  } catch {
    // Storage unavailable
  }
}

// Test lifecycle (TestPage)
export function useTestRun(id: number) {
  const { language } = useMessages();
  const [loadedLanguage, setLoadedLanguage] = useState<string>();
  const { user } = useAuth();
  const { key } = useLocation();
  const [restored, setRestored] = useState(() => restoreRun(id, key, user?.id));
  const [ownerId, setOwnerId] = useState(user?.id);
  const [test, setTest] = useState<ApiTest | null>(null);
  const [load, setLoad] = useState<TestLoad>('loading');
  const [isRetaking, setIsRetaking] = useState(false);
  const [step, setStep] = useState(restored?.step ?? 0);
  const [answers, setAnswers] = useState<Record<number, number>>(restored?.answers ?? {});
  const [practice, setPractice] = useState<number>();
  const [finish, setFinish] = useState<TestFinish>(() => {
    if (!restored?.result) return 'idle';
    // Retry manually (preview)
    return restored.owner ? 'error' : 'done';
  });
  const [result, setResult] = useState<TestRunResult | null>(restored?.result ?? null);

  const previewAnswers = result && !result.saved ? answers : null;

  // Preserve guest previews (useTestRun)
  if (ownerId !== user?.id) {
    setOwnerId(user?.id);
    if (ownerId) {
      setTest(null);
      setRestored(null);
      setResult(null);
      setStep(0);
      setPractice(undefined);
      setAnswers({});
      setIsRetaking(false);
      setFinish('idle');
      setLoad('loading');
    }
  }

  useEffect(() => {
    if (finish === 'updated' || result?.saved || (!test && !restored)) return clearRun();
    if (!test || load !== 'ready') return;
    if (!result && test.schema_version !== 2) return clearRun();

    const entry: RunSnapshot = {
      key,
      id,
      owner: ownerId,
      version: test.version,
      seed: test.order_seed,
      language: loadedLanguage ?? test.locale,
      step,
      answers,
      result: result ?? undefined,
    };

    try {
      sessionStorage.setItem(STORAGE_KEYS.testResult, JSON.stringify(entry));
    } catch {
      // Storage unavailable
    }
  }, [key, id, ownerId, test, restored, load, loadedLanguage, step, result, finish, answers]);

  useEffect(() => {
    const isTranslating = load === 'ready' && loadedLanguage !== language;
    if (!isTranslating && load !== 'loading') return;
    if (finish === 'sending') return;

    const controller = new AbortController();
    const owner = user?.id;
    const shouldFetchSaved = owner && (result?.saved?.owner === owner || (!isRetaking && !test && !restored));

    Promise.all([
      getTest(id, controller.signal, test?.order_seed ?? restored?.seed),
      shouldFetchSaved ? getLatestResult(id, controller.signal) : null,
    ])
      .then(async ([data, latest]) => {
        if (controller.signal.aborted) return;
        const version = test?.version ?? restored?.version;
        const seed = test?.order_seed ?? restored?.seed;
        const hasChanged = version !== undefined && (version !== data.version || seed !== data.order_seed);

        if (hasChanged && !result?.saved) {
          setResult(null);
          setFinish('updated');
        } else if (!owner && result && previewAnswers && result.locale !== language) {
          const preview = await previewResult(id, submission(data, previewAnswers), controller.signal);
          if (controller.signal.aborted) return;
          setResult({ ...preview, completed_at: result.completed_at });
        }

        setRestored(null);
        setTest(data);
        setLoadedLanguage(language);
        if (latest && owner && (!result?.saved || latest.attempt_id === result.saved.attemptId)) {
          setResult(savedResult(latest, owner));
          setFinish('done');
        }
        setLoad('ready');
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setLoad(isAxiosError(err) && err.response?.status === 404 ? 'missing' : isOffline(err) ? 'offline' : 'error');
      });

    return () => controller.abort();
  }, [id, load, isRetaking, user?.id, language, loadedLanguage, result, finish, test, restored, previewAnswers]);

  const questions = useMemo(() => [...(test?.questions ?? [])].sort((a, b) => a.position - b.position), [test]);
  const total = questions.length;
  const steps = useMemo(
    () => testSteps(questions, test?.education, answers, test?.response_scale),
    [questions, test, answers],
  );
  const { current, card } = steps[step] ?? steps[0];
  const isLast = step === steps.length - 1;
  const question = current > 0 && !card ? questions[current - 1] : null;
  const scale = (question ?? questions[0])?.response_scale ?? test?.response_scale;
  const value = question ? answerValue(question, test?.response_scale, answers) : practice;
  const canAdvance = !question || value !== undefined;

  const setValue = (next: number) => {
    if (question) setAnswers((prev) => ({ ...prev, [question.id]: next }));
    else setPractice(next);
  };

  const submit = useCallback(async () => {
    if (!test) return;
    if (result && result.test_version !== test.version) return setFinish('updated');
    setFinish('sending');
    try {
      const body = submission(test, answers);
      if (user) {
        const data = await submitResult(id, body);
        setResult(savedResult(data, user.id));
      } else {
        const data = await previewResult(id, body);
        setResult({ ...data, completed_at: new Date().toISOString() });
      }
      setFinish('done');
    } catch (error) {
      const status = isAxiosError(error) ? error.response?.status : undefined;
      if (status === 409) setFinish('updated');
      else if (status === 404) setFinish('missing');
      else setFinish(isOffline(error) ? 'offline' : 'error');
    }
  }, [user, id, test, answers, result]);

  useEffect(() => {
    if (finish !== 'done' || !user || !result || result.saved || !test) return;
    const timer = window.setTimeout(submit);
    return () => window.clearTimeout(timer);
  }, [finish, result, user, submit, test]);

  const next = () => {
    if (!canAdvance) return;
    if (isLast) return submit();
    setStep(step + 1);
  };

  const prev = () => setStep((previous) => Math.max(0, previous - 1));

  const restart = () => {
    window.scrollTo(0, 0);
    setAnswers({});
    clearRun();
    setPractice(undefined);
    setStep(0);
    setResult(null);
    setIsRetaking(true);
    setFinish('idle');
    if (finish === 'updated' || test?.order_seed) {
      setTest(null);
      setLoad('loading');
    }
  };

  return {
    test,
    load,
    reload: () => setLoad('loading'),
    step,
    current,
    card,
    isLast,
    total,
    question,
    scale,
    canAdvance,
    clearRun,
    value,
    setValue,
    next,
    prev,
    finish,
    result,
    submit,
    restart,
  };
}
