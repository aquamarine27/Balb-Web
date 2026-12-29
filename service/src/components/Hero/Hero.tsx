import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react';
import { Link } from 'react-router';

import { useMessages } from '../../i18n';
import type { Test } from '../../types';
import { onIntent } from '../../utils/lazyWithPreload';

import { TestPage } from '../../pages/lazy';

import styles from './Hero.module.css';

interface Props {
  tests: Test[];
  loading?: boolean;
}

// Swipe thresholds (px)
const DRAG_DISTANCE = 8;
const SWIPE_DISTANCE = 48;
const FLICK_DISTANCE = 24;
const FLICK_MS = 220;

export default function Hero({ tests, loading = false }: Props) {
  const { common, t } = useMessages();
  const [activeId, setActiveId] = useState<number>();
  const heroRef = useRef<HTMLElement>(null);
  const gesture = useRef<{ id: number; x: number; y: number; time: number } | null>(null);
  const hasDragged = useRef(false);

  const index = Math.max(0, tests.findIndex((item) => item.id === activeId));
  const test = tests[index];
  const canRotate = tests.length > 1;

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || !canRotate) return;

    let isVisible = false;
    const updatePause = () => hero.toggleAttribute('data-paused', !isVisible || document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      updatePause();
    });
    observer.observe(hero);
    document.addEventListener('visibilitychange', updatePause);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', updatePause);
    };
  }, [canRotate]);

  function goToSlide(next: number) {
    if (next === index) return;
    const item = tests[(next + tests.length) % tests.length];
    setActiveId(item.id);
  }

  function handlePointerDown(event: PointerEvent<HTMLAnchorElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    hasDragged.current = false;
    if (!canRotate) return;

    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: PointerEvent<HTMLAnchorElement>) {
    const start = gesture.current;
    if (start?.id === event.pointerId && Math.abs(event.clientX - start.x) >= DRAG_DISTANCE) {
      hasDragged.current = true;
    }
  }

  function handlePointerUp(event: PointerEvent<HTMLAnchorElement>) {
    const start = gesture.current;
    if (!start || start.id !== event.pointerId) return;
    gesture.current = null;

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    const threshold = event.timeStamp - start.time < FLICK_MS ? FLICK_DISTANCE : SWIPE_DISTANCE;
    if (Math.abs(dx) < threshold || Math.abs(dx) <= Math.abs(dy)) return;

    hasDragged.current = true;
    goToSlide(index + (dx < 0 ? 1 : -1));
  }

  function handleTestClick(event: MouseEvent) {
    if (event.detail && hasDragged.current) event.preventDefault();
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
    <section className={styles.hero}
      ref={heroRef}
      aria-roledescription={common.carousel}
      aria-label={common.featured}
      data-nav="var(--nav-on-accent)"
    >
      {tests.map((item, i) => (
        <div className={styles.cover}
          key={item.id}
          data-active={i === index || undefined}
          aria-hidden="true"
        >
          {item.imageUrl && (
            <img className={styles.image}
              src={item.imageUrl}
              alt=""
              fetchPriority={i === index ? 'high' : 'low'}
            />
          )}
        </div>
      ))}
      <Link className={styles.link}
        to={`/tests/${test.id}`}
        draggable={false}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onLostPointerCapture={() => (gesture.current = null)}
        onClick={handleTestClick}
        {...onIntent(TestPage.preload)}
      >
        {tests.map((item, i) => (
          <h2 className={styles.title}
            key={item.id}
            aria-hidden={i !== index}
          >
            {item.title}
          </h2>
        ))}
      </Link>

      {canRotate && (
        <div className={styles.indicators}>
          {tests.map((item, i) => (
            <button className={styles.indicator}
              key={item.id}
              type="button"
              aria-label={t('common.slide', { index: i + 1 })}
              aria-current={i === index}
              onClick={() => goToSlide(i)}
            >
              <span className={styles.track}
                aria-hidden="true"
              >
                {i === index && (
                  <span className={styles.fill}
                    onAnimationEnd={() => goToSlide(index + 1)}
                  />
                )}
              </span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
