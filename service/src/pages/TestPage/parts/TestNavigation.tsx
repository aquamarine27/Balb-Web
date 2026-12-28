import { useMessages } from '../../../i18n';

import styles from '../TestPage.module.css';

interface Props {
  isCard: boolean;
  isIntro: boolean;
  isLast: boolean;
  canAdvance: boolean;
  onPrev: () => void;
  onNext: () => void;
}

export default function TestNavigation({ isCard, isIntro, isLast, canAdvance, onPrev, onNext }: Props) {
  const { TEST_TEXTS } = useMessages();
  const nextLabel = isLast ? TEST_TEXTS.finish : isCard ? TEST_TEXTS.cardNext : TEST_TEXTS.next;

  return (
    <nav className={styles.nav}
      aria-label={TEST_TEXTS.nav}
    >
      <button className={styles.arrow}
        type="button"
        onClick={onPrev}
        disabled={isIntro}
        aria-label={isCard ? TEST_TEXTS.cardBack : TEST_TEXTS.prev}
      >
        <span className={styles.chevron}
          data-dir="prev"
        />
      </button>
      <button className={styles.arrow}
        type="button"
        onClick={onNext}
        disabled={!canAdvance}
        aria-label={nextLabel}
        data-last={isLast}
      >
        <span className={styles.chevron} />
      </button>
    </nav>
  );
}
