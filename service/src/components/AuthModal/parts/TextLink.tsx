import { useEffect, useRef, useState } from 'react';

import { useTyping } from './useTyping';

import Typed from './Typed';

import styles from '../AuthModal.module.css';

// Phrase delays (ms)
const AUTO_DELAY = 6000;
const HOVER_DELAY = 2000;

interface Props {
  children: string;
  phrases: string[];
  auto?: boolean;
  onClick?: () => void;
}

export default function TextLink({ children, phrases, auto = false, onClick }: Props) {
  const ref = useRef<HTMLButtonElement>(null);
  const [isActive, setIsActive] = useState(false);
  const [index, setIndex] = useState(0);

  const sequence = auto ? [children, ...phrases] : phrases;
  const target = auto || isActive ? sequence[index % sequence.length] : children;
  const text = useTyping(target, children);

  const showCaret = (isActive && !auto) || text !== target;

  useEffect(() => {
    if (text !== target) return;
    if (!auto && !isActive) {
      if (ref.current) ref.current.style.width = '';
      return;
    }
    const id = setTimeout(() => setIndex((i) => (i + 1) % sequence.length), auto ? AUTO_DELAY : HOVER_DELAY);
    return () => clearTimeout(id);
  }, [text, target, isActive, auto, sequence.length]);

  const handleActivate = () => {
    if (auto) return;
    if (ref.current) ref.current.style.width = `${ref.current.offsetWidth}px`;
    setIndex(0);
    setIsActive(true);
  };

  const handleDeactivate = () => setIsActive(false);

  return (
    <button className={styles.link}
      ref={ref}
      type="button"
      aria-label={children}
      onClick={onClick}
      onPointerEnter={(e) => e.pointerType === 'mouse' && handleActivate()}
      onPointerLeave={handleDeactivate}
      onFocus={handleActivate}
      onBlur={handleDeactivate}
    >
      <Typed text={text} caret={showCaret} />
    </button>
  );
}
