import { useEffect, useRef, useState } from 'react';

import { SLIDER_DEMO } from '../constants';
import { useMediaQuery } from './useMediaQuery';

// Practice slider (TestPage)
export function useSliderDemo(isEnabled: boolean) {
  const shouldReduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [isIdle, setIsIdle] = useState(true);
  const timer = useRef(0);

  const isActive = isEnabled && isIdle && !shouldReduceMotion;

  useEffect(() => () => clearTimeout(timer.current), []);

  const pause = () => {
    setIsIdle(false);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setIsIdle(true), SLIDER_DEMO.restartAfter);
  };

  return { active: isActive, pause };
}
