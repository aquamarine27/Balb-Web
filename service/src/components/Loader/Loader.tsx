import type { CSSProperties } from 'react';

import { useMessages } from '../../i18n';

import styles from './Loader.module.css';

interface Props {
  text?: string;
}

export default function Loader({ text }: Props) {
  const { common } = useMessages();

  const label = text ?? common.loading;
  const letters = [...label];

  return (
    <div className={styles.loader}
      role="status"
      aria-label={label}
    >
      <div className={styles.dots}>
        <span />
        <span />
        <span />
      </div>
      <p className={styles.text}
        aria-hidden="true"
        style={{ '--n': letters.length } as CSSProperties}
      >
        {letters.map((char, index) => (
          <span key={index} style={{ '--i': index } as CSSProperties}>
            {char === ' ' ? '\u00A0' : char}
          </span>
        ))}
      </p>
    </div>
  );
}
