import { motion } from 'motion/react'
import { Link } from 'react-router'

import { EASE, NOT_FOUND, SEO } from '../../constants'
import { usePageMeta, type PageMeta } from '../../hooks/usePageMeta'
import { useShowFooter } from '../../hooks/useShowFooter'
import styles from './NotFound.module.css'


export default function NotFound({ meta = SEO.notFound }: { meta?: PageMeta | null }) {
  usePageMeta(meta)
  useShowFooter()

  return (
    <motion.section
      className={styles.page}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: EASE }}
    >
      <p className={styles.code} aria-hidden="true">
        404
      </p>
      <h1 className={styles.title}>{NOT_FOUND.title}</h1>
      <p className={styles.text}>{NOT_FOUND.text}</p>
      <div className={styles.actions}>
        <Link to="/" className={styles.primary}>
          {NOT_FOUND.home}
        </Link>
        <Link to="/?search=" className={styles.secondary}>
          {NOT_FOUND.search}
        </Link>
      </div>
    </motion.section>
  )
}
