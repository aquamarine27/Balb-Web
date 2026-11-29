import { useState } from 'react'
import { flushSync } from 'react-dom'

type Theme = 'light' | 'dark'

const STORAGE_KEY = 'theme'


function getInitialTheme(): Theme {
  const saved = document.documentElement.dataset.theme
  if (saved === 'light' || saved === 'dark') return saved
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme)

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'

    const apply = () => {
      document.documentElement.dataset.theme = next
      flushSync(() => setTheme(next))
    }

    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (document.startViewTransition && !reduceMotion) document.startViewTransition(apply)
    else apply()
  }

  return { theme, toggleTheme }
}
