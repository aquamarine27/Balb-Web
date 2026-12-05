import { Link } from 'react-router'
import { motion } from 'motion/react'

import { EASE, TEST_TEXTS } from '../../constants'
import type { ApiTestResult } from '../../types'
import styles from './TestResult.module.css'

interface Props {
  result: ApiTestResult
  onRestart: () => void
}

// placeholder: экран результата ещё не задизайнен, пока простые шкалы с процентами
export default function TestResult({ result, onRestart }: Props) {
  return (
    <motion.section
      className={styles.result}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: EASE }}
    >
      <h1 className={styles.heading}>{TEST_TEXTS.resultHeading}</h1>
      <p className={styles.subtitle}>{result.test_title}</p>

      <ul className={styles.scales}>
        {result.scores.map((score, i) => (
          <li key={score.key} className={styles.scale}>
            <span className={styles.name}>{score.title}</span>
            <span className={styles.value}>{Math.round(score.normalized_score)}%</span>
            <span className={styles.track}>
              <motion.span
                className={styles.bar}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: score.normalized_score / 100 }}
                transition={{ duration: 1.1, ease: EASE, delay: 0.3 + i * 0.12 }}
              />
            </span>
          </li>
        ))}
      </ul>

      <div className={styles.actions}>
        <button type="button" className={styles.secondary} onClick={onRestart}>
          {TEST_TEXTS.again}
        </button>
        <Link to="/" className={styles.primary}>
          {TEST_TEXTS.more}
        </Link>
      </div>
    </motion.section>
  )
}
