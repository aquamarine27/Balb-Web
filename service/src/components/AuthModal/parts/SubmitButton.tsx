import { useEffect, useRef, type ReactNode } from 'react';

import styles from '../AuthModal.module.css';

// Cursor tracking (SubmitButton)
const FOLLOW_FACTOR = 0.12;
const REST_DISTANCE = 0.5;

export default function SubmitButton({ children, pending = false }: { children: ReactNode; pending?: boolean }) {
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const button = ref.current;
    if (!button) return;
    let x = 0;
    let y = 0;
    let targetX = 0;
    let targetY = 0;
    let frame = 0;

    const tick = () => {
      x += (targetX - x) * FOLLOW_FACTOR;
      y += (targetY - y) * FOLLOW_FACTOR;
      button.style.setProperty('--x', `${x}px`);
      button.style.setProperty('--y', `${y}px`);
      const distance = Math.abs(targetX - x) + Math.abs(targetY - y);
      frame = distance > REST_DISTANCE ? requestAnimationFrame(tick) : 0;
    };

    const setTarget = (e: PointerEvent) => {
      const rect = button.getBoundingClientRect();
      targetX = e.clientX - rect.left;
      targetY = e.clientY - rect.top;
    };

    const handlePointerEnter = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      setTarget(e);
      x = targetX;
      y = targetY;
      tick();
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      setTarget(e);
      if (!frame) frame = requestAnimationFrame(tick);
    };

    button.addEventListener('pointerenter', handlePointerEnter);
    button.addEventListener('pointermove', handlePointerMove);
    return () => {
      button.removeEventListener('pointerenter', handlePointerEnter);
      button.removeEventListener('pointermove', handlePointerMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <button className={styles.submit}
      ref={ref}
      type="submit"
      disabled={pending}
      aria-busy={pending}
    >
      {children}
    </button>
  );
}
