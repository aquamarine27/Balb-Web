import { useEffect, useState } from 'react';
import { animate } from 'motion/react';

import { useMediaQuery } from '../../../hooks/useMediaQuery';

import styles from '../TestPage.module.css';

export default function CardText({ text }: { text: string }) {
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [end, setEnd] = useState(0);

  const shouldSkipTyping = prefersReducedMotion || typeof Intl.Segmenter !== 'function';
  const isTyping = !shouldSkipTyping && end < text.length;

  useEffect(() => {
    if (shouldSkipTyping) return;
    const offsets = Array.from(new Intl.Segmenter().segment(text), ({ index }) => index);
    offsets.push(text.length);
    const typing = animate(0, offsets.length - 1, {
      duration: 1,
      ease: 'linear',
      onUpdate: (index) => setEnd(offsets[Math.floor(index)]),
    });
    return () => typing.stop();
  }, [text, shouldSkipTyping]);

  // Accessible typing (CardText)
  return (
    <p className={isTyping ? styles.typing : undefined}>
      <span>{text}</span>
      {isTyping && (
        <span aria-hidden="true">
          {text.slice(0, end)}
          <span style={{ visibility: 'hidden' }}>{text.slice(end)}</span>
        </span>
      )}
    </p>
  );
}
