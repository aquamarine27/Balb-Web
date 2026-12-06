import { lazy, type ComponentType } from 'react'

// React.lazy, который можно начать грузить заранее: по наведению, фокусу или касанию
export function lazyWithPreload<T extends ComponentType<any>>(load: () => Promise<{ default: T }>) {
  let pending: Promise<{ default: T }> | null = null
  const preload = () => (pending ??= load())
  return Object.assign(lazy(preload), { preload })
}
