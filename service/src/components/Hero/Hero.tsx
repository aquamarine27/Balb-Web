import { useMessages } from '../../i18n';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Link } from 'react-router';
import { TestPage } from '../../pages/lazy';
import type { Test } from '../../types';
import { onIntent } from '../../utils/lazyWithPreload';
import styles from './Hero.module.css';

const AUTOPLAY = 6000;
const SWIPE = 60;
const EASE = [0.22, 1, 0.36, 1] as const;
const SOFT = [0.45, 0, 0.55, 1] as const;
const DURATION = 2;

// if image doesn`t load at HeroBanner
const PLACEHOLDER_HUES = [300, 350, 250];

const slide = {
  enter: (dir: number) => ({ opacity: 0, x: `${dir * 4}%`, scale: 1.06, zIndex: 1 }),
  center: { opacity: 1, x: '0%', scale: 1, zIndex: 1 },
  exit: (dir: number) => ({
    x: `${dir * -2}%`,
    scale: 1.06,
    zIndex: 0,
    transition: { duration: DURATION, ease: SOFT, zIndex: { duration: 0 } },
  }),
};


const blur = (px: number) => (window.matchMedia('(pointer: coarse)').matches ? {} : { filter: `blur(${px}px)` });

const word = {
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
    transition: { duration: 0.8, ease: SOFT },
  },
};

interface Props {
  tests: Test[];
  loading?: boolean;
}

export default function Hero({ tests, loading = false }: Props) {
  const { common, t } = useMessages();
  const [[index, direction], setSlide] = useState([0, 1]);
  const ref = useRef<HTMLElement>(null);
  const dragged = useRef(false);
  const test = tests[index];
  const ready = Boolean(test);

  // автопрокрутка на паузе, пока баннер за экраном
  useEffect(() => {
    const hero = ref.current;
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => hero.toggleAttribute('data-paused', !entry.isIntersecting));
    observer.observe(hero);
    return () => observer.disconnect();
  }, [ready]);

  const go = (next: number, dir = next > index ? 1 : -1) => {
    if (next === index) return;
    setSlide([(next + tests.length) % tests.length, dir]);
  };

  if (!test) return loading ? <div className={`${styles.hero} ${styles.loading}`} aria-hidden="true" /> : null;

  return (
    <MotionConfig reducedMotion="user">
      <section ref={ref} className={styles.hero} aria-roledescription={common.carousel} aria-label={common.featured} data-nav="var(--nav-on-accent)">
        <AnimatePresence initial={false} custom={direction}>
          <motion.article
            key={test.id}
            className={`${styles.slide} ${test.imageUrl ? '' : styles.placeholder}`}
            style={{ '--hue': PLACEHOLDER_HUES[index % PLACEHOLDER_HUES.length] } as CSSProperties}
            custom={direction}
            variants={slide}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: DURATION, ease: SOFT }}
            drag="x"
            onPointerDown={() => (dragged.current = false)}
            onDragStart={() => (dragged.current = true)}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragEnd={(_, { offset, velocity }) => {
              const swipe = offset.x + velocity.x * 0.2;
              if (swipe < -SWIPE) go(index + 1, 1);
              else if (swipe > SWIPE) go(index - 1, -1);
            }}
          >
            {test.imageUrl && (
              <motion.img
                className={styles.image}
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
              <Link
                to={`/tests/${test.id}`}
                className={styles.link}
                draggable={false}
                // после свайпа не открываем тест
                onClick={(e) => dragged.current && e.preventDefault()}
              >
              {test.title.split(' ').map((text, i) => (
                <span key={i}>
                  {i > 0 && ' '}
                  <motion.span className={styles.word} custom={i} variants={word}>
                    {text}
                  </motion.span>
                </span>
              ))}
              </Link>
            </h2>
          </motion.article>
        </AnimatePresence>

        <div className={styles.dots}>
          {tests.map((q, i) => (
            <button
              key={q.id}
              type="button"
              className={`${styles.dot} ${i === index ? styles.active : ''}`}
              aria-label={t('common.slide', { index: i + 1 })}
              aria-current={i === index}
              onClick={() => go(i)}
            >
              {i === index && (
                <span
                  className={styles.fill}
                  style={{ animationDuration: `${AUTOPLAY}ms` }}
                  onAnimationEnd={() => go(index + 1, 1)}
                />
              )}
            </button>
          ))}
        </div>
      </section>
    </MotionConfig>
  );
}
