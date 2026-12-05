import { AnimatePresence, motion } from 'motion/react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router'

import AnswerSlider from '../../components/AnswerSlider/AnswerSlider'
import Loader from '../../components/Loader/Loader'
import StatusMessage from '../../components/StatusMessage/StatusMessage'
import TestProgress from '../../components/TestProgress/TestProgress'
import TestResult from '../../components/TestResult/TestResult'
import { LOAD_ERROR, TEST_INTRO } from '../../constants'
import { useSize } from '../../hooks/useSize'
import { useTestRun } from '../../hooks/useTestRun'
import styles from './TestPage.module.css'

const EASE = [0.22, 1, 0.36, 1] as const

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

  if (run.load === 'loading') return <Loader />
  if (run.load === 'missing')
    return (
      <StatusMessage
        title="This quiz doesn't exist"
        text="It may have been removed, try another one"
        action={{ label: 'Back to quizzes', onClick: () => navigate('/') }}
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
  const title = <title>{`${test.title} · Balb`}</title>

  if (run.finish === 'done' && run.result)
    return (
      <div className={styles.page}>
        {title}
        <TestResult result={run.result} onRestart={run.restart} />
      </div>
    )

  if (run.finish !== 'idle')
    return (
      <div className={styles.page}>
        {title}
        {run.finish === 'sending' && <Loader text="Counting your result" />}
        {run.finish === 'login' && (
          <StatusMessage
            title="Log in to see your result"
            text="Your answers are saved, we'll show the result right after"
            action={{ label: 'Log in', onClick: openLogin }}
          />
        )}
        {run.finish === 'error' && (
          <StatusMessage
            tone="error"
            title="We couldn't count your result"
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
      {title}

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
              <span className={styles.eyebrow}>{run.question ? `Question ${run.step} of ${run.total}` : 'How it works'}</span>
              <h1 className={styles.heading}>{heading}</h1>
              {!run.question && <p className={styles.hint}>{TEST_INTRO.text}</p>}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>

      <AnswerSlider value={run.value} onChange={run.setValue} />

      <nav className={styles.nav} aria-label="Questions">
        <button type="button" className={styles.arrow} onClick={run.prev} disabled={run.step === 0} aria-label="Previous question">
          <span className={styles.chevron} data-dir="prev" />
        </button>
        <button
          type="button"
          className={styles.arrow}
          onClick={run.next}
          aria-label={isLast ? 'See your result' : 'Next question'}
          data-last={isLast}
        >
          <span className={styles.chevron} />
        </button>
      </nav>

      <div className={styles.bottom}>
        <Link to="/" className={styles.exit}>
          <span className={styles.chevron} data-dir="prev" aria-hidden="true" />
          Exit
        </Link>
        <TestProgress title={test.title} imageUrl={test.image_url} current={run.step} total={run.total} />
      </div>
    </div>
  )
}
