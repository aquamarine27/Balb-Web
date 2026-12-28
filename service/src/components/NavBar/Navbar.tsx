import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useMatch, useNavigate, useSearchParams } from 'react-router';

import { useMessages } from '../../i18n';
import { useAuth } from '../../hooks/useAuth';
import { useLogoClick } from '../../hooks/useLogoClick';
import { isAuthMode } from '../../constants';
import type { AuthMode } from '../../types';
import { onIntent } from '../../utils/lazyWithPreload';

import { Profile } from '../../pages/lazy';
import AuthModal from '../AuthModal/AuthModal';
import Avatar from '../Avatar/Avatar';
import SearchModal from '../SearchModal/SearchModal';
import Preferences from './parts/Preferences';

import shared from '../../styles/Underline.module.css';
import styles from './Navbar.module.css';

interface Props {
  profile: boolean;
}

// Scroll distance (px)
const SHRINK_DISTANCE = 160;

// Color refresh (ms)
const COLOR_CHECK_INTERVAL = 500;

export default function NavBar({ profile }: Props) {
  const { common, PROFILE_TEXTS } = useMessages();
  const { user, loading, access } = useAuth();
  const handleLogoClick = useLogoClick();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { hash, state } = useLocation();
  const resetLink = useMatch('/reset-password');
  const navbarRef = useRef<HTMLElement>(null);

  const authParam = resetLink ? 'forgot' : params.get('auth');
  const isGuestOnly = authParam === 'login' || authParam === 'register';
  const authMode = isAuthMode(authParam) && !(isGuestOnly && (loading || user)) ? authParam : null;
  const isSearchOpen = !resetLink && params.has('search');
  const isAuthOpen = authMode !== null;
  const resetToken = resetLink ? params.get('token')?.trim() ?? '' : undefined;

  const [mounted, setMounted] = useState({ search: isSearchOpen, auth: isAuthOpen });
  if ((isSearchOpen && !mounted.search) || (isAuthOpen && !mounted.auth)) {
    setMounted({ search: mounted.search || isSearchOpen, auth: mounted.auth || isAuthOpen });
  }

  // Guest routes
  useEffect(() => {
    if (!isGuestOnly || loading || !user) return;
    const next = new URLSearchParams(params);
    next.delete('auth');
    navigate({ search: next.toString(), hash }, { replace: true, state });
  }, [isGuestOnly, loading, user, params, navigate, hash, state]);

  useEffect(() => {
    let frame = 0;

    const updateNavbar = () => {
      frame = 0;
      const progress = Math.min(window.scrollY / SHRINK_DISTANCE, 1);
      navbarRef.current?.style.setProperty('--shrink', (progress * progress * (3 - 2 * progress)).toFixed(3));
      navbarRef.current?.querySelectorAll<HTMLElement>('[data-adaptive]').forEach((el) => {
        const rect = el.getBoundingClientRect();
        const below = document.elementsFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
        const color = below.map((node) => node.closest<HTMLElement>('[data-nav]')?.dataset.nav).find(Boolean);
        if (color) el.style.setProperty('--nav-color', color);
        else el.style.removeProperty('--nav-color');
      });
    };

    const scheduleUpdate = () => {
      if (!frame) frame = requestAnimationFrame(updateNavbar);
    };

    updateNavbar();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    const intervalId = setInterval(scheduleUpdate, COLOR_CHECK_INTERVAL);
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(intervalId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, []);

  function updateParams(change: (next: URLSearchParams) => void, shouldPush = false) {
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      change(next);
      return next;
    }, { replace: !shouldPush });
  }

  function handleOpenSearch() {
    updateParams((next) => next.set('search', ''), true);
  }

  function handleCloseSearch() {
    updateParams((next) => next.delete('search'));
  }

  function handleQueryChange(query: string) {
    updateParams((next) => next.set('search', query));
  }

  function handleLogin() {
    updateParams((next) => next.set('auth', 'login'), true);
  }

  function handleCloseAuth() {
    if (resetLink) navigate('/', { replace: true });
    else updateParams((next) => next.delete('auth'));
  }

  function handleModeChange(mode: AuthMode) {
    if (resetLink) navigate('/?auth=' + mode, { replace: true });
    else if (mode !== authMode) updateParams((next) => next.set('auth', mode));
  }

  return (
    <header className={styles.navbar}
      ref={navbarRef}
      data-profile={profile || undefined}
    >
      <div className={styles.bar} />

      <Link className={styles.logo}
        to="/"
        onClick={handleLogoClick}
        data-adaptive
      >
        Balb
      </Link>

      <div className={styles.actions}>
        <button className={`${styles.iconButton} ${styles.search}`}
          type="button"
          aria-label={common.search}
          onClick={handleOpenSearch}
        >
          <span className={`${styles.icon} ${styles.searchIcon}`} />
        </button>

        <Preferences />

        {user ? (
          <Link className={styles.avatar}
            to="/profile"
            aria-label={access?.subscribed ? PROFILE_TEXTS.subscriberProfile : PROFILE_TEXTS.title}
            title={access?.subscribed ? PROFILE_TEXTS.subscriberProfile : undefined}
            draggable={false}
            {...onIntent(Profile.preload)}
          >
            <Avatar
              index={user.avatarIndex}
              backgroundIndex={user.backgroundIndex}
              isSubscribed={access?.subscribed}
            />
          </Link>
        ) : (
          !loading && (
            <button className={`${styles.login} ${shared.underline}`}
              type="button"
              onClick={handleLogin}
              data-adaptive
            >
              {common.login}
            </button>
          )
        )}
      </div>

      {mounted.search && (
        <SearchModal
          open={isSearchOpen}
          onClose={handleCloseSearch}
          initialQuery={params.get('search') ?? ''}
          onQueryChange={handleQueryChange}
        />
      )}
      {mounted.auth && (
        <AuthModal
          open={isAuthOpen}
          onClose={handleCloseAuth}
          onExited={() => setMounted((prev) => ({ ...prev, auth: false }))}
          initialMode={authMode ?? 'login'}
          resetToken={resetToken}
          onModeChange={handleModeChange}
        />
      )}
    </header>
  );
}
