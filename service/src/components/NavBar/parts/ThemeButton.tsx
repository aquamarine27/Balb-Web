import type { CSSProperties } from 'react';

import { useMessages } from '../../../i18n';
import { useTheme } from '../../../hooks/useTheme';

import styles from '../Navbar.module.css';

interface Props {
  previews: boolean;
}

// Theme options (Preferences)
const THEMES = ['light', 'dark'] as const;

// Sun icon (ThemeButton)
const SUN_RAYS = [
  'M12 5.5V3',
  'M16.6 7.4l1.76-1.76',
  'M18.5 12H21',
  'M16.6 16.6l1.76 1.76',
  'M12 18.5V21',
  'M7.4 16.6l-1.76 1.76',
  'M5.5 12H3',
  'M7.4 7.4L5.64 5.64',
];

export default function ThemeButton({ previews }: Props) {
  const { common } = useMessages();
  const { theme, toggleTheme, selectTheme } = useTheme();

  if (previews) {
    return (
      <div className={styles.appearance}
        role="group"
        aria-label={common.appearance}
      >
        <span className={styles.caption}>{common.appearance}</span>
        {THEMES.map((value) => (
          <button className={styles.preview}
            key={value}
            type="button"
            data-mode={value}
            aria-pressed={theme === value}
            onClick={() => selectTheme(value)}
          >
            <svg className={styles.sky}
              viewBox="0 0 128 60"
              aria-hidden="true"
            >
              {value === 'light' ? (
                <circle
                  cx="92"
                  cy="21"
                  r="11"
                  fill="#fffbdf"
                />
              ) : (
                <path
                  fill="#fff3cf"
                  d="M96 10a11 11 0 1 1-13 15A12 12 0 0 0 96 10ZM24 12l1 3 3 1-3 1-1 3-1-3-3-1 3-1Zm36 6 1 2 2 1-2 1-1 2-1-2-2-1 2-1Zm53-9 1 2 2 1-2 1-1 2-1-2-2-1 2-1Z"
                />
              )}
              <path fill="var(--ridge)" d="M0 39Q22 21 45 34T88 39T128 26V60H0Z" />
              <path fill="var(--hill)" d="M0 33C30 35 41 56 77 45S110 35 128 39V60H0Z" />
            </svg>
            {common[value]}
          </button>
        ))}
      </div>
    );
  }

  return (
    <button className={styles.themeRow}
      type="button"
      role="switch"
      aria-checked={theme === 'dark'}
      onClick={toggleTheme}
    >
      <svg className={styles.themeIcon}
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path className={styles.moon}
          pathLength={1}
          d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"
        />
        <circle className={styles.sunCore}
          pathLength={1}
          cx="12"
          cy="12"
          r="4"
        />
        {SUN_RAYS.map((d, i) => (
          <path className={styles.ray}
            key={d}
            pathLength={1}
            d={d}
            style={{ '--i': i } as CSSProperties}
          />
        ))}
      </svg>
      {common.darkMode}
      <span className={styles.toggle}
        aria-hidden="true"
      />
    </button>
  );
}
