import { useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from 'motion/react';
import { Link, useParams, useSearchParams } from 'react-router';

import { EASE } from '../../constants';
import { useAuth } from '../../hooks/useAuth';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useSliderDemo } from '../../hooks/useSliderDemo';
import { useSize } from '../../hooks/useSize';
import { useTestRun } from '../../hooks/useTestRun';
import { useMessages } from '../../i18n';

import AnswerSlider from '../../components/AnswerSlider/AnswerSlider';
import Loader from '../../components/Loader/Loader';
import StatusMessage from '../../components/StatusMessage/StatusMessage';
import TestProgress from '../../components/TestProgress/TestProgress';
import TestResult from '../../components/TestResult/TestResult';
import ErrorScreen from '../ErrorScreen/ErrorScreen';
import AnswerOptions from './parts/AnswerOptions';
import CardText from './parts/CardText';
import TestNavigation from './parts/TestNavigation';

import styles from './TestPage.module.css';

// Special route (TestPage)
const SPECIAL_TEST_ID = -2047;

// Step transition (TestPage)
const STEP_SHIFT = 24;
const stepMotion = {
  exit: (direction: number) => ({
    opacity: 0,
    x: -direction * STEP_SHIFT,
    scale: 0.985,
    transition: { duration: 0.14, ease: 'easeOut' as const },
  }),
};

export default function TestPage() {
  const { SEO } = useMessages();
  const { id } = useParams();
  const { loading } = useAuth();

  const testId = Number(id);
  const isValidId = Number.isSafeInteger(testId) && (testId > 0 || testId === SPECIAL_TEST_ID);

  if (loading) return <Loader />;
  if (!isValidId) return <ErrorScreen kind="404" meta={SEO.missing} />;
  return <TestRun key={testId} id={testId} />;
}

// Independent transitions (TestPage)
function StepContent({ children }: { children: ReactNode }) {
  const isPresent = useIsPresent();
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div className={styles.stepContent}
      inert={!isPresent}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={shouldReduceMotion ? { duration: 0 } : {
        duration: isPresent ? 0.22 : 0.12,
        delay: isPresent ? 0.07 : 0,
        ease: EASE,
      }}
    >
      {children}
    </motion.div>
  );
}

function TestRun({ id }: { id: number }) {
  const { SEO, LOAD_ERROR, TEST_TEXTS, TEST_INTRO, t } = useMessages();
  const run = useTestRun(id);
  const [, setParams] = useSearchParams();
  const [questionRef, questionSize] = useSize<HTMLDivElement>();
  const shouldReduceMotion = useReducedMotion();
  const [direction, setDirection] = useState(1);

  const { scale, card, isLast } = run;
  const isIntro = run.step === 0;
  const isDiscrete = scale?.mode === 'discrete';
  const demo = useSliderDemo(run.load === 'ready' && isIntro && !isDiscrete);

  const hasSaveError = run.finish === 'error' || run.finish === 'offline' || run.finish === 'missing';
  const questionEntry = { opacity: 0, x: direction * STEP_SHIFT * (card ? 0.5 : 1), scale: 0.985 };
  const introTitle = isDiscrete ? TEST_INTRO.choose : TEST_INTRO.title;
  const introHint = isDiscrete ? TEST_INTRO.practice : scale ? TEST_INTRO.scale : TEST_INTRO.text;
  const heading = card ? card.title?.trim() || TEST_TEXTS.cardTitle : (run.question?.text ?? introTitle);

  useEffect(() => {
    if (run.test?.schema_version === 2) window.scrollTo(0, 0);
  }, [run.step, run.test?.schema_version]);

  usePageMeta(
    run.test
      ? {
          title: `${run.test.title} · Balb`,
          description: t('common.test', { title: run.test.title, count: run.total }),
          image: run.test.image_url,
        }
      : run.load === 'missing'
        ? SEO.missing
        : SEO.testFallback,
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

  function handlePrev() {
    setDirection(-1);
    run.prev();
  }

  function handleNext() {
    setDirection(1);
    return run.next();
  }

  if (run.load === 'loading') return <Loader />;
  if (run.load === 'missing' || run.load === 'offline') {
    return (
      <ErrorScreen
        kind={run.load === 'missing' ? '404' : 'OFF'}
        meta={null}
        onRetry={run.reload}
      />
    );
  }

  if (run.load === 'error' || !run.test) {
    return (
      <StatusMessage
        tone="error"
        title={LOAD_ERROR.title}
        text={LOAD_ERROR.text}
        action={{ label: LOAD_ERROR.action, onClick: run.reload }}
      />
    );
  }

  const { test } = run;
  const hasEducation = test.education?.some((item) => item.placement !== 'after_result' && item.text?.trim());

  if (!run.result && (run.finish === 'missing' || run.finish === 'offline')) {
    const isMissing = run.finish === 'missing';
    return (
      <ErrorScreen
        kind={isMissing ? '404' : 'OFF'}
        meta={isMissing ? SEO.missing : null}
        onRetry={run.submit}
      />
    );
  }

  if (run.result && run.finish !== 'updated') {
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
  }

  if (run.finish !== 'idle') {
    return (
      <div className={styles.page}>
        {run.finish === 'sending' && <Loader text={TEST_TEXTS.counting} />}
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
  }

  return (
    <div className={styles.page}
      data-education={hasEducation || undefined}
      data-card={card ? true : undefined}
      data-choice={!card && isDiscrete ? true : undefined}
    >
      <AnimatePresence initial={false}>
        <StepContent key={card ? 'card-' + card.key : 'questions'}>
          <motion.div className={styles.questionBox}
            animate={{ height: card ? 'auto' : questionSize?.height ?? 'auto' }}
            transition={{ duration: shouldReduceMotion || card ? 0 : 0.5, ease: EASE }}
          >
            <div className={styles.questionInner}
              ref={card ? undefined : questionRef}
              aria-live="polite"
            >
              <AnimatePresence
                mode="popLayout"
                initial={!isIntro}
                custom={direction}
              >
                <motion.div className={card ? styles.card : styles.question}
                  key={run.step}
                  variants={stepMotion}
                  initial={shouldReduceMotion ? false : questionEntry}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={shouldReduceMotion ? undefined : 'exit'}
                  transition={shouldReduceMotion ? { duration: 0 } : {
                    duration: card ? 0.38 : 0.32,
                    delay: 0.07,
                    ease: EASE,
                  }}
                >
                  {isIntro && <span className={styles.eyebrow}>{TEST_TEXTS.intro}</span>}
                  <h1 className={styles.heading}>{heading}</h1>
                  {card && <CardText key={card.text} text={card.text} />}
                  {isIntro && <p className={styles.hint}>{introHint}</p>}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>

          {!card &&
            (isDiscrete ? (
              <AnswerOptions
                key={run.step}
                options={scale.options}
                value={run.value}
                onChange={run.setValue}
              />
            ) : (
              <div className={styles.answer}>
                <AnswerSlider
                  demo={demo.active}
                  scale={scale}
                  value={run.value ?? 0}
                  onChange={handleSliderChange}
                />
              </div>
            ))}
        </StepContent>
      </AnimatePresence>

      <TestNavigation
        isCard={Boolean(card)}
        isIntro={isIntro}
        isLast={isLast}
        canAdvance={run.canAdvance}
        onPrev={handlePrev}
        onNext={handleNext}
      />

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
        <TestProgress
          title={test.title}
          imageUrl={test.image_url}
          current={run.current}
          total={run.total}
        />
      </div>
    </div>
  );
}
