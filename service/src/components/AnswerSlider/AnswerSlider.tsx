import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';

import { useMessages } from '../../i18n';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { ANSWER_THRESHOLDS, EASE } from '../../constants';
import type { ResponseScale } from '../../types';

import { demoValue } from './demoPath';
import { buildDots, drawDots, spring, type Dot } from './dotField';

import styles from './AnswerSlider.module.css';

interface Props {
  scale?: Extract<ResponseScale, { mode: 'continuous' }>;
  value: number;
  onChange: (value: number) => void;
  demo?: boolean;
}

// Slider geometry
const BASE_FONT_SIZE = 16;
const KNOB = 76;
const HALO = 6;
const INSET = KNOB / 2 + HALO;
const MAX_DPR = 2;

// Keyboard steps
const DEFAULT_STEP = 0.1;
const SCALE_STEP = 0.01;

// Knob animation
const FRAME_MS = 16.67;
const STIFFNESS = 0.07;
const DAMPING = 0.74;
const REST_THRESHOLD = 1e-4;
const LABEL_SHIFT = 14;

const clamp = (v: number) => Math.min(1, Math.max(-1, v));
const labelIndex = (v: number) => ANSWER_THRESHOLDS.findIndex((max) => v <= max);
const roundAnswer = (value: number) => Math.round(clamp(value) * 100) / 100;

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
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const animationRef = useRef({
    position: value,
    velocity: 0,
    last: 0,
    target: value,
    isDragging: false,
    frame: 0,
    dots: [] as Dot[],
    width: 0,
    height: 0,
    demo,
    demoStart: 0,
    demoFrom: value,
    demoIndex: labelIndex(value),
  });
  const [demoIndex, setDemoIndex] = useState(() => labelIndex(value));
  const requestFrameRef = useRef<() => void>(() => {});

  const index = demo ? demoIndex : labelIndex(value);
  const [shown, setShown] = useState({ index, dir: 1 });

  const label = ANSWER_LABELS[index] ?? '';
  const sliderLabel = scale ? [TEST_TEXTS.answer, scale.min_label, scale.max_label].join(', ') : TEST_TEXTS.answer;

  if (shown.index !== index) setShown({ index, dir: index > shown.index ? 1 : -1 });

  useLayoutEffect(() => {
    const field = fieldRef.current;
    const canvas = canvasRef.current;
    const knob = knobRef.current;
    const ctx = canvas?.getContext('2d');
    if (!field || !canvas || !knob || !ctx) return;

    const animation = animationRef.current;
    let colors = { dot: '', accent: '' };

    const readColors = () => {
      const style = getComputedStyle(field);
      colors = { dot: style.color, accent: style.caretColor };
    };

    let layoutScale = 1;
    const render = (frameDelta = 1) => {
      const x = INSET + ((clamp(animation.position) + 1) / 2) * (animation.width - INSET * 2);
      knob.style.transform = `translate(${(x - KNOB / 2) * layoutScale}px, -50%)`;
      return drawDots(ctx, animation.dots, x, animation.height / 2, INSET, colors.dot, colors.accent, frameDelta);
    };

    const tick = (now: number) => {
      const frameDelta = animation.last ? Math.min(3, Math.max(0.25, (now - animation.last) / FRAME_MS)) : 1;
      animation.last = now;
      if (animation.demo) {
        animation.demoStart ||= now;
        animation.position = animation.target = demoValue(now - animation.demoStart, animation.demoFrom);
        animation.velocity = 0;
        const nextIndex = labelIndex(animation.position);
        if (nextIndex !== animation.demoIndex) {
          animation.demoIndex = nextIndex;
          setDemoIndex(nextIndex);
        }
      } else if (prefersReducedMotion) {
        animation.position = animation.target;
        animation.velocity = 0;
      } else {
        [animation.position, animation.velocity] = spring(
          animation.position, animation.velocity, animation.target, STIFFNESS, DAMPING, frameDelta,
        );
      }

      const isAtRest = Math.abs(animation.target - animation.position) < REST_THRESHOLD
        && Math.abs(animation.velocity) < REST_THRESHOLD;
      if (isAtRest) {
        animation.position = animation.target;
        animation.velocity = 0;
      }

      const areDotsMoving = render(frameDelta);
      const shouldAnimate = animation.demo || animation.position !== animation.target || areDotsMoving;
      animation.frame = shouldAnimate ? requestAnimationFrame(tick) : 0;
      if (!animation.frame) animation.last = 0;
    };

    requestFrameRef.current = () => {
      if (!animation.frame) animation.frame = requestAnimationFrame(tick);
    };

    const handleResize = () => {
      const dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
      const { width, height } = field.getBoundingClientRect();
      layoutScale = parseFloat(getComputedStyle(document.documentElement).fontSize) / BASE_FONT_SIZE;
      animation.width = width / layoutScale;
      animation.height = height / layoutScale;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(canvas.width / animation.width, 0, 0, canvas.height / animation.height, 0, 0);
      animation.dots = buildDots(animation.width, animation.height);
      readColors();
      render();
      requestFrameRef.current();
    };

    handleResize();
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(field);

    const handleThemeChange = () => {
      readColors();
      requestFrameRef.current();
    };

    const themeObserver = new MutationObserver(handleThemeChange);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const systemTheme = matchMedia('(prefers-color-scheme: dark)');
    systemTheme.addEventListener('change', handleThemeChange);

    return () => {
      resizeObserver.disconnect();
      themeObserver.disconnect();
      systemTheme.removeEventListener('change', handleThemeChange);
      cancelAnimationFrame(animation.frame);
      animation.frame = 0;
    };
  }, [prefersReducedMotion]);

  useEffect(() => {
    const animation = animationRef.current;
    animation.demo = demo;
    animation.demoStart = 0;
    animation.demoFrom = animation.position;
    if (!demo) animation.target = value;
    requestFrameRef.current();
  }, [demo, value]);

  const valueAt = (clientX: number) => {
    const rect = fieldRef.current!.getBoundingClientRect();
    const inset = INSET * rect.width / animationRef.current.width;
    const v = ((clientX - rect.left - inset) / (rect.width - inset * 2)) * 2 - 1;
    return roundAnswer(v);
  };

  const handlePointerDown = (e: PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    animationRef.current.isDragging = true;
    onChange(valueAt(e.clientX));
    knobRef.current?.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
  };

  const handlePointerMove = (e: PointerEvent) => {
    if (animationRef.current.isDragging) onChange(valueAt(e.clientX));
  };

  const handlePointerUp = () => {
    animationRef.current.isDragging = false;
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    const step = scale ? SCALE_STEP : DEFAULT_STEP;
    const keys: Record<string, number> = { ArrowLeft: -step, ArrowDown: -step, ArrowRight: step, ArrowUp: step };
    const from = demo ? animationRef.current.position : value;
    if (e.key in keys) onChange(roundAnswer(from + keys[e.key]));
    else if (e.key === 'Home') onChange(-1);
    else if (e.key === 'End') onChange(1);
    else return;
    e.preventDefault();
  };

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
        style={{ '--knob': `${KNOB / BASE_FONT_SIZE}rem` } as CSSProperties}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <canvas className={styles.canvas}
          ref={canvasRef}
          aria-hidden="true"
        />
        <div className={styles.knob}
          ref={knobRef}
          role="slider"
          tabIndex={0}
          aria-label={sliderLabel}
          aria-valuemin={-1}
          aria-valuemax={1}
          aria-valuenow={value}
          aria-valuetext={scale ? undefined : label}
          onKeyDown={handleKeyDown}
        />
      </div>
    </div>
  );
}
