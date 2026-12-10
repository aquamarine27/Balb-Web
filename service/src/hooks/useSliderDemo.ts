import { useEffect, useRef, useState } from 'react'

import { SLIDER_DEMO } from '../constants'
import { useMediaQuery } from './useMediaQuery'

// демо ползунка на вступлении: замирает от касания и возвращается, если пользовател не трогает
export function useSliderDemo(enabled: boolean) {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const [idle, setIdle] = useState(true)
  const timer = useRef(0)

  useEffect(() => () => clearTimeout(timer.current), [])

  const pause = () => {
    setIdle(false)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setIdle(true), SLIDER_DEMO.restartAfter)
  }

  return { active: enabled && idle && !reducedMotion, pause }
}
