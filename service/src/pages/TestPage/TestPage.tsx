import { AnimatePresence, motion } from 'motion/react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router'

import AnswerSlider from '../../components/AnswerSlider/AnswerSlider'
import Loader from '../../components/Loader/Loader'
import StatusMessage from '../../components/StatusMessage/StatusMessage'
import TestProgress from '../../components/TestProgress/TestProgress'
import TestResult from '../../components/TestResult/TestResult'
import { EASE, LOAD_ERROR, SEO, TEST_INTRO, TEST_TEXTS } from '../../constants'
import { usePageMeta } from '../../hooks/usePageMeta'
import { useSliderDemo } from '../../hooks/useSliderDemo'
import { useSize } from '../../hooks/useSize'
import { useTestRun } from '../../hooks/useTestRun'
import styles from './TestPage.module.css'

export default function TestPage() {
  const { id } = useParams()
  const testId = Number(id)
  if (!Number.isSafeInteger(testId) || testId <= 0) return <Navigate to="/" replace />
  return <TestRun key={testId} id={testId} />
}

function TestRun({ id }: { id: number }) {
  const run = useTestRun(id)
  const [, setParams] = useSearchParams()
  const navigate = useNavigate()
  const [questionRef, questionSize] = useSize<HTMLDivElement>()
  const openLogin = () => setParams((p) => (p.set('auth', 'login'), p))
  const demo = useSliderDemo(run.load === 'ready' && run.step === 0)
  usePageMeta(
    run.test ? SEO.test(run.test.title, run.total, run.test.image_url) : run.load === 'missing' ? SEO.missing : SEO.quiz,
  )

  if (run.load === 'loading') return <Loader />
  if (run.load === 'missing')
    return (
      <StatusMessage
        title={TEST_TEXTS.missing.title}
        text={TEST_TEXTS.missing.text}
        action={{ label: TEST_TEXTS.missing.action, onClick: () => navigate('/') }}
      />
    )
  if (run.load === 'error' || !run.test)
    return (
      <StatusMessage
        tone="error"
        title={LOAD_ERROR.title}
        text={LOAD_ERROR.text}
        action={{ label: LOAD_ERROR.action, onClick: run.reload }}
      />
    )

  const { test } = run

  if (run.finish === 'done' && run.result)
    return (
      <div className={styles.page}>
        <TestResult result={run.result} onRestart={run.restart} />
      </div>
    )

  if (run.finish !== 'idle')
    return (
      <div className={styles.page}>
        {run.finish === 'sending' && <Loader text={TEST_TEXTS.counting} />}
        {run.finish === 'login' && (
          <StatusMessage
            title={TEST_TEXTS.login.title}
            text={TEST_TEXTS.login.text}
            action={{ label: TEST_TEXTS.login.action, onClick: openLogin }}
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
    )

  const heading = run.question ? run.question.text : TEST_INTRO.title
  const isLast = run.step === run.total

  return (
    <div className={styles.page}>

      <motion.div className={styles.questionBox} animate={{ height: questionSize?.height ?? 'auto' }} transition={{ duration: 0.5, ease: EASE }}>
        <div ref={questionRef} className={styles.questionInner}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={run.step}
              className={styles.question}
              initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -12, filter: 'blur(4px)' }}
              transition={{ duration: 0.4, ease: EASE }}
              aria-live="polite"
            >
              {!run.question && <span className={styles.eyebrow}>{TEST_TEXTS.intro}</span>}
              <h1 className={styles.heading}>{heading}</h1>
              {!run.question && <p className={styles.hint}>{TEST_INTRO.text}</p>}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>

      <div className={styles.answer}>
        {/* новый экземпляр после вступления: ползунок не едет из демо-позиции на первом вопросе */}
        <AnswerSlider
          key={run.step === 0 ? 'intro' : 'questions'}
          demo={demo.active}
          value={run.value}
          onChange={(v) => {
            demo.pause()
            run.setValue(v)
          }}
        />
      </div>

      <nav className={styles.nav} aria-label={TEST_TEXTS.nav}>
        <button type="button" className={styles.arrow} onClick={run.prev} disabled={run.step === 0} aria-label={TEST_TEXTS.prev}>
          <span className={styles.chevron} data-dir="prev" />
        </button>
        <button
          type="button"
          className={styles.arrow}
          onClick={run.next}
          aria-label={isLast ? TEST_TEXTS.finish : TEST_TEXTS.next}
          data-last={isLast}
        >
          <span className={styles.chevron} />
        </button>
      </nav>

      <div className={styles.bottom}>
        <Link to="/" className={styles.exit}>
          <span className={styles.chevron} data-dir="prev" aria-hidden="true" />
          {TEST_TEXTS.exit}
        </Link>
        <TestProgress title={test.title} imageUrl={test.image_url} current={run.step} total={run.total} />
      </div>
    </div>
  )
}
