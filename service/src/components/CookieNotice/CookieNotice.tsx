import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Link } from 'react-router';

import { useMessages } from '../../i18n';
import { COOKIE_DELAY, EASE, STORAGE_KEYS } from '../../constants';
import { onIntent } from '../../utils/lazyWithPreload';

import { Terms } from '../../pages/lazy';

import styles from './CookieNotice.module.css';

function hasCookieConsent() {
  try {
    return localStorage.getItem(STORAGE_KEYS.cookieConsent) !== null;
  } catch {
    return false;
  }
}

export default function CookieNotice() {
  const { COOKIE_NOTICE } = useMessages();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (hasCookieConsent()) return;

    const timeoutId = setTimeout(() => setIsOpen(true), COOKIE_DELAY);
    return () => clearTimeout(timeoutId);
  }, []);

  function handleAccept() {
    try {
      localStorage.setItem(STORAGE_KEYS.cookieConsent, new Date().toISOString());
    } catch {
      // Storage unavailable
    }
    setIsOpen(false);
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.section className={styles.notice}
          aria-label={COOKIE_NOTICE.label}
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.7, ease: EASE } }}
          exit={{ opacity: 0, y: 16, scale: 0.97, transition: { duration: 0.4, ease: EASE } }}
        >
          <svg className={styles.icon}
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M21 12.5A9 9 0 1 1 11.5 3a3 3 0 0 0 4 3.5 3 3 0 0 0 3.5 4 3 3 0 0 0 2 2z" />
            <circle
              cx="8.5"
              cy="10"
              r="1"
            />
            <circle
              cx="13"
              cy="15.5"
              r="1"
            />
            <circle
              cx="8"
              cy="15"
              r="0.8"
            />
            <circle
              cx="16.5"
              cy="12"
              r="0.6"
            />
          </svg>
          <p className={styles.text}>
            {COOKIE_NOTICE.before}
            <Link className={styles.link}
              to="/terms#cookies"
              {...onIntent(Terms.preload)}
            >
              {COOKIE_NOTICE.link}
            </Link>
            {COOKIE_NOTICE.after}
          </p>
          <button className={styles.accept}
            type="button"
            onClick={handleAccept}
          >
            {COOKIE_NOTICE.accept}
          </button>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
