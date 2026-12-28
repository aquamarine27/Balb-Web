import { useEffect, useRef, useState } from 'react';

// Typing delays (ms)
const TYPING_DELAY = 65;
const PAUSE_AFTER_DELETE = 300;
const DELETE_SPEED_FACTOR = 0.55;

export function useTyping(target: string, initial: string, speed = TYPING_DELAY) {
  const [text, setText] = useState(initial);
  const wasDeleting = useRef(false);

  useEffect(() => {
    if (text === target) return;
    const isDeleting = !target.startsWith(text);
    const delay = isDeleting ? speed * DELETE_SPEED_FACTOR : wasDeleting.current ? PAUSE_AFTER_DELETE : speed;
    const timeoutId = setTimeout(() => {
      wasDeleting.current = isDeleting;
      setText(isDeleting ? text.slice(0, -1) : target.slice(0, text.length + 1));
    }, delay);
    return () => clearTimeout(timeoutId);
  }, [text, target, speed]);

  return text;
}
