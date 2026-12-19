import { useCallback, useRef, useState } from 'react';

export interface Size {
  width: number;
  height: number;
}

// следит за размером элемента, чтобы плавно анимировать обёртку под него
export function useSize<T extends HTMLElement>() {
  const [size, setSize] = useState<Size | null>(null);
  const observer = useRef<ResizeObserver | null>(null);

  const ref = useCallback((node: T | null) => {
    observer.current?.disconnect();
    if (!node) return;
    observer.current = new ResizeObserver(([entry]) => {
      const box = entry.borderBoxSize[0];
      setSize({ width: box.inlineSize, height: box.blockSize });
    });
    observer.current.observe(node);
  }, []);

  return [ref, size] as const;
}
