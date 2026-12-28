import { Suspense, useEffect, useState } from 'react';
import { Outlet, useLocation, useMatch } from 'react-router';
import { useLenis } from 'lenis/react';

import { useSeason } from '../seasonal';

import CookieNotice from '../components/CookieNotice/CookieNotice';
import Footer from '../components/Footer/Footer';
import NavBar from '../components/NavBar/Navbar';

import styles from './MainLayout.module.css';

export default function MainLayout() {
  const { pathname } = useLocation();
  const isProfile = Boolean(useMatch('/profile'));
  const isTest = Boolean(useMatch('/tests/:id'));
  const lenis = useLenis();
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Seasonal theme (MainLayout)
  const season = useSeason();
  const showFooter = !isFullscreen && !isProfile && !isTest;

  useEffect(() => {
    if (lenis) lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
  }, [pathname, lenis]);

  return (
    <div className={isFullscreen ? undefined : styles.layout}
      data-profile={isProfile || undefined}
      data-season={season ?? undefined}
    >
      {!isFullscreen && <NavBar profile={isProfile} />}
      <main className={isFullscreen ? undefined : styles.main}>
        <Suspense>
          <Outlet context={setIsFullscreen} />
        </Suspense>
      </main>
      {showFooter && (
        <div className={styles.footer}>
          <Footer />
        </div>
      )}
      {!isFullscreen && <CookieNotice />}
    </div>
  );
}
