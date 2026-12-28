import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { motion, useMotionValue, useTransform } from 'motion/react';

import { useSize } from '../../../hooks/useSize';
import { useMessages } from '../../../i18n';
import type { ApiEducationCard } from '../../../types';

import styles from '../TestResult.module.css';

interface Props {
  cards: ApiEducationCard[];
}

// Carousel controls (TestResult)
const DRAG_THRESHOLD = 0.15;

export default function EducationSlider({ cards }: Props) {
  const { TEST_TEXTS, common } = useMessages();
  const trackRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number; index: number } | null>(null);
  const target = useRef<number | null>(null);
  const [measureRef, size] = useSize<HTMLDivElement>();
  const [index, setIndex] = useState(0);
  const scrollPosition = useMotionValue(0);
  const fillOffset = useTransform(scrollPosition, (value) => {
    const progress = Math.min(1, Math.max(0, (value + 1) / cards.length));
    return `${(progress - 1) * 100}%`;
  });

  const last = cards.length - 1;
  const active = Math.min(index, last);
  const title = cards[active].title?.trim() || TEST_TEXTS.cardTitle;

  function goToSlide(next: number) {
    const track = trackRef.current;
    if (!track || next < 0 || next > last) return;
    target.current = next;
    setIndex(next);
    track.scrollTo({ left: next * track.clientWidth });
  }

  function handleScroll() {
    const track = trackRef.current;
    if (!track?.clientWidth) return;
    const offset = track.scrollLeft / track.clientWidth;
    scrollPosition.set(offset);
    if (drag.current) return;
    if (target.current !== null) {
      if (Math.abs(track.scrollLeft - target.current * track.clientWidth) > 1) return;
      target.current = null;
    }
    const next = Math.round(offset);
    if (next !== active && next >= 0 && next <= last) setIndex(next);
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    target.current = null;
    if (event.pointerType !== 'mouse' || event.button !== 0 || event.shiftKey) return;
    event.preventDefault();
    const track = event.currentTarget;
    track.setPointerCapture(event.pointerId);
    track.dataset.dragging = 'true';
    drag.current = { x: event.clientX, left: track.scrollLeft, index: active };
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (!start || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    event.currentTarget.scrollLeft = start.left + start.x - event.clientX;
  }

  function handlePointerEnd(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (!start) return;
    const track = event.currentTarget;
    const distance = (track.scrollLeft - start.left) / track.clientWidth;
    const step = Math.abs(distance) >= DRAG_THRESHOLD ? Math.sign(distance) : 0;
    drag.current = null;
    delete track.dataset.dragging;
    goToSlide(Math.max(0, Math.min(last, start.index + step)));
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    const keys: Record<string, number> = { ArrowLeft: active - 1, ArrowRight: active + 1, Home: 0, End: last };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    goToSlide(keys[event.key]);
  }

  if (!last) {
    return (
      <section className={styles.education}>
        <h2>{title}</h2>
        <p>{cards[0].text}</p>
      </section>
    );
  }

  return (
    <section className={styles.education}
      aria-label={TEST_TEXTS.insights}
      aria-roledescription={common.carousel}
      onKeyDown={handleKeyDown}
    >
      <div className={styles.slideControls}>
        <span className={styles.slideCount}
          role="status"
          aria-atomic="true"
          aria-label={`${active + 1} / ${cards.length} · ${title}`}
        >
          <strong>{active + 1}</strong> / {cards.length}
        </span>
        <div className={styles.slideProgress}>
          <span className={styles.progressRail}
            aria-hidden="true"
          >
            <motion.span style={{ x: fillOffset }} />
          </span>
          <input
            type="range"
            min={1}
            max={cards.length}
            value={active + 1}
            aria-label={TEST_TEXTS.insights}
            aria-valuetext={`${active + 1} / ${cards.length} · ${title}`}
            onChange={(event) => goToSlide(event.currentTarget.valueAsNumber - 1)}
          />
        </div>
        {[-1, 1].map((direction) => (
          <button className={styles.slideArrow}
            key={direction}
            type="button"
            aria-label={direction < 0 ? TEST_TEXTS.previousInsight : TEST_TEXTS.nextInsight}
            aria-disabled={direction < 0 ? active === 0 : active === last}
            onClick={() => goToSlide(active + direction)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 12h14m-6-6 6 6-6 6" />
            </svg>
          </button>
        ))}
      </div>
      <div className={styles.slides}
        ref={trackRef}
        style={{ height: size?.height }}
        onScroll={handleScroll}
        onWheel={() => { target.current = null; }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onLostPointerCapture={handlePointerEnd}
        tabIndex={-1}
      >
        {cards.map((card, position) => (
          <div className={styles.slide}
            key={card.key}
            ref={position === active ? measureRef : undefined}
            aria-hidden={position !== active}
          >
            <h2>{card.title?.trim() || TEST_TEXTS.cardTitle}</h2>
            <p>{card.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
