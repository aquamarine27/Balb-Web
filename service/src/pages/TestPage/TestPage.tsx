import { useMessages } from '../../i18n';
import { useEffect, useState } from 'react';
import { animate, AnimatePresence, motion } from 'motion/react';
import { Link, useParams, useSearchParams } from 'react-router';

import AnswerSlider from '../../components/AnswerSlider/AnswerSlider';
import Loader from '../../components/Loader/Loader';
import ErrorScreen from '../ErrorScreen/ErrorScreen';
import StatusMessage from '../../components/StatusMessage/StatusMessage';
import TestProgress from '../../components/TestProgress/TestProgress';
import TestResult from '../../components/TestResult/TestResult';
import { EASE } from '../../constants';
import { useAuth } from '../../hooks/useAuth';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useSliderDemo } from '../../hooks/useSliderDemo';
import { useSize } from '../../hooks/useSize';
import { useTestRun } from '../../hooks/useTestRun';
import AnswerOptions from './AnswerOptions';
import styles from './TestPage.module.css';

export default function TestPage() {
  const { SEO } = useMessages();
  const { id } = useParams();
  const { loading } = useAuth();
  if (loading) return <Loader />;
  const testId = Number(id);
  if (!Number.isSafeInteger(testId) || testId <= 0 && testId != -2047) return <ErrorScreen kind="404" meta={SEO.missing} />;
  return <TestRun key={testId} id={testId} />;
}

function CardText({ text }: { text: string }) {
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [end, setEnd] = useState(0);
  const skip = reduced || typeof Intl.Segmenter !== 'function';

  useEffect(() => {
    if (skip) return;
    const offsets = Array.from(new Intl.Segmenter().segment(text), ({ index }) => index);
    offsets.push(text.length);
    const typing = animate(0, offsets.length - 1, {
      duration: 1,
      ease: 'linear',
      onUpdate: (index) => setEnd(offsets[Math.floor(index)]),
    });
    return () => typing.stop();
  }, [text, skip]);

  const typing = !skip && end < text.length;

  // Reserve the entire paragraph and announce it once, independently of the animation.
  return (
    <p className={typing ? styles.typing : undefined}>
      <span>{text}</span>
      {typing && (
        <span aria-hidden="true">
          {text.slice(0, end)}<span style={{ visibility: 'hidden' }}>{text.slice(end)}</span>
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
  const openLogin = () => setParams((p) => (p.set('auth', 'login'), p));
  const discrete = run.scale?.mode === 'discrete';
  const demo = useSliderDemo(run.load === 'ready' && run.step === 0 && !discrete);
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

  if (run.load === 'loading') return <Loader />;
  if (run.load === 'missing') return <ErrorScreen kind="404" meta={null} onRetry={run.reload} />;
  if (run.load === 'offline') return <ErrorScreen kind="OFF" meta={null} onRetry={run.reload} />;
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
    return <ErrorScreen kind="404" meta={SEO.missing} onRetry={run.submit} />;
  if (run.finish === 'offline' && !run.result)
    return <ErrorScreen kind="OFF" meta={null} onRetry={run.submit} />;

  if (run.result && run.finish !== 'updated')
    return (
      <TestResult
        result={run.result}
        currentVersion={test.version}
        schemaVersion={test.schema_version}
        saving={run.finish === 'sending'}
        failed={run.finish === 'error' || run.finish === 'offline' || run.finish === 'missing'}
        onLogin={openLogin}
        onSave={run.submit}
        onRestart={run.restart}
      />
    );

  if (run.finish !== 'idle')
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

  const { card, isLast } = run;
  const introTitle = discrete ? TEST_INTRO.choose : TEST_INTRO.title;
  const introHint = discrete ? TEST_INTRO.practice : run.scale ? TEST_INTRO.scale : TEST_INTRO.text;
  const heading = card ? card.title?.trim() || TEST_TEXTS.cardTitle : run.question?.text ?? introTitle;

  return (
    <div className={styles.page} data-card={card ? true : undefined} data-choice={!card && discrete || undefined}>
      <motion.div className={styles.questionBox} animate={{ height: questionSize?.height ?? 'auto' }} transition={{ duration: 0.5, ease: EASE }}>
        <div ref={questionRef} className={styles.questionInner}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={run.step}
              className={card ? styles.card : styles.question}
              initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={test.schema_version === 2 ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: -12, filter: 'blur(4px)' }}
              transition={{ duration: 0.4, ease: EASE }}
              aria-live="polite"
            >
              {run.step === 0 && <span className={styles.eyebrow}>{TEST_TEXTS.intro}</span>}
              <h1 className={styles.heading}>{heading}</h1>
              {card && <CardText key={card.text} text={card.text} />}
              {run.step === 0 && <p className={styles.hint}>{introHint}</p>}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>

      {!card && (run.scale?.mode === 'discrete' ? (
        <AnswerOptions key={run.step} options={run.scale.options} value={run.value} onChange={run.setValue} />
      ) : (
        <div className={styles.answer}>
          {/* новый экземпляр после вступления: ползунок не едет из демо-позиции на первом вопросе */}
          <AnswerSlider
            key={run.step === 0 ? 'intro' : 'questions'}
            demo={demo.active}
            scale={run.scale}
            value={run.value ?? 0}
            onChange={(v) => {
              demo.pause();
              run.setValue(v);
            }}
          />
        </div>
      ))}

      <nav className={styles.nav} aria-label={TEST_TEXTS.nav}>
        <button type="button" className={styles.arrow} onClick={run.prev} disabled={run.step === 0} aria-label={TEST_TEXTS.prev}>
          <span className={styles.chevron} data-dir="prev" />
        </button>
        <button
          type="button"
          className={styles.arrow}
          onClick={run.next}
          disabled={!run.canAdvance}
          aria-label={isLast ? TEST_TEXTS.finish : TEST_TEXTS.next}
          data-last={isLast}
        >
          <span className={styles.chevron} />
        </button>
      </nav>

      <div className={styles.bottom}>
        <Link to="/" className={styles.exit} onClick={run.clearRun}>
          <span className={styles.chevron} data-dir="prev" aria-hidden="true" />
          {TEST_TEXTS.exit}
        </Link>
        {card ? (
          <span
            className={styles.count}
            role="progressbar"
            aria-label={t('TEST_TEXTS.progress', { title: test.title })}
            aria-valuemin={0}
            aria-valuemax={run.total}
            aria-valuenow={run.current}
          >
            {run.current}/{run.total}
          </span>
        ) : (
          <TestProgress title={test.title} imageUrl={test.image_url} current={run.current} total={run.total} />
        )}
      </div>
    </div>
  );
}
