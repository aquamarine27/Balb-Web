import type { CSSProperties } from 'react';

import styles from './CardSkeleton.module.css';

// заглушка карточки, пока тесты грузятся
export default function CardSkeleton({ index = 0 }: { index?: number }) {
  return (
    <div className={styles.skeleton} style={{ '--i': index } as CSSProperties} aria-hidden="true">
      <span className={styles.line} />
      <span className={`${styles.line} ${styles.short}`} />
    </div>
  );
}
