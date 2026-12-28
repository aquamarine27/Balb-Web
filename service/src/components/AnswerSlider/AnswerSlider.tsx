import { useMessages } from '../../i18n';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';

import { EASE, ANSWER_THRESHOLDS } from '../../constants';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { demoValue } from './demoPath';
import type { ResponseScale } from '../../types';
import { buildDots, drawDots, spring, type Dot } from './dotField';
import styles from './AnswerSlider.module.css';

interface Props {
  scale?: Extract<ResponseScale, { mode: 'continuous' }>;
  value: number;
  onChange: (value: number) => void;
  demo?: boolean; // ползунок сам показывает варианты, пока его не тронут
}

const KNOB = 76;
const HALO = 6;
const INSET = KNOB / 2 + HALO;
const STEP = 0.1;
const MAX_DPR = 2;
const clamp = (v: number) => Math.min(1, Math.max(-1, v));
const labelIndex = (v: number) => ANSWER_THRESHOLDS.findIndex((max) => v <= max);
const LABEL_SHIFT = 14;
const labelMotion = {
  enter: (dir: number) => ({ opacity: 0, x: dir * LABEL_SHIFT, filter: 'blur(2px)' }),
  center: { opacity: 1, x: 0, filter: 'blur(0px)', transition: { duration: 0.5, ease: EASE } },
  exit: (dir: number) => ({ opacity: 0, x: -dir * LABEL_SHIFT, filter: 'blur(2px)', transition: { duration: 0.35, ease: EASE } }),
};


export default function AnswerSlider({ scale, value, onChange, demo = false }: Props) {
  const { ANSWER_LABELS, TEST_TEXTS } = useMessages();
  const fieldRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const anim = useRef({ pos: value, vel: 0, last: 0, target: value, dragging: false, frame: 0, dots: [] as Dot[], width: 0, height: 0, demo, demoStart: 0, demoFrom: value, demoIndex: labelIndex(value) });
  const [demoIndex, setDemoIndex] = useState(() => labelIndex(value));
  const kick = useRef<() => void>(() => {});

  useLayoutEffect(() => {
    const field = fieldRef.current;
    const canvas = canvasRef.current;
    const knob = knobRef.current;
    const ctx = canvas?.getContext('2d');
    if (!field || !canvas || !knob || !ctx) return;
    const a = anim.current;
    let colors = { dot: '', accent: '' };
    const readColors = () => {
      const style = getComputedStyle(field);
      colors = { dot: style.color, accent: style.caretColor };
    };

    let scale = 1;
    const render = (f = 1) => {
      const x = INSET + ((clamp(a.pos) + 1) / 2) * (a.width - INSET * 2);
      knob.style.transform = `translate(${(x - KNOB / 2) * scale}px, -50%)`;
      return drawDots(ctx, a.dots, x, a.height / 2, KNOB / 2 + HALO, colors.dot, colors.accent, f);
    };

    const tick = (now: number) => {
      const f = a.last ? Math.min(3, Math.max(0.25, (now - a.last) / 16.67)) : 1;
      a.last = now;
      if (a.demo) {
        a.demoStart ||= now;
        a.pos = a.target = demoValue(now - a.demoStart, a.demoFrom);
        a.vel = 0;
        const i = labelIndex(a.pos);
        if (i !== a.demoIndex) setDemoIndex((a.demoIndex = i));
      } else if (reducedMotion) {
        a.pos = a.target;
        a.vel = 0;
      } else {
        [a.pos, a.vel] = spring(a.pos, a.vel, a.target, 0.07, 0.74, f);
      }
      if (Math.abs(a.target - a.pos) < 1e-4 && Math.abs(a.vel) < 1e-4) {
        a.pos = a.target;
        a.vel = 0;
      }
      const dotsMoving = render(f);
      a.frame = a.demo || a.pos !== a.target || dotsMoving ? requestAnimationFrame(tick) : 0;
      if (!a.frame) a.last = 0;
    };
    kick.current = () => {
      if (!a.frame) a.frame = requestAnimationFrame(tick);
    };

    const resize = () => {
      const dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
      const { width, height } = field.getBoundingClientRect();
      scale = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
      a.width = width / scale;
      a.height = height / scale;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(canvas.width / a.width, 0, 0, canvas.height / a.height, 0, 0);
      a.dots = buildDots(a.width, a.height);
      readColors();
      render();
      kick.current();
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(field);
    const onTheme = () => {
      readColors();
      kick.current();
    };
    const theme = new MutationObserver(onTheme);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const system = matchMedia('(prefers-color-scheme: dark)');
    system.addEventListener('change', onTheme);
    return () => {
      observer.disconnect();
      theme.disconnect();
      system.removeEventListener('change', onTheme);
      cancelAnimationFrame(a.frame);
      a.frame = 0;
    };
  }, [reducedMotion]);

  useEffect(() => {
    const a = anim.current;
    a.demo = demo;
    a.demoStart = 0;
    a.demoFrom = a.pos;
    if (!demo) a.target = value;
    kick.current();
  }, [demo, value]);

  const valueAt = (clientX: number) => {
    const rect = fieldRef.current!.getBoundingClientRect();
    const inset = INSET * rect.width / anim.current.width;
    const v = ((clientX - rect.left - inset) / (rect.width - inset * 2)) * 2 - 1;
    return Math.round(clamp(v) * 100) / 100;
  };

  const onPointerDown = (e: PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    anim.current.dragging = true;
    onChange(valueAt(e.clientX));
    knobRef.current?.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
  };
  const onPointerMove = (e: PointerEvent) => anim.current.dragging && onChange(valueAt(e.clientX));
  const onPointerUp = () => {
    anim.current.dragging = false;
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const step = scale ? 0.01 : STEP;
    const keys: Record<string, number> = { ArrowLeft: -step, ArrowDown: -step, ArrowRight: step, ArrowUp: step };
    const from = demo ? anim.current.pos : value;
    if (e.key in keys) onChange(Math.round(clamp(from + keys[e.key]) * 100) / 100);
    else if (e.key === 'Home') onChange(-1);
    else if (e.key === 'End') onChange(1);
    else return;
    e.preventDefault();
  };

  const index = demo ? demoIndex : labelIndex(value);
  const label = ANSWER_LABELS[index] ?? '';
  const [shown, setShown] = useState({ index, dir: 1 });
  if (shown.index !== index) setShown({ index, dir: index > shown.index ? 1 : -1 });

  return (
    <div className={styles.slider}>
      {scale ? (
        <div className={styles.poles}
          aria-hidden="true"
        >
          <span>{scale.min_label}</span>
          <span>{scale.max_label}</span>
        </div>
      ) : (
        <div className={styles.label}
          aria-hidden="true"
        >
          <AnimatePresence
            initial={false}
            custom={shown.dir}
          >
            <motion.span
              key={label}
              custom={shown.dir}
              variants={labelMotion}
              initial="enter"
              animate="center"
              exit="exit"
            >
              {label}
            </motion.span>
          </AnimatePresence>
        </div>
      )}

      <div className={styles.field}
        ref={fieldRef}
        style={{ '--knob': `${KNOB / 16}rem` } as CSSProperties}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <canvas className={styles.canvas}
          ref={canvasRef}
          aria-hidden="true"
        />
        <div className={styles.knob}
          ref={knobRef}
          role="slider"
          tabIndex={0}
          aria-label={scale ? [TEST_TEXTS.answer, scale.min_label, scale.max_label].join(', ') : TEST_TEXTS.answer}
          aria-valuemin={-1}
          aria-valuemax={1}
          aria-valuenow={value}
          aria-valuetext={scale ? undefined : label}
          onKeyDown={onKeyDown}
        />
      </div>
    </div>
  );
}
