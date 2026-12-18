import { Suspense, useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link, useLocation, useMatch, useNavigate, useSearchParams } from 'react-router'

import { useAuth } from '../../hooks/useAuth'
import { useLogoClick } from '../../hooks/useLogoClick'
import { useTheme } from '../../hooks/useTheme'
import { isAuthMode } from '../../constants'
import { Profile } from '../../pages/lazy'
import { lazyWithPreload, onIntent } from '../../utils/lazyWithPreload'
import Avatar from '../Avatar/Avatar'
import shared from '../../styles/Underline.module.css'
import styles from './Navbar.module.css'


const SearchModal = lazyWithPreload(() => import('../SearchModal/SearchModal'))
const AuthModal = lazyWithPreload(() => import('../AuthModal/AuthModal'))

const SHRINK_DISTANCE = 160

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

export default function NavBar({ profile }: { profile: boolean }) {
  const { theme, toggleTheme } = useTheme()
  const { user, loading } = useAuth()
  const onLogoClick = useLogoClick()
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const { hash, state } = useLocation()
  const resetLink = useMatch('/reset-password')
  const authParam = resetLink ? 'forgot' : params.get('auth')
  const guestOnly = authParam === 'login' || authParam === 'register'
  const authMode = isAuthMode(authParam) && !(guestOnly && (loading || user)) ? authParam : null
  const searchOpen = !resetLink && params.has('search')

  // логика для авториз юзера
  useEffect(() => {
    if (!guestOnly || loading || !user) return
    const next = new URLSearchParams(params)
    next.delete('auth')
    navigate({ search: next.toString(), hash }, { replace: true, state })
  }, [guestOnly, loading, user, params, navigate, hash, state])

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
      <div className={styles.bar} />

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
          !loading && <button type="button" className={`${styles.login} ${shared.underline}`} onClick={() => setAuthOpen(true)} {...onIntent(AuthModal.preload)} data-adaptive>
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
            resetToken={resetLink ? params.get('token')?.trim() ?? '' : undefined}
            onModeChange={(mode) => {
              if (resetLink) navigate('/?auth=forgot', { replace: true })
              else if (mode !== authMode) updateParams((p) => p.set('auth', mode))
            }}
          />
        </Suspense>
      )}
    </header>
  )
}
