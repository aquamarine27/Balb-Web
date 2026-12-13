import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react'

import { getErrorCode } from '../../api/authService/auth'
import { getTestReview } from '../../api/testService/tests'
import { EASE, LOAD_ERROR, TEST_TEXTS } from '../../constants'
import { useAuth } from '../../hooks/useAuth'
import type { TestRunResult } from '../../hooks/useTestRun'
import type { ApiTestReview } from '../../types'
import styles from './TestResult.module.css'

interface Props {
  result: TestRunResult
  onReview: (review: ApiTestReview) => void
  saving: boolean
  failed: boolean
  onLogin: () => void
  onSave: () => void
  onRestart: () => void
}

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' })

function Score({ title, value, index }: { title: string; value: number; index?: number }) {
  const reduced = useReducedMotion()
  const progress = useMotionValue(reduced ? value : 0)
  const number = useTransform(progress, (score) => Math.round(score))
  const fraction = useTransform(progress, (score) => score / 100)
  const offset = useTransform(progress, (score) => `${score - 100}%`)

  useEffect(() => {
    if (reduced) {
      progress.set(value)
      return
    }
    const animation = animate(progress, value, {
      duration: index === undefined ? 1.95 : 1.55,
      delay: index === undefined ? 0.12 : 0.26 + Math.min(index, 8) * 0.065,
      ease: [0.37, 0, 0.24, 1],
    })
    return () => animation.stop()
  }, [index, progress, reduced, value])

  if (index === undefined)
    return (
      <div className={styles.outcome}>
        <div className={styles.gauge}>
          <svg viewBox="0 0 200 106" aria-hidden="true">
            <path d="M8 100a92 92 0 0 1 184 0" />
            <motion.path d="M8 100a92 92 0 0 1 184 0" style={{ pathLength: fraction }} />
          </svg>
          <motion.span>{number}</motion.span>
        </div>
        {title}
      </div>
    )

  return (
    <li className={styles.scale}>
      <span>{title}</span>
      <motion.span>{number}</motion.span>
      <span className={styles.track}>
        <motion.span className={styles.bar} style={{ x: offset }} />
      </span>
    </li>
  )
}

function Analysis({ attemptId, result, onReview }: Pick<Props, 'result' | 'onReview'> & { attemptId: number }) {
  const { review, locale } = result
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  const generate = async () => {
    setPending(true)
    setError('')
    try {
      onReview(await getTestReview(attemptId, locale))
    } catch (err) {
      const code = getErrorCode(err)
      if (code === 'monthly_limit') setError(TEST_TEXTS.monthlyLimit)
      else if (code === 'generation_in_progress') setError(TEST_TEXTS.busy)
      else setError(TEST_TEXTS.unavailable)
    } finally {
      setPending(false)
    }
  }

  if (!review)
    return (
      <>
        {error && <p>{error}</p>}
        {error !== TEST_TEXTS.monthlyLimit && (
          <button type="button" className={styles.action} onClick={generate} disabled={pending}>
            {pending ? TEST_TEXTS.generating : error ? LOAD_ERROR.action : TEST_TEXTS.generate}
          </button>
        )}
      </>
    )

  return (
    <div className={styles.review} lang={locale}>
      <p>{review.summary}</p>
      {!!review.observations?.length && (
        <details>
          <summary>{TEST_TEXTS.observations}</summary>
          {review.observations.map((item) => (
            <div key={item.question_id}>
              <p>{item.question} <strong>{item.agreement_hundredths / 100}</strong></p>
              {item.contrast && <p>{item.contrast.question} <strong>{item.contrast.agreement_hundredths / 100}</strong></p>}
            </div>
          ))}
        </details>
      )}
    </div>
  )
}

export default function TestResult({ result, onReview, saving, failed, onLogin, onSave, onRestart }: Props) {
  const { saved, scores } = result
  const overall = scores.find((score) => score.key === 'overall')
  const scales = scores.filter((score) => score !== overall)
  const average = scales.reduce((sum, score) => sum + score.normalized_score, 0) / (scales.length || 1)
  const { user } = useAuth()
  const reduced = useReducedMotion()
  return (
    <section className={styles.result}>
      <motion.div
        className={styles.content}
        initial={reduced ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: EASE }}
      >
        <h1>{result.test_title}</h1>
        <time dateTime={result.completed_at}>{dateFormat.format(new Date(result.completed_at))}</time>
        {scores.length > 0 && (
          <Score title={overall?.title ?? TEST_TEXTS.average} value={overall?.normalized_score ?? average} />
        )}
        {scales.length > 0 && (
          <ul className={styles.scales}>
            {scales.map((score, i) => (
              <Score key={score.key} title={score.title} value={score.normalized_score} index={i} />
            ))}
          </ul>
        )}

        <h2>{TEST_TEXTS.analysis}</h2>
        <div className={styles.analysis} aria-live="polite">
          {!user ? (
            <button type="button" className={styles.locked} onClick={onLogin}>
              <span className={styles.lock} aria-hidden="true" />
              <span>{TEST_TEXTS.unlock}</span>
            </button>
          ) : saved && saved.owner !== user.id ? (
            <p>{TEST_TEXTS.otherAccount}</p>
          ) : saved ? (
            <Analysis key={saved.attemptId} attemptId={saved.attemptId} result={result} onReview={onReview} />
          ) : (
            <>
              {failed && <p>{TEST_TEXTS.saveError}</p>}
              <button type="button" className={styles.action} onClick={onSave} disabled={saving}>
                {saving ? TEST_TEXTS.saving : TEST_TEXTS.save}
              </button>
            </>
          )}
        </div>
      </motion.div>
      <div className={styles.actions}>
        <Link to="/" className={styles.exit}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20 12H4m7-7-7 7 7 7" />
          </svg>
          {TEST_TEXTS.resultExit}
        </Link>
        <button type="button" className={styles.action} onClick={onRestart} disabled={saving}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3.5 10a8.5 8.5 0 1 1 1.8 7M3.5 4v6h6" />
          </svg>
          {TEST_TEXTS.again}
        </button>
      </div>
    </section>
  )
}
