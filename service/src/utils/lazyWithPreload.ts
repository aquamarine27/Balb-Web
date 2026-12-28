import { lazy, type ComponentType } from 'react';

// Page preload (Router)
export function lazyWithPreload<T extends ComponentType<any>>(load: () => Promise<{ default: T }>) {
  let pending: Promise<{ default: T }> | null = null;

  const preload = () => (pending ??= load());

  return Object.assign(lazy(preload), { preload });
}

// Navigation intent (Links)
export const onIntent = (preload: () => unknown) => ({
  onPointerEnter: preload,
  onFocus: preload,
  onTouchStart: preload,
});
