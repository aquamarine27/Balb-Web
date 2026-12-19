import { useMessages } from '../../i18n';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Link } from 'react-router';

import { EASE, STORAGE_KEYS, COOKIE_DELAY } from '../../constants';
import { Terms } from '../../pages/lazy';
import { onIntent } from '../../utils/lazyWithPreload';
import styles from './CookieNotice.module.css';


const accepted = () => {
  try {
    return localStorage.getItem(STORAGE_KEYS.cookieConsent) !== null;
  } catch {
    return false;
  }
};

export default function CookieNotice() {
  const { COOKIE_NOTICE } = useMessages();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (accepted()) return;
    const id = setTimeout(() => setOpen(true), COOKIE_DELAY);
    return () => clearTimeout(id);
  }, []);

  const accept = () => {
    try {
      localStorage.setItem(STORAGE_KEYS.cookieConsent, new Date().toISOString());
    } catch {
      // не сохранили — покажем снова при следующем визите
    }
    setOpen(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.section
          className={styles.notice}
          aria-label={COOKIE_NOTICE.label}
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.7, ease: EASE } }}
          exit={{ opacity: 0, y: 16, scale: 0.97, transition: { duration: 0.4, ease: EASE } }}
        >
          <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M21 12.5A9 9 0 1 1 11.5 3a3 3 0 0 0 4 3.5 3 3 0 0 0 3.5 4 3 3 0 0 0 2 2z" />
            <circle cx="8.5" cy="10" r="1" />
            <circle cx="13" cy="15.5" r="1" />
            <circle cx="8" cy="15" r="0.8" />
            <circle cx="16.5" cy="12" r="0.6" />
          </svg>
          <p className={styles.text}>
            {COOKIE_NOTICE.before}
            <Link to="/terms#cookies" className={styles.link} {...onIntent(Terms.preload)}>
              {COOKIE_NOTICE.link}
            </Link>
            {COOKIE_NOTICE.after}
          </p>
          <button type="button" className={styles.accept} onClick={accept}>
            {COOKIE_NOTICE.accept}
          </button>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
