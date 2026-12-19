import { motion } from 'motion/react';

import styles from './StatusMessage.module.css';

interface Props {
  title: string;
  text: string;
  tone?: 'empty' | 'error';
  action?: { label: string; onClick: () => void };
}

// пустой список или ошибка загрузки
export default function StatusMessage({ title, text, tone = 'empty', action }: Props) {
  return (
    <motion.div
      className={`${styles.status} ${tone === 'error' ? styles.error : ''}`}
      role="status"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.3 } }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.25 }}
    >
      <div className={styles.ghosts} aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <p className={styles.title}>{title}</p>
      <p className={styles.text}>{text}</p>
      {action && (
        <button type="button" className={styles.action} onClick={action.onClick}>
          {action.label}
        </button>
      )}
    </motion.div>
  );
}
