import { Suspense, useEffect, useState } from 'react';
import { Outlet, useLocation, useMatch } from 'react-router';
import { useLenis } from 'lenis/react';

import CookieNotice from '../components/CookieNotice/CookieNotice';
import Footer from '../components/Footer/Footer';
import NavBar from '../components/NavBar/Navbar';
import { useSeason } from '../seasonal';
import styles from './MainLayout.module.css';

export default function MainLayout() {
  const { pathname } = useLocation();
  const profile = Boolean(useMatch('/profile'));
  const test = Boolean(useMatch('/tests/:id'));
  const lenis = useLenis();
  const [fullscreen, setFullscreen] = useState(false);

  // For New Year Context 
  const season = useSeason();
  
  useEffect(() => {
    if (lenis) lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
  }, [pathname, lenis]);

  return (
    <div className={fullscreen ? undefined : styles.layout}
      data-profile={profile || undefined}
      data-season={season ?? undefined}
    >
      {!fullscreen && <NavBar
        profile={profile}
      />}
      <main className={fullscreen ? undefined : styles.main}>
        <Suspense>
          <Outlet
            context={setFullscreen}
          />
        </Suspense>
      </main>
      {!fullscreen && !profile && !test && (
        <div className={styles.footer}>
          <Footer />
        </div>
      )}
      {!fullscreen && <CookieNotice />}
    </div>
  );
}
