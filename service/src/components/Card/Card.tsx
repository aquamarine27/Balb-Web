import { Link } from 'react-router';

import { useMessages } from '../../i18n';
import { onIntent } from '../../utils/lazyWithPreload';
import type { Test } from '../../types';

import { TestPage } from '../../pages/lazy';

import styles from './Card.module.css';

interface Props {
  test: Test;
}

export default function Card({ test }: Props) {
  const { common } = useMessages();

  const { id, title, imageUrl, duration } = test;
  const hasDuration = duration != null;

  return (
    <article className={styles.card}
      data-nav="var(--nav-on-dark)"
    >
      {imageUrl && (
        <img className={styles.image}
          src={imageUrl}
          alt=""
          loading="lazy"
        />
      )}

      <div className={styles.content}>
        <h3 className={styles.title}>
          <Link className={styles.link}
            to={`/tests/${id}`}
            {...onIntent(TestPage.preload)}
          >
            {title}
          </Link>
        </h3>
        {hasDuration && (
          <span className={styles.duration}>
            <span className={styles.clockIcon} />
            ~{duration} {common.minute}
          </span>
        )}
      </div>
    </article>
  );
}
