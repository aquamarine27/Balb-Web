import { useMessages } from '../../i18n';
import { useEffect, useState } from 'react';
import { motion } from 'motion/react';

import { EASE, PHONE_QUERY, PROGRESS_COLLAPSE_AFTER } from '../../constants';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { useSize } from '../../hooks/useSize';
import styles from './TestProgress.module.css';

interface Props {
  title: string;
  imageUrl?: string;
  current: number;
  total: number;
}

const RESIZE = { duration: 0.6, ease: [0.45, 0, 0.2, 1] as const };
const BORDER = 2;
const RADIUS = 24;
const fade = (visible: boolean) => ({
  opacity: visible ? 1 : 0,
  transition: visible ? { duration: 0.35, delay: 0.2, ease: EASE } : { duration: 0.15 },
});

// карточка теста с прогрессом; после пары вопросов сжимается до цифр
export default function TestProgress({ title, imageUrl, current, total }: Props) {
  const { t } = useMessages();
  const [openAt, setOpenAt] = useState<number | null>(null);
  const open = openAt === current;
  const setOpen = (value: boolean) => setOpenAt(value ? current : null);
  const phone = useMediaQuery(PHONE_QUERY);
  const compact = (phone || current >= PROGRESS_COLLAPSE_AFTER) && !open;

  const [fullRef, full] = useSize<HTMLDivElement>();
  const [miniRef, mini] = useSize<HTMLSpanElement>();
  const box = compact ? mini : full;
  const size = box && { width: box.width + BORDER, height: box.height + BORDER };


  const [live, setLive] = useState(false);
  const measured = box !== null;
  useEffect(() => {
    if (!measured || live) return;
    const frame = requestAnimationFrame(() => setLive(true));
    return () => cancelAnimationFrame(frame);
  }, [measured, live]);

  return (
    <motion.div
      className={styles.progress}
      translate="no"
      initial={false}
      animate={size ? { ...size, borderRadius: compact ? size.height / 2 : RADIUS } : { borderRadius: RADIUS }}
      transition={live ? RESIZE : { duration: 0 }}
      style={{ visibility: live ? undefined : 'hidden' }}
      role="progressbar"
      aria-label={t('TEST_TEXTS.progress', { title })}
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
        transition={{ duration: 0.8, ease: EASE }}
      />

      <motion.div ref={fullRef} className={styles.full} initial={false} animate={fade(!compact)}>
        <span className={styles.thumb}>{imageUrl && <img src={imageUrl} alt="" />}</span>
        <span className={styles.title}>{title}</span>
        <span className={styles.count}>
          {current}/{total}
        </span>
      </motion.div>

      <motion.span ref={miniRef} className={styles.mini} initial={false} animate={fade(compact)} aria-hidden="true">
        {current}/{total}
      </motion.span>
    </motion.div>
  );
}
