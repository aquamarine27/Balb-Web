import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'

import { PROGRESS_COLLAPSE_AFTER } from '../../constants'
import styles from './TestProgress.module.css'

interface Props {
  title: string
  imageUrl?: string
  current: number
  total: number
}

const SPRING = { type: 'spring', visualDuration: 0.45, bounce: 0.12 } as const
const FADE = {
  initial: { opacity: 0, filter: 'blur(4px)' },
  animate: { opacity: 1, filter: 'blur(0px)', transition: { duration: 0.35, delay: 0.12 } },
  exit: { opacity: 0, filter: 'blur(4px)', transition: { duration: 0.15 } },
}

// карточка теста с прогрессом; после пары вопросов сжимается до цифр
export default function TestProgress({ title, imageUrl, current, total }: Props) {
  const [openAt, setOpenAt] = useState<number | null>(null)
  const open = openAt === current
  const setOpen = (value: boolean) => setOpenAt(value ? current : null)
  const compact = current >= PROGRESS_COLLAPSE_AFTER && !open

  return (
    <motion.div
      layout
      transition={SPRING}
      className={styles.progress}
      data-compact={compact}
      style={{ borderRadius: compact ? 999 : 24 }}
      role="progressbar"
      aria-label={`${title}, question`}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={current}
      tabIndex={0}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      <motion.span
        className={styles.fill}
        initial={false}
        animate={{ scaleX: total ? current / total : 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      />

      <AnimatePresence initial={false} mode="popLayout">
        {!compact && (
          <motion.span key="thumb" className={styles.thumb} {...FADE}>
            {imageUrl && <img src={imageUrl} alt="" />}
          </motion.span>
        )}
        {!compact && (
          <motion.span key="title" className={styles.title} {...FADE}>
            {title}
          </motion.span>
        )}
      </AnimatePresence>

      <motion.span layout="position" transition={SPRING} className={styles.count}>
        {current}/{total}
      </motion.span>
    </motion.div>
  )
}
