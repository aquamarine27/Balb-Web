import { lazy, type ComponentType } from 'react';

// React.lazy, главная фишка в том что он загружает сразу заранее странички
export function lazyWithPreload<T extends ComponentType<any>>(load: () => Promise<{ default: T }>) {
  let pending: Promise<{ default: T }> | null = null;
  const preload = () => (pending ??= load());
  return Object.assign(lazy(preload), { preload });
}

// обработчики, пример: «человек собирается нажать»: код подтягивается до клика
export const onIntent = (preload: () => unknown) => ({ onPointerEnter: preload, onFocus: preload, onTouchStart: preload });
