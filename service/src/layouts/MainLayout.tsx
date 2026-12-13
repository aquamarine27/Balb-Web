import { Suspense, useEffect, useState } from 'react'
import { Outlet, useLocation, useMatch } from 'react-router'
import { useLenis } from 'lenis/react'

import CookieNotice from '../components/CookieNotice/CookieNotice'
import Footer from '../components/Footer/Footer'
import NavBar from '../components/NavBar/Navbar'
import type { ShowFooter } from '../hooks/useShowFooter'
import { useSeason } from '../seasonal'
import styles from './MainLayout.module.css'

export default function MainLayout() {
  const { pathname } = useLocation()
  const profile = Boolean(useMatch('/profile'))
  const terms = Boolean(useMatch('/terms'))
  const test = Boolean(useMatch('/tests/:id'))
  const lenis = useLenis()
  const [forced, setForced] = useState(false)

  // For New Year Context 
  const season = useSeason()
  const newYear = season === 'new-year'
  
  useEffect(() => {
    if (lenis) lenis.scrollTo(0, { immediate: true })
    else window.scrollTo(0, 0)
  }, [pathname, lenis])

  return (
    <div className={styles.layout} data-profile={profile || undefined} data-terms={terms || undefined} data-season={season ?? undefined}>
      <NavBar profile={profile} newYear={newYear} />
      <main className={styles.main}>
        <Suspense>
          <Outlet context={setForced satisfies ShowFooter} />
        </Suspense>
      </main>
      {(forced || (!profile && !test)) && (
        <div className={styles.footer}>
          <Footer />
        </div>
      )}
      <CookieNotice />
    </div>
  )
}
