import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import { useLenis } from 'lenis/react'

import CookieNotice from '../components/CookieNotice/CookieNotice'
import Footer from '../components/Footer/Footer'
import NavBar from '../components/NavBar/Navbar'
import type { ShowFooter } from '../hooks/useShowFooter'
import styles from './MainLayout.module.css'

export default function MainLayout({ footer = true }: { footer?: boolean }) {
  const { pathname } = useLocation()
  const lenis = useLenis()
  const [forced, setForced] = useState(false)
  
  useEffect(() => {
    if (lenis) lenis.scrollTo(0, { immediate: true })
    else window.scrollTo(0, 0)
  }, [pathname, lenis])

  return (
    <div className={styles.layout}>
      <NavBar />
      <main className={styles.main}>
        <Outlet context={setForced satisfies ShowFooter} />
      </main>
      {(footer || forced) && (
        <div className={styles.footer}>
          <Footer />
        </div>
      )}
      <CookieNotice />
    </div>
  )
}
