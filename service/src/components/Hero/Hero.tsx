import { useEffect, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent } from 'react';
import { AnimatePresence, MotionConfig, motion, type PanInfo } from 'motion/react';
import { Link } from 'react-router';

import { useMessages } from '../../i18n';
import { EASE } from '../../constants';
import type { Test } from '../../types';
import { onIntent } from '../../utils/lazyWithPreload';

import { TestPage } from '../../pages/lazy';

import styles from './Hero.module.css';

interface Props {
  tests: Test[];
  loading?: boolean;
}

// Slide timing (Hero)
const AUTOPLAY_MS = 6000;
const SLIDE_DURATION = 2;
const SOFT_EASE = [0.45, 0, 0.55, 1] as const;

// Swipe detection (Hero)
const SWIPE_THRESHOLD = 60;
const VELOCITY_WEIGHT = 0.2;

// Cover fallback (Hero)
const PLACEHOLDER_HUES = [300, 350, 250];

const slideVariants = {
  enter: (dir: number) => ({ opacity: 0, x: `${dir * 4}%`, scale: 1.06, zIndex: 1 }),
  center: { opacity: 1, x: '0%', scale: 1, zIndex: 1 },
  exit: (dir: number) => ({
    x: `${dir * -2}%`,
    scale: 1.06,
    zIndex: 0,
    transition: { duration: SLIDE_DURATION, ease: SOFT_EASE, zIndex: { duration: 0 } },
  }),
};

const blur = (px: number) => (window.matchMedia('(pointer: coarse)').matches ? {} : { filter: `blur(${px}px)` });

const wordVariants = {
  enter: { opacity: 0, y: '35%', ...blur(10) },
  center: (i: number) => ({
    opacity: 1,
    y: '0%',
    ...blur(0),
    transition: { duration: 1.7, ease: EASE, delay: 0.6 + i * 0.08 },
  }),
  exit: {
    opacity: 0,
    y: '-25%',
    ...blur(10),
    transition: { duration: 0.8, ease: SOFT_EASE },
  },
};

export default function Hero({ tests, loading = false }: Props) {
  const { common, t } = useMessages();
  const [[index, direction], setSlide] = useState([0, 1]);
  const heroRef = useRef<HTMLElement>(null);
  const hasDragged = useRef(false);

  const test = tests[index];
  const isReady = Boolean(test);
  const hue = PLACEHOLDER_HUES[index % PLACEHOLDER_HUES.length];

  // Pause offscreen autoplay
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => hero.toggleAttribute('data-paused', !entry.isIntersecting));
    observer.observe(hero);
    return () => observer.disconnect();
  }, [isReady]);

  function goToSlide(next: number, dir = next > index ? 1 : -1) {
    if (next === index) return;
    setSlide([(next + tests.length) % tests.length, dir]);
  }

  function handleDragEnd(_: PointerEvent | MouseEvent | TouchEvent, { offset, velocity }: PanInfo) {
    const swipe = offset.x + velocity.x * VELOCITY_WEIGHT;
    if (swipe < -SWIPE_THRESHOLD) goToSlide(index + 1, 1);
    else if (swipe > SWIPE_THRESHOLD) goToSlide(index - 1, -1);
  }

  function handleTestClick(event: ReactMouseEvent) {
    if (hasDragged.current) event.preventDefault();
  }

  if (!test) {
    if (!loading) return null;
    return (
      <div className={`${styles.hero} ${styles.loading}`}
        aria-hidden="true"
      />
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <section className={styles.hero}
        ref={heroRef}
        aria-roledescription={common.carousel}
        aria-label={common.featured}
        data-nav="var(--nav-on-accent)"
      >
        <AnimatePresence initial={false} custom={direction}>
          <motion.article className={`${styles.slide} ${test.imageUrl ? '' : styles.placeholder}`}
            key={test.id}
            style={{ '--hue': hue } as CSSProperties}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: SLIDE_DURATION, ease: SOFT_EASE }}
            drag="x"
            onPointerDown={() => (hasDragged.current = false)}
            onDragStart={() => (hasDragged.current = true)}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragEnd={handleDragEnd}
          >
            {test.imageUrl && (
              <motion.img className={styles.image}
                src={test.imageUrl}
                alt=""
                draggable={false}
                {...onIntent(TestPage.preload)}
                initial={{ scale: 1.15 }}
                animate={{ scale: 1 }}
                transition={{ duration: 2.4, ease: EASE }}
              />
            )}
            <h2 className={styles.title}>
              <Link className={styles.link}
                to={`/tests/${test.id}`}
                draggable={false}
                onClick={handleTestClick}
              >
                {test.title.split(' ').map((text, i) => (
                  <span key={i}>
                    {i > 0 && ' '}
                    <motion.span className={styles.word}
                      custom={i}
                      variants={wordVariants}
                    >
                      {text}
                    </motion.span>
                  </span>
                ))}
              </Link>
            </h2>
          </motion.article>
        </AnimatePresence>

        <div className={styles.dots}>
          {tests.map((item, i) => {
            const isActive = i === index;

            return (
              <button className={`${styles.dot} ${isActive ? styles.active : ''}`}
                key={item.id}
                type="button"
                aria-label={t('common.slide', { index: i + 1 })}
                aria-current={isActive}
                onClick={() => goToSlide(i)}
              >
                {isActive && (
                  <span className={styles.fill}
                    style={{ animationDuration: `${AUTOPLAY_MS}ms` }}
                    onAnimationEnd={() => goToSlide(index + 1, 1)}
                  />
                )}
              </button>
            );
          })}
        </div>
      </section>
    </MotionConfig>
  );
}
