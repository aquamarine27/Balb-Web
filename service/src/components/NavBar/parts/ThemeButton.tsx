import type { CSSProperties } from 'react'

import styles from '../Navbar.module.css'

const SUN_RAYS = [
  'M12 5.5V3',
  'M16.6 7.4l1.76-1.76',
  'M18.5 12H21',
  'M16.6 16.6l1.76 1.76',
  'M12 18.5V21',
  'M7.4 16.6l-1.76 1.76',
  'M5.5 12H3',
  'M7.4 7.4L5.64 5.64',
]

interface Props {
  mobile: boolean
  dark: boolean
  onToggle: () => void
}

export default function ThemeButton({ mobile, dark, onToggle }: Props) {
  return (
    <button className={mobile ? styles.themeRow : styles.iconButton}
      type="button"
      aria-label={mobile ? 'Dark mode' : dark ? 'Switch to light theme' : 'Switch to dark theme'}
      role={mobile ? 'switch' : undefined}
      aria-checked={mobile ? dark : undefined}
      onClick={onToggle}
      data-adaptive={!mobile || undefined}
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
      {mobile && (
        <>
          Dark mode
          <span className={styles.toggle}
            aria-hidden="true"
          />
        </>
      )}
    </button>
  )
}
