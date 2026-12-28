import { useState, type InputHTMLAttributes } from 'react';

import { useMessages } from '../../../i18n';

import styles from '../AuthModal.module.css';

export default function PasswordInput(props: InputHTMLAttributes<HTMLInputElement>) {
  const { auth } = useMessages();
  const [isVisible, setIsVisible] = useState(false);

  function handleToggleVisibility() {
    setIsVisible((current) => !current);
  }

  return (
    <div className={styles.passwordField}>
      <input className={styles.input}
        {...props}
        type={isVisible ? 'text' : 'password'}
      />
      <button className={styles.eye}
        type="button"
        aria-label={isVisible ? auth.hide : auth.show}
        aria-pressed={isVisible}
        onClick={handleToggleVisibility}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
          <circle className={styles.pupil}
            cx="12"
            cy="12"
            r="3"
          />
          <path className={styles.slash}
            d="M4 4l16 16"
          />
        </svg>
      </button>
    </div>
  );
}
