import { useMessages } from '../i18n';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router';
import { isAxiosError } from 'axios';

import { isOffline } from '../api/availability';
import { getLatestResult, getTest, previewResult, submitResult } from '../api/testService/tests';
import { STORAGE_KEYS } from '../constants';
import { useAuth } from './useAuth';
import { testSteps } from './testSteps';
import type { ApiTest, ApiTestPreview, ApiTestResult } from '../types';

export type TestLoad = 'loading' | 'ready' | 'error' | 'offline' | 'missing';
export type TestFinish = 'idle' | 'sending' | 'error' | 'offline' | 'missing' | 'updated' | 'done';

export interface TestRunResult extends ApiTestPreview {
  completed_at: string;
  saved?: { owner: string; attemptId: number };
}

function savedResult(data: ApiTestResult, owner: string): TestRunResult {
  return { ...data, saved: { owner, attemptId: data.attempt_id } };
}

interface CompletedTest {
  key: string;
  result: TestRunResult;
  answers?: Record<number, number>;
}

function restorePreview(id: number, key: string) {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEYS.testResult);
    if (!raw) return null;
    const entry: CompletedTest = JSON.parse(raw);
    const { result } = entry;
    if (entry.key !== key || result.test_id !== id || result.saved || !entry.answers) return null;
    if (!Array.isArray(result.scores) || !Number.isFinite(Date.parse(result.completed_at))) return null;
    return entry;
  } catch {
    return null;
  }
}

// весь workflow прохождения теста
export function useTestRun(id: number) {
  const { language } = useMessages();
  const [loadedLanguage, setLoadedLanguage] = useState<string>();
  const { user } = useAuth();
  const { key } = useLocation();
  const [restored] = useState(() => user ? null : restorePreview(id, key));
  const [test, setTest] = useState<ApiTest | null>(null);
  const [load, setLoad] = useState<TestLoad>('loading');
  const [retaking, setRetaking] = useState(false);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>(restored?.answers ?? {});
  const [practice, setPractice] = useState(0);
  const [finish, setFinish] = useState<TestFinish>(restored ? 'done' : 'idle');
  const [result, setResult] = useState<TestRunResult | null>(restored?.result ?? null);

  useEffect(() => {
    try {
      if (!result || finish === 'updated' || result.saved) {
        sessionStorage.removeItem(STORAGE_KEYS.testResult);
        return;
      }
      const entry: CompletedTest = { key, result, answers };
      sessionStorage.setItem(STORAGE_KEYS.testResult, JSON.stringify(entry));
    } catch {
      // Прохождение доступно и при отключённом хранилище.
    }
  }, [key, result, finish, answers]);

  const previewAnswers = result && !result.saved ? answers : null;
  useEffect(() => {
    const translating = load === 'ready' && loadedLanguage !== language;
    if (!translating && load !== 'loading') return;
    if (finish === 'sending') return;
    const controller = new AbortController();
    const owner = user?.id;
    const fetchSaved = owner && (result?.saved?.owner === owner || (!retaking && !test));
    Promise.all([
      getTest(id, controller.signal),
      fetchSaved ? getLatestResult(id, controller.signal) : null,
    ])
      .then(async ([data, latest]) => {
        if (controller.signal.aborted) return;
        if (test && step > 0 && !result && test?.version !== data.version) {
          setFinish('updated');
        }
        if (!owner && result && previewAnswers && result.locale !== language && data.version === result.test_version) {
          const preview = await previewResult(id, {
            test_version: data.version,
            answers: data.questions.map((q) => ({ question_id: q.id, value: previewAnswers[q.id] ?? 0 })),
          }, controller.signal);
          if (controller.signal.aborted) return;
          setResult({ ...preview, completed_at: result.completed_at });
        }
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
  }, [id, load, retaking, user?.id, language, loadedLanguage, result, finish, test, step, previewAnswers]);

  const questions = useMemo(() => [...(test?.questions ?? [])].sort((a, b) => a.position - b.position), [test]);
  const total = questions.length;
  const steps = useMemo(() => testSteps(questions, test?.education, answers), [questions, test?.education, answers]);
  const { current, card } = steps[step] ?? steps[0];
  const isLast = step === steps.length - 1;
  const question = current > 0 && !card ? questions[current - 1] : null;
  const value = question ? (answers[question.id] ?? 0) : practice;

  const setValue = (next: number) => {
    if (question) setAnswers((prev) => ({ ...prev, [question.id]: next }));
    else setPractice(next);
  };

  const submit = useCallback(async () => {
    if (!test) return;
    if (result && result.test_version !== test.version) return setFinish('updated');
    setFinish('sending');
    const body = {
      test_version: test.version,
      answers: questions.map((q) => ({ question_id: q.id, value: answers[q.id] ?? 0 })),
    };
    try {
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
  }, [user, id, test, questions, answers, result]);

  useEffect(() => {
    if (finish !== 'done' || !user || !result || result.saved || !test) return;
    const timer = window.setTimeout(submit);
    return () => window.clearTimeout(timer);
  }, [finish, result, user, submit, test]);

  const next = () => (isLast ? submit() : setStep(step + 1));
  const prev = () => setStep((s) => Math.max(0, s - 1));

  const restart = () => {
    window.scrollTo(0, 0);
    setAnswers({});
    setPractice(0);
    setStep(0);
    setResult(null);
    setRetaking(true);
    setFinish('idle');
    if (finish === 'updated') {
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
