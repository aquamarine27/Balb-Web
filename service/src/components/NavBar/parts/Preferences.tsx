import { useMessages, setLanguage } from '../../../i18n';
import { useEffect, useRef, useState } from 'react';

import { LANGUAGES } from '../../../constants';
import { useMediaQuery } from '../../../hooks/useMediaQuery';
import ThemeButton from './ThemeButton';
import styles from '../Navbar.module.css';

export default function Preferences() {
  const { language, common } = useMessages();
  const previews = useMediaQuery('(min-width: 768px) and (min-height: 540px)');
  const [open, setOpen] = useState(false);
  const picker = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    if (document.activeElement === document.body) trigger.current?.focus({ preventScroll: true });
    const dismiss = (event: Event) => {
      if (!picker.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
    };
  }, [open, previews]);

  const close = () => {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  };

  return (
    <div className={styles.preferences}
      ref={picker}
      onKeyDown={(e) => { if (open && e.key === 'Escape') close(); }}
    >
      <button className={styles.settings}
        ref={trigger}
        type="button"
        data-adaptive
        aria-label={common.settings}
        aria-expanded={open}
        aria-controls="nav-preferences"
        onClick={(e) => {
          e.currentTarget.focus({ preventScroll: true });
          setOpen(!open);
        }}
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
        data-previews={previews || undefined}
        inert={!open}
        data-lenis-prevent
      >
        <ThemeButton previews={previews} />
        {previews && <span className={styles.caption}>{common.language}</span>}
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
