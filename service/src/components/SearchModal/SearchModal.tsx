import { useMessages } from '../../i18n';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useLenis } from 'lenis/react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { SEARCH_DELAY, SEARCH_WORD_DURATION as WORD_DURATION } from '../../constants';
import { useTests } from '../../hooks/useTests';
import Card from '../Card/Card';
import Loader from '../Loader/Loader';
import StatusMessage from '../StatusMessage/StatusMessage';
import styles from './SearchModal.module.css';


interface Props {
  open: boolean;
  onClose: () => void;
  initialQuery?: string;
  onQueryChange?: (query: string) => void;
}

export default function SearchModal({ open, onClose, initialQuery = '', onQueryChange }: Props) {
  const { common, LOAD_ERROR, SEARCH_PLACEHOLDER_WORDS: PLACEHOLDER_WORDS } = useMessages();
  const ref = useRef<HTMLDialogElement>(null);
  const lenis = useLenis();
  const [query, setQuery] = useState('');
  const [wordIndex, setWordIndex] = useState(0);
  const { tests: results, status, failed, retry } = useTests(query, 30, { enabled: open, delay: SEARCH_DELAY });

  
  const syncDialog = useEffectEvent(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setQuery(initialQuery);
      dialog.autofocus = window.matchMedia('(pointer: coarse)').matches;
      dialog.showModal();
    }
    if (!open && dialog.open) {
      dialog.close();
    }
  });
  useEffect(() => {
    syncDialog();
  }, [open]);


  useEffect(() => {
    if (open) lenis?.stop();
    else lenis?.start();
  }, [open, lenis]);


  useEffect(() => {
    if (!open || query) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const id = setInterval(() => setWordIndex((i) => (i + 1) % PLACEHOLDER_WORDS.length), WORD_DURATION);
    return () => clearInterval(id);
  }, [open, query, PLACEHOLDER_WORDS.length]);

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      onClose={onClose}
      onCancel={(e) => e.preventDefault()}
    >
      <div className={styles.searchRow}>
        <label className={styles.field}>
          <span className={`${styles.icon} ${styles.searchIcon}`} />
          <span className={styles.inputWrap}>
            <input
              type="search"
              className={styles.input}
              aria-label={common.search}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                onQueryChange?.(e.target.value);
              }}
            />

            {!query && (
              <span className={styles.placeholder} aria-hidden="true">
                {common.search}
                <span
                  key={wordIndex}
                  className={styles.placeholderWord}
                  style={{ animationDuration: `${WORD_DURATION}ms` }}
                >
                  {PLACEHOLDER_WORDS[wordIndex]}
                </span>
              </span>
            )}
          </span>
        </label>

        <button type="button" className={styles.close} aria-label={common.closeSearch} onClick={onClose}>
          <span className={`${styles.icon} ${styles.closeIcon}`} />
        </button>
      </div>


      <motion.div className={styles.panel} data-lenis-prevent layoutScroll>
        {failed ? (
          <StatusMessage
            tone="error"
            title={LOAD_ERROR.title}
            text={LOAD_ERROR.text}
            action={{ label: LOAD_ERROR.action, onClick: retry }}
          />
        ) : status === 'loading' && results.length === 0 ? (
          <Loader />
        ) : results.length > 0 ? (
          <MotionConfig reducedMotion="user">
            <div className={styles.results}>
              <AnimatePresence mode="popLayout">
                {results.map((test, i) => (
                  <motion.div
                    key={test.id}
                    className={styles.result}
                    layout
                    initial={{ opacity: 0, y: 20, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.35, ease: [0.4, 0, 0.2, 1] } }}
                    transition={{
                      duration: 0.7,
                      ease: [0.22, 1, 0.36, 1],
                      delay: Math.min(i, 8) * 0.07,
                      layout: { type: 'spring', visualDuration: 0.7, bounce: 0 },
                    }}
                  >
                    <Card test={test} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </MotionConfig>
        ) : (
          <div className={styles.empty}>
            <p className={styles.emptyFace}>:(</p>
            <p className={styles.emptyTitle}>{common.nothing}</p>
            <p>{common.trySearch}</p>
          </div>
        )}
      </motion.div>
    </dialog>
  );
}
