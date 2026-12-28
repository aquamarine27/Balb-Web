import { useEffect, useState } from 'react';
import { motion } from 'motion/react';

import { EASE, PHONE_QUERY, PROGRESS_COLLAPSE_AFTER } from '../../constants';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { useSize } from '../../hooks/useSize';
import { useMessages } from '../../i18n';

import styles from './TestProgress.module.css';

interface Props {
  title: string;
  imageUrl?: string;
  current: number;
  total: number;
}

// Card sizing (TestProgress)
const RESIZE = { duration: 0.6, ease: [0.45, 0, 0.2, 1] as const };
const BORDER = 2;
const RADIUS = 24;

const fade = (isVisible: boolean) => ({
  opacity: isVisible ? 1 : 0,
  transition: isVisible ? { duration: 0.35, delay: 0.2, ease: EASE } : { duration: 0.15 },
});

export default function TestProgress({ title, imageUrl, current, total }: Props) {
  const { t } = useMessages();
  const isPhone = useMediaQuery(PHONE_QUERY);
  const [fullRef, fullSize] = useSize<HTMLDivElement>();
  const [miniRef, miniSize] = useSize<HTMLSpanElement>();
  const [openAt, setOpenAt] = useState<number | null>(null);
  const [isReady, setIsReady] = useState(false);

  const isOpen = openAt === current;
  const isCompact = (isPhone || current >= PROGRESS_COLLAPSE_AFTER) && !isOpen;
  const box = isCompact ? miniSize : fullSize;
  const isMeasured = box !== null;
  const size = box && { width: box.width + BORDER, height: box.height + BORDER };
  const borderRadius = isCompact && size ? size.height / 2 : RADIUS;

  useEffect(() => {
    if (!isMeasured || isReady) return;
    const frame = requestAnimationFrame(() => setIsReady(true));
    return () => cancelAnimationFrame(frame);
  }, [isMeasured, isReady]);

  const handleOpen = () => setOpenAt(current);
  const handleClose = () => setOpenAt(null);

  return (
    <motion.div className={styles.progress}
      translate="no"
      initial={false}
      animate={{ ...size, borderRadius }}
      transition={isReady ? RESIZE : { duration: 0 }}
      style={{ visibility: isReady ? undefined : 'hidden' }}
      role="progressbar"
      aria-label={t('TEST_TEXTS.progress', { title })}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={current}
      tabIndex={0}
      onMouseEnter={handleOpen}
      onMouseLeave={handleClose}
      onFocus={handleOpen}
      onBlur={handleClose}
    >
      <motion.span className={styles.fill}
        initial={false}
        animate={{ scaleX: total ? current / total : 0 }}
        transition={{ duration: 0.8, ease: EASE }}
      />

      <motion.div className={styles.full}
        ref={fullRef}
        initial={false}
        animate={fade(!isCompact)}
      >
        <span className={styles.thumb}>{imageUrl && <img src={imageUrl} alt="" />}</span>
        <span className={styles.title}>{title}</span>
        <span className={styles.count}>
          {current}/{total}
        </span>
      </motion.div>

      <motion.span className={styles.mini}
        ref={miniRef}
        initial={false}
        animate={fade(isCompact)}
        aria-hidden="true"
      >
        {current}/{total}
      </motion.span>
    </motion.div>
  );
}
