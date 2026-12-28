import type { CSSProperties } from 'react';

import styles from './CardSkeleton.module.css';

interface Props {
  index?: number;
}

export default function CardSkeleton({ index = 0 }: Props) {
  return (
    <div className={styles.skeleton}
      style={{ '--i': index } as CSSProperties}
      aria-hidden="true"
    >
      <span className={styles.line} />
      <span className={`${styles.line} ${styles.short}`} />
    </div>
  );
}
