import { useEffect, useRef, useState } from 'react'

import { LANGUAGES } from '../../../constants'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { useTheme } from '../../../hooks/useTheme'
import ThemeButton from './ThemeButton'
import styles from '../Navbar.module.css'


// меню для мобильных телефон (включает в себя смену темы и смену языка)
export default function Preferences() {
  const mobile = useMediaQuery('(max-width: 640px)')
  const { theme, toggleTheme } = useTheme()
  const [language, setLanguage] = useState<(typeof LANGUAGES)[number]>(LANGUAGES[0])
  const [open, setOpen] = useState(false)
  const picker = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    if (document.activeElement === document.body) trigger.current?.focus({ preventScroll: true })
    const dismiss = (event: Event) => {
      if (!picker.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [open, mobile])

  const close = () => {
    setOpen(false)
    trigger.current?.focus({ preventScroll: true })
  }

  const themeButton = (
    <ThemeButton
      mobile={mobile}
      dark={theme === 'dark'}
      onToggle={toggleTheme}
    />
  )

  return (
    <>
      <div className={styles.language}
        ref={picker}
        onKeyDown={(e) => { if (open && e.key === 'Escape') close() }}
      >
        <button className={mobile ? styles.settings : styles.languageButton}
          ref={trigger}
          type="button"
          data-adaptive
          aria-label={mobile ? 'Settings' : `Language: ${language.name}`}
          aria-expanded={open}
          aria-controls="nav-preferences"
          onClick={(e) => {
            e.currentTarget.focus({ preventScroll: true })
            setOpen(!open)
          }}
        >
          {mobile ? (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M3 7h3m5 0h10M3 17h10m5 0h3" />
              <circle
                cx="8.5"
                cy="7"
                r="2.5"
              />
              <circle
                cx="15.5"
                cy="17"
                r="2.5"
              />
            </svg>
          ) : LANGUAGES.map((item) => (
            <span className={styles.languageLabel}
              key={item.code}
              aria-hidden={item.code !== language.code}
            >
              <span className={styles.flag}
                data-lang={item.code}
              />
              {item.label}
            </span>
          ))}
        </button>
        <div className={styles.languages}
          id="nav-preferences"
          role="group"
          aria-label={mobile ? 'Settings' : 'Language'}
          inert={!open}
          data-lenis-prevent
        >
          {mobile && themeButton}
          {LANGUAGES.map((item) => (
            <button
              type="button"
              key={item.code}
              lang={item.code}
              aria-pressed={item.code === language.code}
              onClick={() => {
                setLanguage(item)
                if (!mobile) close()
              }}
            >
              <span className={styles.flag}
                data-lang={item.code}
                aria-hidden="true"
              />
              {item.name}
              <svg className={styles.languageCheck}
                viewBox="0 0 20 20"
                aria-hidden="true"
              >
                <circle
                  cx="10"
                  cy="10"
                  r="10"
                  fill="var(--accent)"
                />
                <path
                  d="m6 10 2.7 2.7 5.3-5.4"
                  fill="none"
                  stroke="var(--nav-on-accent)"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          ))}
        </div>
      </div>
      {!mobile && themeButton}
    </>
  )
}
