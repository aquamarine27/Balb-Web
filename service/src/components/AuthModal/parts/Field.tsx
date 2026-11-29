import { useEffect, type ReactNode } from 'react'
import { AnimatePresence, useAnimate } from 'motion/react'

import Collapse from './Collapse'
import Typed from './Typed'
import { useTyping } from './useTyping'
import styles from '../AuthModal.module.css'

export function Field({ error, attempt, children }: { error?: string; attempt: number; children: ReactNode }) {
  const [scope, animate] = useAnimate<HTMLDivElement>()

  useEffect(() => {
    if (error) animate(scope.current, { x: [0, -10, 9, -6, 5, -2, 0] }, { duration: 0.55, ease: 'easeInOut' })
  }, [attempt, error, animate, scope])

  return (
    <div className={styles.field}>
      <div ref={scope}>{children}</div>
      <AnimatePresence initial={false}>
        {error && (
          <Collapse key="error" inner={styles.errorInner}>
            <ErrorText message={error} />
          </Collapse>
        )}
      </AnimatePresence>
    </div>
  )
}

export function ErrorText({ message }: { message: string }) {
  const text = useTyping(message, '', 22)

  return (
    <p className={styles.error} role="alert">
      <span className={styles.srOnly}>{message}</span>
      <Typed text={text} caret={text !== message} />
    </p>
  )
}
