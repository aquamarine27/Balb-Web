import { useMessages } from '../../i18n';
import type { CSSProperties } from 'react';

import styles from './Loader.module.css';

interface Props {
  text?: string;
}

export default function Loader({ text }: Props) {
  const { common } = useMessages();
  const letters = [...(text ?? common.loading)];

  return (
    <div className={styles.loader} role="status" aria-label={text ?? common.loading}>
      <div className={styles.dots}>
        <span />
        <span />
        <span />
      </div>
      <p className={styles.text} aria-hidden="true" style={{ '--n': letters.length } as CSSProperties}>
        {letters.map((char, i) => (
          <span key={i} style={{ '--i': i } as CSSProperties}>
            {char === ' ' ? ' ' : char}
          </span>
        ))}
      </p>
    </div>
  );
}
