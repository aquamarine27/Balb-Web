import { useMessages } from '../../../i18n';

import styles from '../TestPage.module.css';

interface Props {
  isIntro: boolean;
  isLast: boolean;
  canAdvance: boolean;
  onPrev: () => void;
  onNext: () => void;
}

export default function TestNavigation({ isIntro, isLast, canAdvance, onPrev, onNext }: Props) {
  const { TEST_TEXTS } = useMessages();

  return (
    <nav className={styles.nav}
      aria-label={TEST_TEXTS.nav}
    >
      <button className={styles.arrow}
        type="button"
        onClick={onPrev}
        disabled={isIntro}
        aria-label={TEST_TEXTS.prev}
      >
        <span className={styles.chevron}
          data-dir="prev"
        />
      </button>
      <button className={styles.arrow}
        type="button"
        onClick={onNext}
        disabled={!canAdvance}
        aria-label={isLast ? TEST_TEXTS.finish : TEST_TEXTS.next}
        data-last={isLast}
      >
        <span className={styles.chevron} />
      </button>
    </nav>
  );
}
