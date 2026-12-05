import { useCallback, useRef, useState } from 'react'

// следит за высотой элемента, чтобы плавно анимировать обёртку под неё
export function useHeight<T extends HTMLElement>() {
  const [height, setHeight] = useState<number | 'auto'>('auto')
  const observer = useRef<ResizeObserver | null>(null)

  const ref = useCallback((node: T | null) => {
    observer.current?.disconnect()
    if (!node) return
    observer.current = new ResizeObserver(([entry]) => setHeight(entry.borderBoxSize[0].blockSize))
    observer.current.observe(node)
  }, [])

  return [ref, height] as const
}
