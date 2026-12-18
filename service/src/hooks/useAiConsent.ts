import { useSyncExternalStore } from 'react'
import { STORAGE_KEYS } from '../constants'

const changeEvent = 'balb:ai-consent'

// хук для работы с переключателем AI ON
function subscribe(notify: () => void) {
  window.addEventListener('storage', notify)
  window.addEventListener(changeEvent, notify)
  return () => {
    window.removeEventListener('storage', notify)
    window.removeEventListener(changeEvent, notify)
  }
}

export function useAiConsent(userId?: string) {
  const key = userId ? `${STORAGE_KEYS.aiConsent}:${userId}` : null
  const enabled = useSyncExternalStore(subscribe, () => {
    try {
      return !!key && localStorage.getItem(key) === 'true'
    } catch {
      return false
    }
  })

  const setEnabled = (next: boolean) => {
    if (!key) return false
    try {
      if (next) localStorage.setItem(key, 'true')
      else localStorage.removeItem(key)
      window.dispatchEvent(new Event(changeEvent))
      return true
    } catch {
      return false
    }
  }

  return { enabled, setEnabled }
}
