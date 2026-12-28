import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';

import { useMessages, setLanguage } from '../../../i18n';
import { LANGUAGES } from '../../../constants';
import { useMediaQuery } from '../../../hooks/useMediaQuery';

import ThemeButton from './ThemeButton';

import styles from '../Navbar.module.css';

export default function Preferences() {
  const { language, common } = useMessages();
  const showPreviews = useMediaQuery('(min-width: 768px) and (min-height: 540px)');
  const [isOpen, setIsOpen] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (document.activeElement === document.body) triggerRef.current?.focus({ preventScroll: true });

    const handleDismiss = (event: Event) => {
      if (!pickerRef.current?.contains(event.target as Node)) setIsOpen(false);
    };

    document.addEventListener('pointerdown', handleDismiss);
    document.addEventListener('focusin', handleDismiss);
    return () => {
      document.removeEventListener('pointerdown', handleDismiss);
      document.removeEventListener('focusin', handleDismiss);
    };
  }, [isOpen, showPreviews]);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!isOpen || event.key !== 'Escape') return;
    setIsOpen(false);
    triggerRef.current?.focus({ preventScroll: true });
  }

  function handleToggle(event: MouseEvent<HTMLButtonElement>) {
    event.currentTarget.focus({ preventScroll: true });
    setIsOpen(!isOpen);
  }

  return (
    <div className={styles.preferences}
      ref={pickerRef}
      onKeyDown={handleKeyDown}
    >
      <button className={styles.settings}
        ref={triggerRef}
        type="button"
        data-adaptive
        aria-label={common.settings}
        aria-expanded={isOpen}
        aria-controls="nav-preferences"
        onClick={handleToggle}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M3 7h3m5 0h10M3 17h10m5 0h3" />
          <circle
            cx="8.5"
            cy="7"
            r="2.5"
          />
          <circle
            cx="15.5"
            cy="17"
            r="2.5"
          />
        </svg>
      </button>
      <div className={styles.menu}
        id="nav-preferences"
        role="group"
        aria-label={common.settings}
        data-previews={showPreviews || undefined}
        inert={!isOpen}
        data-lenis-prevent
      >
        <ThemeButton previews={showPreviews} />
        {showPreviews && <span className={styles.caption}>{common.language}</span>}
        {LANGUAGES.map((item) => (
          <button
            type="button"
            key={item.code}
            lang={item.code}
            aria-pressed={item.code === language}
            onClick={() => setLanguage(item.code)}
          >
            <span className={styles.flag}
              data-lang={item.code}
              aria-hidden="true"
            />
            {item.name}
            <svg className={styles.languageCheck}
              viewBox="0 0 20 20"
              aria-hidden="true"
            >
              <circle
                cx="10"
                cy="10"
                r="10"
                fill="var(--accent)"
              />
              <path
                d="m6 10 2.7 2.7 5.3-5.4"
                fill="none"
                stroke="var(--nav-on-accent)"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        ))}
      </div>
    </div>
  );
}
