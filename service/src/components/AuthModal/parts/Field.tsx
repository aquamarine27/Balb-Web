import { useEffect, useRef, type ReactNode } from 'react';
import { AnimatePresence, useAnimate } from 'motion/react';

import { useTyping } from './useTyping';

import Collapse from './Collapse';
import Typed from './Typed';

import styles from '../AuthModal.module.css';

// Error typing (ms)
const ERROR_TYPING_DELAY = 22;

interface FieldProps {
  error?: string;
  errorId?: string;
  attempt: number;
  children: ReactNode;
}

export function Field({ error, errorId, attempt, children }: FieldProps) {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const lastAttempt = useRef(attempt);

  useEffect(() => {
    if (lastAttempt.current === attempt) return;
    lastAttempt.current = attempt;
    if (error) animate(scope.current, { x: [0, -10, 9, -6, 5, -2, 0] }, { duration: 0.55, ease: 'easeInOut' });
  }, [attempt, error, animate, scope]);

  return (
    <div className={styles.field}>
      <div ref={scope}>{children}</div>
      <AnimatePresence initial={false}>
        {error && (
          <Collapse key="error" inner={styles.errorInner}>
            <ErrorText id={errorId} message={error} />
          </Collapse>
        )}
      </AnimatePresence>
    </div>
  );
}

export function ErrorText({ id, message }: { id?: string; message: string }) {
  const text = useTyping(message, '', ERROR_TYPING_DELAY);

  return (
    <p className={styles.error}
      id={id}
      role="alert"
    >
      <span className={styles.srOnly}>{message}</span>
      <Typed text={text} caret={text !== message} />
    </p>
  );
}
