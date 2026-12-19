import { useEffect, useRef, useState } from 'react';

import Typed from './Typed';
import { useTyping } from './useTyping';
import styles from '../AuthModal.module.css';

interface Props {
  children: string;
  phrases: string[];
  auto?: boolean;
  onClick?: () => void;
}

export default function TextLink({ children, phrases, auto = false, onClick }: Props) {
  const ref = useRef<HTMLButtonElement>(null);
  const [active, setActive] = useState(false);
  const [index, setIndex] = useState(0);
  const sequence = auto ? [children, ...phrases] : phrases;
  const target = auto || active ? sequence[index % sequence.length] : children;
  const text = useTyping(target, children);

  useEffect(() => {
    if (text !== target) return;
    if (!auto && !active) {
      if (ref.current) ref.current.style.width = '';
      return;
    }
    const id = setTimeout(() => setIndex((i) => (i + 1) % sequence.length), auto ? 6000 : 2000);
    return () => clearTimeout(id);
  }, [text, target, active, auto, sequence.length]);

  const on = () => {
    if (auto) return;
    if (ref.current) ref.current.style.width = `${ref.current.offsetWidth}px`;
    setIndex(0);
    setActive(true);
  };
  const off = () => setActive(false);

  return (
    <button
      ref={ref}
      type="button"
      className={styles.link}
      aria-label={children}
      onClick={onClick}
      onPointerEnter={(e) => e.pointerType === 'mouse' && on()}
      onPointerLeave={off}
      onFocus={on}
      onBlur={off}
    >
      <Typed text={text} caret={(active && !auto) || text !== target} />
    </button>
  );
}
