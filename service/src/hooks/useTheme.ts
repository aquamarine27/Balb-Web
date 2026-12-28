import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import { STORAGE_KEYS } from '../constants';

type Theme = 'light' | 'dark';

// Initial theme (useTheme)
function getInitialTheme(): Theme {
  const saved = document.documentElement.dataset.theme;
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const requestedTheme = useRef(theme);

  const selectTheme = (next: Theme) => {
    if (requestedTheme.current === next) return;
    requestedTheme.current = next;

    const applyTheme = () => {
      if (requestedTheme.current !== next) return;
      document.documentElement.dataset.theme = next;
      flushSync(() => setTheme(next));
    };

    try {
      localStorage.setItem(STORAGE_KEYS.theme, next);
    } catch {
      // Storage unavailable
    }

    const shouldReduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (document.startViewTransition && !shouldReduceMotion) {
      const root = document.documentElement;
      const transition = document.startViewTransition(() => {
        applyTheme();
        // Keep controls interactive
        root.style.viewTransitionName = 'none';
      });
      transition.ready
        .catch((error) => {
          if (error.name !== 'AbortError') throw error;
        })
        .finally(() => root.style.removeProperty('view-transition-name'));
    } else {
      applyTheme();
    }
  };

  const toggleTheme = () => selectTheme(requestedTheme.current === 'dark' ? 'light' : 'dark');

  return { theme, toggleTheme, selectTheme };
}
