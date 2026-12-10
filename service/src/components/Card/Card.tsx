import { Link } from 'react-router'

import { DURATION_PLACEHOLDER } from '../../constants'
import { TestPage } from '../../pages/lazy'
import { onIntent } from '../../utils/lazyWithPreload'
import type { Quiz } from '../../types'
import styles from './Card.module.css'

interface Props {
  quiz: Quiz
}

export default function Card({ quiz }: Props) {
  return (
    <article className={styles.card} data-nav="var(--nav-on-dark)">
      {quiz.imageUrl && <img className={styles.image} src={quiz.imageUrl} alt="" loading="lazy" />}

      <div className={styles.content}>
        <h3 className={styles.title}>
          <Link to={`/tests/${quiz.id}`} className={styles.link} {...onIntent(TestPage.preload)}>
            {quiz.title}
          </Link>
        </h3>
        {/* placeholder: пока бекенд не отдаёт время прохождения, стоит заглушка */}
        <span className={styles.duration}>
          <span className={styles.clockIcon} />~{quiz.duration ?? DURATION_PLACEHOLDER} min
        </span>
      </div>
    </article>
  )
}
