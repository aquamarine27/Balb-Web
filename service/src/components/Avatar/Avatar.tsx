import { useId } from 'react';

import { AVATARS, AVATAR_BACKGROUNDS } from './catalog';

import styles from './Avatar.module.css';

interface Props {
  index: number;
  backgroundIndex: number;
  isSubscribed?: boolean;
}

export default function Avatar({ index, backgroundIndex, isSubscribed }: Props) {
  const hatId = useId();

  const avatar = AVATARS.find((item) => item.index === index) ?? AVATARS[0];
  const background = AVATAR_BACKGROUNDS.find((item) => item.index === backgroundIndex) ?? AVATAR_BACKGROUNDS[0];

  return (
    <span className={styles.frame}
      data-premium={isSubscribed || undefined}
      aria-hidden="true"
    >
      <span className={`${styles.badge} ${styles.swatch}`}
        data-color={background.color}
      >
        <img className={styles.art}
          src={avatar.image}
          alt=""
          draggable={false}
        />
      </span>
      {/* For New Year */}
      <svg className={styles.santaHat}
        viewBox="0 0 80 46"
        focusable="false"
      >
        <defs>
          <linearGradient
            id={hatId}
            x1="22%"
            y1="8%"
            x2="76%"
            y2="100%"
          >
            <stop stopColor="#ff6170" />
            <stop offset="60%" stopColor="#dd2b48" />
            <stop offset="100%" stopColor="#aa1534" />
          </linearGradient>
        </defs>
        <path
          fill={`url(#${hatId})`}
          d="M11 35C15 26 19 17 26 11 33 4 43 2 52 6c8 4 14 10 18 18l-9 4c-4-7-8-10-13-11 3 6 6 12 7 19Z"
        />
        <path
          fill="#941b37"
          opacity="0.63"
          d="M43 7c9 2 18 9 25 17l-7 4c-5-7-8-10-13-11 0-5-2-8-5-10Z"
        />
        <path
          d="M20 26c2.8-6.7 6.7-12 13-15"
          fill="none"
          stroke="#ffadb0"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          fill="#fff9ef"
          d="M10 31c11 1 32 0 46-1 5-.3 8 2.6 8 6.4 0 4-2.7 6.3-7.3 6.7L10 44c-4.4 0-7-2.7-7-6.4C3 34 5.7 31.3 10 31Z"
        />
        <path
          fill="#e5d7e8"
          d="M4.6 40.1c10.8 1.4 37.4 0 52.3-1 3.2-.2 5.7-1 7-2.2-.1 3.5-2.7 5.8-7.2 6.2L10 44c-2.6 0-4.3-1.1-5.4-3.9Z"
        />
        <circle
          cx="69"
          cy="27"
          r="7"
          fill="#fff9ef"
        />
        <path
          fill="#e5d7e8"
          d="M63 29.8c4.1 2.3 9.2 1.3 12.7-2.1-.4 3.6-3.3 6.3-6.9 6.3-2.4 0-4.7-1.6-5.8-4.2Z"
        />
      </svg>
      <span className={styles.newYearStars}>
        <span />
        <span />
        <span />
      </span>
    </span>
  );
}
