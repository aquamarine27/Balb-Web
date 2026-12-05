import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import { useLenis } from 'lenis/react'

import Footer from '../components/Footer/Footer'
import NavBar from '../components/NavBar/Navbar'
import styles from './MainLayout.module.css'

export default function MainLayout({ footer = true }: { footer?: boolean }) {
  const { pathname } = useLocation()
  const lenis = useLenis()
  
  useEffect(() => {
    if (lenis) lenis.scrollTo(0, { immediate: true })
    else window.scrollTo(0, 0)
  }, [pathname, lenis])

  return (
    <div className={styles.layout}>
      <NavBar />
      <main className={styles.main}>
        <Outlet />
      </main>
      {footer && (
        <div className={styles.footer}>
          <Footer />
        </div>
      )}
    </div>
  )
}
