import { useMessages } from '../../i18n';
import { Link } from 'react-router';

import { TestPage } from '../../pages/lazy';
import { onIntent } from '../../utils/lazyWithPreload';
import type { Test } from '../../types';
import styles from './Card.module.css';

interface Props {
  test: Test;
}

export default function Card({ test }: Props) {
  const { common } = useMessages();
  return (
    <article className={styles.card} data-nav="var(--nav-on-dark)">
      {test.imageUrl && <img className={styles.image} src={test.imageUrl} alt="" loading="lazy" />}

      <div className={styles.content}>
        <h3 className={styles.title}>
          <Link to={`/tests/${test.id}`} className={styles.link} {...onIntent(TestPage.preload)}>
            {test.title}
          </Link>
        </h3>
        {test.duration != null && (
          <span className={styles.duration}>
            <span className={styles.clockIcon} />~{test.duration} {common.minute}
          </span>
        )}
      </div>
    </article>
  );
}
