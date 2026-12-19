import { useEffect, useRef, useState } from 'react';

export function useTyping(target: string, initial: string, speed = 65) {
  const [text, setText] = useState(initial);
  const wasDeleting = useRef(false);

  useEffect(() => {
    if (text === target) return;
    const deleting = !target.startsWith(text);
    const delay = deleting ? speed * 0.55 : wasDeleting.current ? 300 : speed;
    const id = setTimeout(() => {
      wasDeleting.current = deleting;
      setText(deleting ? text.slice(0, -1) : target.slice(0, text.length + 1));
    }, delay);
    return () => clearTimeout(id);
  }, [text, target, speed]);

  return text;
}
