import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import { useLenis } from 'lenis/react'

import Footer from '../components/Footer/Footer'
import NavBar from '../components/NavBar/Navbar'
import styles from './MainLayout.module.css'

export default function MainLayout() {
  const { pathname } = useLocation()
  const lenis = useLenis()

  // каждая новая страница скроллится наверх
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
      <div className={styles.footer}>
        <Footer />
      </div>
    </div>
  )
}
