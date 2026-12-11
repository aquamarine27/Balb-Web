import { Suspense, useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { Link, useSearchParams } from 'react-router'

import { useAuth } from '../../hooks/useAuth'
import { useLogoClick } from '../../hooks/useLogoClick'
import { useTheme } from '../../hooks/useTheme'
import { isAuthMode } from '../../constants'
import { Profile } from '../../pages/lazy'
import { lazyWithPreload, onIntent } from '../../utils/lazyWithPreload'
import Avatar from '../Avatar/Avatar'
import styles from './Navbar.module.css'


const SearchModal = lazyWithPreload(() => import('../SearchModal/SearchModal'))
const AuthModal = lazyWithPreload(() => import('../AuthModal/AuthModal'))

const SHRINK_DISTANCE = 160

// For New Year
const GARLAND_WIDTH = 960
const GARLAND_HEIGHT = 28
const GARLAND_POINTS = [
  [0, 7], [42, 13], [112, 24], [185, 16], [253, 3], [331, 12], [404, 26],
  [481, 21], [566, 4], [636, 10], [718, 25], [801, 20], [895, 5], [GARLAND_WIDTH, 13],
] as const
const GARLAND_WIRE = GARLAND_POINTS.slice(1).reduce((path, [x, y], index) => {
  const [previousX, previousY] = GARLAND_POINTS[index]
  const middle = (previousX + x) / 2
  return `${path} C${middle} ${previousY} ${middle} ${y} ${x} ${y}`
}, `M${GARLAND_POINTS[0].join(' ')}`)

function NewYearGarland() {
  const glassId = useId()

  return (
    <div className={styles.garland} aria-hidden="true">
      <svg
        className={styles.garlandWire}
        viewBox={`0 0 ${GARLAND_WIDTH} ${GARLAND_HEIGHT}`}
        preserveAspectRatio="none"
        focusable="false"
      >
        <defs>
          <radialGradient id={glassId} cx="39%" cy="37%" r="67%">
            <stop stopColor="#fffdf3" />
            <stop offset="52%" stopColor="#ffe7ad" />
            <stop offset="100%" stopColor="#e9a048" />
          </radialGradient>
        </defs>
        <path d={GARLAND_WIRE} vectorEffect="non-scaling-stroke" />
      </svg>
      {GARLAND_POINTS.slice(1, -1).map(([x, y]) => (
        <span
          key={x}
          className={styles.garlandBulb}
          style={{ left: `${x / GARLAND_WIDTH * 100}%`, top: `${y / GARLAND_HEIGHT * 100}%` }}
        >
          <svg viewBox="0 0 18 24" focusable="false">
            <path className={styles.bulbSocket} d="M7 1.5h4l.65 5.2h-5.3z" />
            <path className={styles.bulbSocketLine} d="M7 4.1h4" />
            <path
              className={styles.bulbGlass}
              fill={`url(#${glassId})`}
              d="M6.3 6.7h5.4c.18 2.8 3.4 4.3 3.4 8.3 0 3.7-2.7 6.15-6.1 6.15S2.9 18.7 2.9 15c0-4 3.22-5.5 3.4-8.3Z"
            />
            <path className={styles.bulbFilament} d="M7.5 10.1v3.35l1.5 1.6 1.5-1.6V10.1" />
            <path className={styles.bulbReflection} d="M5.2 14c.05-1.15.58-2.1 1.25-2.82" />
          </svg>
        </span>
      ))}
    </div>
  )
}

const SUN_RAYS = [
  'M12 5.5V3',
  'M16.6 7.4l1.76-1.76',
  'M18.5 12H21',
  'M16.6 16.6l1.76 1.76',
  'M12 18.5V21',
  'M7.4 16.6l-1.76 1.76',
  'M5.5 12H3',
  'M7.4 7.4L5.64 5.64',
]

export default function NavBar({ profile, newYear }: { profile: boolean; newYear: boolean }) {
  const { theme, toggleTheme } = useTheme()
  const { user, loading } = useAuth()
  const onLogoClick = useLogoClick()
  const [params, setParams] = useSearchParams()
  const authParam = params.get('auth')
  const authMode = isAuthMode(authParam) ? authParam : null
  const searchOpen = params.has('search')

  const [mounted, setMounted] = useState({ search: searchOpen, auth: authMode !== null })
  if ((searchOpen && !mounted.search) || (authMode && !mounted.auth)) {
    setMounted({ search: mounted.search || searchOpen, auth: mounted.auth || authMode !== null })
  }

  const updateParams = (change: (p: URLSearchParams) => void, push = false) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        change(next)
        return next
      },
      { replace: !push },
    )
  const setSearchOpen = (value: boolean) =>
    updateParams((p) => (value ? p.set('search', '') : p.delete('search')), value)
  const setAuthOpen = (value: boolean) =>
    updateParams((p) => (value ? p.set('auth', 'login') : p.delete('auth')), value)
  const ref = useRef<HTMLElement>(null)

  
  useEffect(() => {
    let frame = 0
    const check = () => {
      frame = 0
      const p = Math.min(window.scrollY / SHRINK_DISTANCE, 1)
      ref.current?.style.setProperty('--shrink', (p * p * (3 - 2 * p)).toFixed(3))
      ref.current?.querySelectorAll<HTMLElement>('[data-adaptive]').forEach((el) => {
        const r = el.getBoundingClientRect()
        const below = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2)
        const color = below.map((node) => node.closest<HTMLElement>('[data-nav]')?.dataset.nav).find(Boolean)
        if (color) el.style.setProperty('--nav-color', color)
        else el.style.removeProperty('--nav-color')
      })
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(check)
    }

    check()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    const id = setInterval(schedule, 500)
    return () => {
      cancelAnimationFrame(frame)
      clearInterval(id)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])

  return (
    <header ref={ref} className={styles.navbar} data-profile={profile || undefined}>
      <div className={styles.bar}>
        {/* For New Year */}
        {newYear && <NewYearGarland />}
      </div>

      <Link to="/" className={styles.logo} onClick={onLogoClick} data-adaptive>
        Balb
      </Link>

      <div className={styles.actions}>
        <button
          type="button"
          className={`${styles.iconButton} ${styles.search}`}
          aria-label="Search"
          onClick={() => setSearchOpen(true)}
          {...onIntent(SearchModal.preload)}
        >
          <span className={`${styles.icon} ${styles.searchIcon}`} />
        </button>

        <button
          type="button"
          className={`${styles.iconButton} ${styles.theme}`}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          onClick={toggleTheme}
          data-adaptive
        >
          <svg className={styles.themeIcon} viewBox="0 0 24 24" aria-hidden="true">
            <path className={styles.moon} pathLength={1} d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            <circle className={styles.sunCore} pathLength={1} cx="12" cy="12" r="4" />
            {SUN_RAYS.map((d, i) => (
              <path key={d} className={styles.ray} pathLength={1} d={d} style={{ '--i': i } as CSSProperties} />
            ))}
          </svg>
        </button>

        {user ? (
          <Link to="/profile" className={styles.avatar} aria-label="Profile" draggable={false} {...onIntent(Profile.preload)}>
            <Avatar index={user.avatarIndex} backgroundIndex={user.backgroundIndex} />
          </Link>
        ) : (
          !loading && <button type="button" className={styles.login} onClick={() => setAuthOpen(true)} {...onIntent(AuthModal.preload)} data-adaptive>
            Login
          </button>
        )}
      </div>

      {mounted.search && (
        <Suspense>
          <SearchModal
            open={searchOpen}
            onClose={() => setSearchOpen(false)}
            initialQuery={params.get('search') ?? ''}
            onQueryChange={(q) => updateParams((p) => p.set('search', q))}
          />
        </Suspense>
      )}
      {mounted.auth && (
        <Suspense>
          <AuthModal
            open={authMode !== null}
            onClose={() => setAuthOpen(false)}
            initialMode={authMode ?? 'login'}
            onModeChange={(m) => updateParams((p) => p.set('auth', m))}
          />
        </Suspense>
      )}
    </header>
  )
}
