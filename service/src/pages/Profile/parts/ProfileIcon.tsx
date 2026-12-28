import styles from '../Profile.module.css';

// Setting icons (Profile)
const ICONS = {
  crown: 'M4.5 16 2 6l6 4 4-7 4 7 6-4-2.5 10zM5 20h14',
  ai: 'M10 4Q11 12 19 13Q11 14 10 22Q9 14 1 13Q9 12 10 4ZM19 1Q19.5 5 23 5.5Q19.5 6 19 10Q18.5 6 15 5.5Q18.5 5 19 1Z',
  name: 'M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm8 5h3m-3 3h3m-3 3h2m-9 1v-1a2 2 0 0 1 4 0v1m0-7a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  email: 'M3 6h18v12H3z M3 6l9 7 9-7 M3 18l6-6m6 0 6 6',
  resetPassword: 'M9 13a5 5 0 1 1 6 0v3h-2v2h2v2l-3 2-3-2Zm4-5a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z',
  saved: 'M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16l-6-4-6 4Z',
};

export default function ProfileIcon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg className={styles.icon}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={ICONS[name]} />
    </svg>
  );
}
