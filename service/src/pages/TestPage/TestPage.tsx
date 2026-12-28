import { useEffect, useState } from 'react';
import { animate, AnimatePresence, motion } from 'motion/react';
import { Link, useParams, useSearchParams } from 'react-router';

import { useMessages } from '../../i18n';
import { useAuth } from '../../hooks/useAuth';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useSliderDemo } from '../../hooks/useSliderDemo';
import { useSize } from '../../hooks/useSize';
import { useTestRun } from '../../hooks/useTestRun';
import { EASE } from '../../constants';

import AnswerSlider from '../../components/AnswerSlider/AnswerSlider';
import Loader from '../../components/Loader/Loader';
import ErrorScreen from '../ErrorScreen/ErrorScreen';
import StatusMessage from '../../components/StatusMessage/StatusMessage';
import TestProgress from '../../components/TestProgress/TestProgress';
import TestResult from '../../components/TestResult/TestResult';
import AnswerOptions from './AnswerOptions';

import styles from './TestPage.module.css';

const SPECIAL_TEST_ID = -2047;

export default function TestPage() {
  const { SEO } = useMessages();
  const { id } = useParams();
  const { loading } = useAuth();

  const testId = Number(id);
  const isValidId = Number.isSafeInteger(testId) && (testId > 0 || testId === SPECIAL_TEST_ID);

  if (loading) return <Loader />;
  if (!isValidId) return <ErrorScreen
    kind="404"
    meta={SEO.missing}
  />;
  return <TestRun
    key={testId}
    id={testId}
  />;
}

function CardText({ text }: { text: string }) {
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [end, setEnd] = useState(0);

  const shouldSkipTyping = prefersReducedMotion || typeof Intl.Segmenter !== 'function';
  const isTyping = !shouldSkipTyping && end < text.length;

  useEffect(() => {
    if (shouldSkipTyping) return;
    const offsets = Array.from(new Intl.Segmenter().segment(text), ({ index }) => index);
    offsets.push(text.length);
    const typing = animate(0, offsets.length - 1, {
      duration: 1,
      ease: 'linear',
      onUpdate: (index) => setEnd(offsets[Math.floor(index)]),
    });
    return () => typing.stop();
  }, [text, shouldSkipTyping]);

  // Accessible typing (CardText)
  return (
    <p className={isTyping ? styles.typing : undefined}>
      <span>{text}</span>
      {isTyping && (
        <span
          aria-hidden="true"
        >
          {text.slice(0, end)}<span
            style={{ visibility: 'hidden' }}
          >{text.slice(end)}</span>
        </span>
      )}
    </p>
  );
}

function TestRun({ id }: { id: number }) {
  const { SEO, LOAD_ERROR, TEST_TEXTS, TEST_INTRO, t } = useMessages();
  const run = useTestRun(id);
  const [, setParams] = useSearchParams();
  const [questionRef, questionSize] = useSize<HTMLDivElement>();
  const { scale } = run;
  const isIntro = run.step === 0;
  const isDiscrete = scale?.mode === 'discrete';
  const demo = useSliderDemo(run.load === 'ready' && isIntro && !isDiscrete);

  const { card, isLast } = run;
  const hasSaveError = run.finish === 'error' || run.finish === 'offline' || run.finish === 'missing';
  const questionExit = run.test?.schema_version === 2
    ? { opacity: 0, transition: { duration: 0 } }
    : { opacity: 0, y: -12, filter: 'blur(4px)' };
  const introTitle = isDiscrete ? TEST_INTRO.choose : TEST_INTRO.title;
  const introHint = isDiscrete ? TEST_INTRO.practice : scale ? TEST_INTRO.scale : TEST_INTRO.text;
  const heading = card ? card.title?.trim() || TEST_TEXTS.cardTitle : run.question?.text ?? introTitle;

  useEffect(() => {
    if (run.test?.schema_version === 2) window.scrollTo(0, 0);
  }, [run.step, run.test?.schema_version]);

  usePageMeta(
    run.test ? {
      title: `${run.test.title} · Balb`,
      description: t('common.test', { title: run.test.title, count: run.total }),
      image: run.test.image_url,
    } : run.load === 'missing' ? SEO.missing : SEO.testFallback,
  );

  function handleLogin() {
    setParams((params) => {
      const next = new URLSearchParams(params);
      next.set('auth', 'login');
      return next;
    });
  }

  function handleSliderChange(value: number) {
    demo.pause();
    run.setValue(value);
  }

  if (run.load === 'loading') return <Loader />;
  if (run.load === 'missing') return <ErrorScreen
    kind="404"
    meta={null}
    onRetry={run.reload}
  />;
  if (run.load === 'offline') return <ErrorScreen
    kind="OFF"
    meta={null}
    onRetry={run.reload}
  />;
  if (run.load === 'error' || !run.test)
    return (
      <StatusMessage
        tone="error"
        title={LOAD_ERROR.title}
        text={LOAD_ERROR.text}
        action={{ label: LOAD_ERROR.action, onClick: run.reload }}
      />
    );

  const { test } = run;

  if (run.finish === 'missing' && !run.result)
    return <ErrorScreen
      kind="404"
      meta={SEO.missing}
      onRetry={run.submit}
    />;
  if (run.finish === 'offline' && !run.result)
    return <ErrorScreen
      kind="OFF"
      meta={null}
      onRetry={run.submit}
    />;

  if (run.result && run.finish !== 'updated')
    return (
      <TestResult
        result={run.result}
        currentVersion={test.version}
        schemaVersion={test.schema_version}
        saving={run.finish === 'sending'}
        failed={hasSaveError}
        onLogin={handleLogin}
        onSave={run.submit}
        onRestart={run.restart}
      />
    );

  if (run.finish !== 'idle')
    return (
      <div className={styles.page}>
        {run.finish === 'sending' && <Loader
          text={TEST_TEXTS.counting}
        />}
        {run.finish === 'updated' && (
          <StatusMessage
            title={TEST_TEXTS.updated}
            text={TEST_TEXTS.updatedHint}
            action={{ label: TEST_TEXTS.again, onClick: run.restart }}
          />
        )}
        {run.finish === 'error' && (
          <StatusMessage
            tone="error"
            title={TEST_TEXTS.submitError}
            text={LOAD_ERROR.text}
            action={{ label: LOAD_ERROR.action, onClick: run.submit }}
          />
        )}
      </div>
    );

  return (
    <div className={styles.page}
      data-card={card ? true : undefined}
      data-choice={!card && isDiscrete ? true : undefined}
    >
      <motion.div className={styles.questionBox}
        animate={{ height: questionSize?.height ?? 'auto' }}
        transition={{ duration: 0.5, ease: EASE }}
      >
        <div className={styles.questionInner}
          ref={questionRef}
        >
          <AnimatePresence
            mode="wait"
            initial={false}
          >
            <motion.div className={card ? styles.card : styles.question}
              key={run.step}
              initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={questionExit}
              transition={{ duration: 0.4, ease: EASE }}
              aria-live="polite"
            >
              {isIntro && <span className={styles.eyebrow}>{TEST_TEXTS.intro}</span>}
              <h1 className={styles.heading}>{heading}</h1>
              {card && <CardText
                key={card.text}
                text={card.text}
              />}
              {isIntro && <p className={styles.hint}>{introHint}</p>}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>

      {!card && (isDiscrete ? (
        <AnswerOptions
          key={run.step}
          options={scale.options}
          value={run.value}
          onChange={run.setValue}
        />
      ) : (
        <div className={styles.answer}>
          {/* Reset demo (AnswerSlider) */}
          <AnswerSlider
            key={isIntro ? 'intro' : 'questions'}
            demo={demo.active}
            scale={scale}
            value={run.value ?? 0}
            onChange={handleSliderChange}
          />
        </div>
      ))}

      <nav className={styles.nav}
        aria-label={TEST_TEXTS.nav}
      >
        <button className={styles.arrow}
          type="button"
          onClick={run.prev}
          disabled={isIntro}
          aria-label={TEST_TEXTS.prev}
        >
          <span className={styles.chevron}
            data-dir="prev"
          />
        </button>
        <button className={styles.arrow}
          type="button"
          onClick={run.next}
          disabled={!run.canAdvance}
          aria-label={isLast ? TEST_TEXTS.finish : TEST_TEXTS.next}
          data-last={isLast}
        >
          <span className={styles.chevron} />
        </button>
      </nav>

      <div className={styles.bottom}>
        <Link className={styles.exit}
          to="/"
          onClick={run.clearRun}
        >
          <span className={styles.chevron}
            data-dir="prev"
            aria-hidden="true"
          />
          {TEST_TEXTS.exit}
        </Link>
        {card ? (
          <span className={styles.count}
            role="progressbar"
            aria-label={t('TEST_TEXTS.progress', { title: test.title })}
            aria-valuemin={0}
            aria-valuemax={run.total}
            aria-valuenow={run.current}
          >
            {run.current}/{run.total}
          </span>
        ) : (
          <TestProgress
            title={test.title}
            imageUrl={test.image_url}
            current={run.current}
            total={run.total}
          />
        )}
      </div>
    </div>
  );
}
