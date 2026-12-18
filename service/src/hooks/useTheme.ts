import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'

import { STORAGE_KEYS } from '../constants'

type Theme = 'light' | 'dark'


// хук который устанавливает тему
function getInitialTheme(): Theme {
  const saved = document.documentElement.dataset.theme
  if (saved === 'light' || saved === 'dark') return saved
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme)
  const requested = useRef(theme)

  const toggleTheme = () => {
    const next = requested.current === 'dark' ? 'light' : 'dark'
    requested.current = next

    const apply = () => {
      if (requested.current !== next) return
      document.documentElement.dataset.theme = next
      flushSync(() => setTheme(next))
    }

    try {
      localStorage.setItem(STORAGE_KEYS.theme, next)
    } catch {
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (document.startViewTransition && !reduceMotion) {
      document.startViewTransition(apply).ready.catch((error) => {
        if (error.name !== 'AbortError') throw error
      })
    } else apply()
  }

  return { theme, toggleTheme }
}
