import { useMessages } from '../../i18n';
import { memo, useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import { useLenis } from 'lenis/react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { SEARCH_DELAY } from '../../constants';
import { useTests } from '../../hooks/useTests';
import type { Test } from '../../types';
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

//функция для построения плейсхолдеро в поле поиска
function SearchPlaceholder() {
  const { common, SEARCH_PLACEHOLDER: { start, prefix, topics, end } } = useMessages();
  const [step, setStep] = useState(0);
  const topic = topics[step - 1];

  return (
    <span className={styles.placeholder}
      aria-hidden="true"
    >
      {common.search}
      {topic && (
        <span className={styles.prefix}
          data-last={step === topics.length}
        >
          {prefix}
        </span>
      )}
      <span className={styles.placeholderWord}
        key={step}
        onAnimationEnd={() => setStep((current) => (current + 1) % (topics.length + 2))}
      >
        {topic ?? (step === 0 ? start : end)}
      </span>
    </span>
  );
}

function SearchIllustration() {
  return (
    <svg className={styles.mascot}
      viewBox="0 0 160 136"
      aria-hidden="true"
      stroke="currentColor"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <defs>
        <linearGradient
          id="ghost-body"
          x2=".35"
          y2="1"
        >
          <stop
            stopColor="white"
          />
          <stop
            offset="1"
            stopColor="var(--nav-on-dark)"
          />
        </linearGradient>
      </defs>
      <ellipse
        cx="77"
        cy="126"
        rx="32"
        ry="4"
        fill="var(--accent-border)"
        stroke="none"
      />
      <path
        d="M24 33q1 9 9 10-8 1-9 10-1-9-9-10 8-1 9-10M127 12q1 7 7 8-6 1-7 8-1-7-7-8 6-1 7-8"
        fill="var(--accent)"
        stroke="none"
      />
      <g className={styles.ghost}>
        <path
          d="M30 98C43 79 31 58 45 34C62 5 109 10 115 45L119 94Q121 114 105 106L95 99Q90 96 85 102Q72 118 63 105Q58 97 51 102L41 108Q24 116 30 98Z"
          fill="url(#ghost-body)"
        />
        <path
          d="M49 49Q52 32 68 27"
          fill="none"
          stroke="white"
          strokeWidth="5"
        />
        <path
          d="M62 50v7M92 50v7"
          strokeWidth="8"
        />
        <path
          d="M71 68q4-4 8 0"
          fill="none"
        />
        <path
          d="M52 65h6"
          stroke="var(--score-lilac)"
          strokeWidth="5"
        />
        <path
          d="M42 75Q24 69 26 82Q27 90 40 90"
          fill="url(#ghost-body)"
        />
        <g className={styles.glass}>
          <path
            d="M109 73l20 22"
            strokeWidth="13"
          />
          <path
            d="M109 73l20 22"
            stroke="var(--accent)"
            strokeWidth="8"
          />
          <circle
            cx="94"
            cy="54"
            r="24"
            fill="var(--accent)"
          />
          <circle
            cx="94"
            cy="54"
            r="19"
            fill="var(--score-blue)"
          />
          <path
            d="M81 49q2-6 9-8"
            fill="none"
            stroke="white"
            strokeWidth="3.5"
          />
          <path
            d="M94 50v9"
            strokeWidth="13"
          />
          <path
            d="M92 51h.1"
            stroke="white"
            strokeWidth="4"
          />
          <path
            d="M110 92q-7-7 2-13t12 4q2 6-6 10-4 2-8-1Z"
            fill="url(#ghost-body)"
          />
        </g>
      </g>
    </svg>
  );
}

export default function SearchModal({ open, onClose, initialQuery = '', onQueryChange }: Props) {
  const { common, LOAD_ERROR } = useMessages();
  const ref = useRef<HTMLDialogElement>(null);
  const lenis = useLenis();
  const [query, setQuery] = useState(initialQuery);
  const { tests: results, status, failed, retry, resetIfStale } = useTests(query, 30, {
    enabled: open,
    delay: query ? SEARCH_DELAY : 0,
  });

  function closeSearch() {
    if (!ref.current?.open) return;
    ref.current.close();
    onClose();
  }

  
  const syncDialog = useEffectEvent(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      resetIfStale(initialQuery);
      setQuery(initialQuery);
      dialog.autofocus = window.matchMedia('(pointer: coarse)').matches;
      dialog.showModal();
    }
    if (!open && dialog.open) {
      dialog.close();
    }
  });
  useLayoutEffect(() => {
    syncDialog();
  }, [open]);


  useEffect(() => {
    if (open) lenis?.stop();
    else lenis?.start();
  }, [open, lenis]);


  return (
    <dialog className={styles.dialog}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        closeSearch();
      }}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || e.nativeEvent.isComposing) return;
        e.preventDefault();
        closeSearch();
      }}
    >
      <div className={styles.searchRow}>
        <label className={styles.field}>
          <span className={`${styles.icon} ${styles.searchIcon}`} />
          <span className={styles.inputWrap}>
            <input className={styles.input}
              type="search"
              aria-label={common.search}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                onQueryChange?.(e.target.value);
              }}
            />

            {open && !query && <SearchPlaceholder />}
          </span>
        </label>

        <button className={styles.close}
          type="button"
          aria-label={common.closeSearch}
          onClick={closeSearch}
        >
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
          <SearchResults results={results} />
        ) : (
          <div className={styles.empty}>
            <SearchIllustration />
            <p className={styles.emptyTitle}>{common.nothing}</p>
            <p>{common.trySearch}</p>
          </div>
        )}
      </motion.div>
    </dialog>
  );
}

const SearchResults = memo(function SearchResults({ results }: { results: Test[] }) {
  return (
    <MotionConfig reducedMotion="user">
      <div className={styles.results}>
        <AnimatePresence mode="popLayout">
          {results.map((test, i) => (
            <motion.div
              key={test.id}
              className={styles.result}
              layout
              layoutDependency={results}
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
  );
});
