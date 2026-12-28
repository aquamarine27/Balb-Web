import type { MouseEvent } from 'react';
import { useLocation } from 'react-router';
import { useLenis } from 'lenis/react';

interface ScrollOptions {
  duration?: number;
  easing?: (t: number) => number;
}

// Scroll timing (ms)
const SCROLL_END_TIMEOUT = 900;
const ELEMENT_CALLBACK_DELAY = 700;

export function useScrollToTop() {
  const lenis = useLenis();

  return (onDone?: () => void) => {
    if (window.scrollY < 2) return onDone?.();
    if (lenis) return lenis.scrollTo(0, { duration: 0.7, onComplete: () => onDone?.() });

    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (!onDone) return;

    const handleScrollEnd = () => {
      clearTimeout(fallback);
      onDone();
    };
    const fallback = setTimeout(() => {
      window.removeEventListener('scrollend', handleScrollEnd);
      onDone();
    }, SCROLL_END_TIMEOUT);
    window.addEventListener('scrollend', handleScrollEnd, { once: true });
  };
}

export function useScrollToElement() {
  const lenis = useLenis();

  return (element: HTMLElement, onDone?: () => void, gap = 1, { duration = 0.9, easing }: ScrollOptions = {}) => {
    const rootStyle = getComputedStyle(document.documentElement);
    const rem = parseFloat(rootStyle.fontSize);
    const navbar = parseFloat(rootStyle.getPropertyValue('--navbar-h-scrolled')) * rem;
    const targetStyle = getComputedStyle(element);
    const routeDrop = parseFloat(targetStyle.getPropertyValue('--navbar-route-drop')) || 0;
    const offset = -(navbar + (2 * routeDrop + gap) * rem);

    if (lenis) {
      const scrollMargin = parseFloat(targetStyle.scrollMarginTop) || 0;
      return lenis.scrollTo(element, { offset: offset + scrollMargin, duration, easing, onComplete: () => onDone?.() });
    }

    window.scrollTo({ top: element.getBoundingClientRect().top + window.scrollY + offset, behavior: 'smooth' });
    if (onDone) setTimeout(onDone, ELEMENT_CALLBACK_DELAY);
  };
}

export function useLogoClick() {
  const { pathname } = useLocation();
  const scrollToTop = useScrollToTop();

  return (event: MouseEvent) => {
    if (pathname !== '/') return;
    event.preventDefault();
    scrollToTop();
  };
}
