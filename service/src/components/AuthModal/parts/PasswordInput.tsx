import { useMessages } from '../../../i18n';
import { useState, type InputHTMLAttributes } from 'react';

import styles from '../AuthModal.module.css';

export default function PasswordInput(props: InputHTMLAttributes<HTMLInputElement>) {
  const { auth } = useMessages();
  const [visible, setVisible] = useState(false);

  return (
    <div className={styles.passwordField}>
      <input {...props} className={styles.input} type={visible ? 'text' : 'password'} />
      <button
        type="button"
        className={styles.eye}
        aria-label={visible ? auth.hide : auth.show}
        aria-pressed={visible}
        onClick={() => setVisible((v) => !v)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
          <circle className={styles.pupil} cx="12" cy="12" r="3" />
          <path className={styles.slash} d="M4 4l16 16" />
        </svg>
      </button>
    </div>
  );
}
