import type { MouseEvent } from 'react';
import { useLocation } from 'react-router';
import { useLenis } from 'lenis/react';


export function useScrollToTop() {
  const lenis = useLenis();

  return (onDone?: () => void) => {
    if (window.scrollY < 2) return onDone?.();
    if (lenis) return lenis.scrollTo(0, { duration: 0.7, onComplete: () => onDone?.() });

    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (!onDone) return;
    const done = () => {
      clearTimeout(fallback);
      onDone();
    };
    const fallback = setTimeout(() => {
      window.removeEventListener('scrollend', done);
      onDone();
    }, 900);
    window.addEventListener('scrollend', done, { once: true });
  };
}


interface ScrollOptions {
  duration?: number;
  easing?: (t: number) => number;
}

export function useScrollToElement() {
  const lenis = useLenis();

  return (el: HTMLElement, onDone?: () => void, gap = 1, { duration = 0.9, easing }: ScrollOptions = {}) => {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const navbar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--navbar-h-scrolled')) * rem;
    const targetStyle = getComputedStyle(el);
    const routeDrop = parseFloat(targetStyle.getPropertyValue('--navbar-route-drop')) || 0;
    const offset = -(navbar + (2 * routeDrop + gap) * rem);
    if (lenis) {
      const scrollMargin = parseFloat(targetStyle.scrollMarginTop) || 0;
      return lenis.scrollTo(el, { offset: offset + scrollMargin, duration, easing, onComplete: () => onDone?.() });
    }
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior: 'smooth' });
    if (onDone) setTimeout(onDone, 700);
  };
}

export function useLogoClick() {
  const { pathname } = useLocation();
  const scrollToTop = useScrollToTop();

  return (e: MouseEvent) => {
    if (pathname !== '/') return;
    e.preventDefault();
    scrollToTop();
  };
}
