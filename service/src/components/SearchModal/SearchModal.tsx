import {
  memo, useEffect, useLayoutEffect, useRef, useState,
  type ChangeEvent, type KeyboardEvent, type SyntheticEvent,
} from 'react';
import { useLenis } from 'lenis/react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';

import { useMessages } from '../../i18n';
import { useTests } from '../../hooks/useTests';
import { EASE, SEARCH_DELAY } from '../../constants';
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

interface SearchResultsProps {
  results: Test[];
}

// Result limit (SearchModal)
const RESULT_LIMIT = 30;

// Card animation (SearchResults)
const RESULT_DURATION = 0.7;
const STAGGER_DELAY = 0.07;
const MAX_STAGGER_INDEX = 8;

function SearchPlaceholder() {
  const { common, SEARCH_PLACEHOLDER: { start, prefix, topics, end } } = useMessages();
  const [step, setStep] = useState(0);

  const topic = topics[step - 1];
  const word = topic ?? (step === 0 ? start : end);
  const stepCount = topics.length + 2;

  function handleAnimationEnd() {
    setStep((current) => (current + 1) % stepCount);
  }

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
        onAnimationEnd={handleAnimationEnd}
      >
        {word}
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
          <stop stopColor="white" />
          <stop offset="1" stopColor="var(--nav-on-dark)" />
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
        <path d="M62 50v7M92 50v7" strokeWidth="8" />
        <path d="M71 68q4-4 8 0" fill="none" />
        <path
          d="M52 65h6"
          stroke="var(--score-lilac)"
          strokeWidth="5"
        />
        <path d="M42 75Q24 69 26 82Q27 90 40 90" fill="url(#ghost-body)" />
        <g className={styles.glass}>
          <path d="M109 73l20 22" strokeWidth="13" />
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
          <path d="M94 50v9" strokeWidth="13" />
          <path
            d="M92 51h.1"
            stroke="white"
            strokeWidth="4"
          />
          <path d="M110 92q-7-7 2-13t12 4q2 6-6 10-4 2-8-1Z" fill="url(#ghost-body)" />
        </g>
      </g>
    </svg>
  );
}

export default function SearchModal({ open, onClose, initialQuery = '', onQueryChange }: Props) {
  const { common, LOAD_ERROR } = useMessages();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const lenis = useLenis();
  const [wasOpen, setWasOpen] = useState(open);
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery.trim());
  const trimmedQuery = query.trim();
  const { tests: results, status, retry } = useTests(debouncedQuery, RESULT_LIMIT, { enabled: open });
  const showPlaceholder = open && !query;

  if (wasOpen !== open) {
    setWasOpen(open);
    if (open) {
      setQuery(initialQuery);
      setDebouncedQuery(initialQuery.trim());
    }
  }

  useEffect(() => {
    if (!open || trimmedQuery === debouncedQuery) return;
    const timer = window.setTimeout(() => setDebouncedQuery(trimmedQuery), SEARCH_DELAY);
    return () => window.clearTimeout(timer);
  }, [open, trimmedQuery, debouncedQuery]);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.autofocus = window.matchMedia('(pointer: coarse)').matches;
      dialog.showModal();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (open) lenis?.stop();
    else lenis?.start();
  }, [open, lenis]);


  function handleClose() {
    if (!dialogRef.current?.open) return;
    dialogRef.current.close();
    onClose();
  }

  function handleCancel(event: SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault();
    handleClose();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === 'Escape' && !event.nativeEvent.isComposing) handleCancel(event);
  }

  function handleQueryChange(event: ChangeEvent<HTMLInputElement>) {
    const nextQuery = event.target.value;
    setQuery(nextQuery);
    if (!nextQuery.trim()) setDebouncedQuery('');
    onQueryChange?.(nextQuery);
  }

  function renderPanel() {
    if (status === 'error') {
      return (
        <StatusMessage
          tone="error"
          title={LOAD_ERROR.title}
          text={LOAD_ERROR.text}
          action={{ label: LOAD_ERROR.action, onClick: retry }}
        />
      );
    }

    if (results.length > 0) return <SearchResults results={results} />;
    if (status === 'loading') return <Loader />;

    return (
      <div className={styles.empty}>
        <SearchIllustration />
        <p className={styles.emptyTitle}>{common.nothing}</p>
        <p>{common.trySearch}</p>
      </div>
    );
  }

  return (
    <dialog className={styles.dialog}
      ref={dialogRef}
      onCancel={handleCancel}
      onKeyDown={handleKeyDown}
    >
      <div className={styles.searchRow}>
        <label className={styles.field}>
          <span className={`${styles.icon} ${styles.searchIcon}`} />
          <span className={styles.inputWrap}>
            <input className={styles.input}
              type="search"
              aria-label={common.search}
              value={query}
              onChange={handleQueryChange}
            />

            {showPlaceholder && <SearchPlaceholder />}
          </span>
        </label>

        <button className={styles.close}
          type="button"
          aria-label={common.closeSearch}
          onClick={handleClose}
        >
          <span className={`${styles.icon} ${styles.closeIcon}`} />
        </button>
      </div>

      <motion.div className={styles.panel}
        data-lenis-prevent
        layoutScroll
      >
        {renderPanel()}
      </motion.div>
    </dialog>
  );
}

const SearchResults = memo(function SearchResults({ results }: SearchResultsProps) {
  return (
    <MotionConfig reducedMotion="user">
      <div className={styles.results}>
        <AnimatePresence mode="popLayout">
          {results.map((test, i) => (
            <motion.div className={styles.result}
              key={test.id}
              layout
              layoutDependency={results}
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.35, ease: [0.4, 0, 0.2, 1] } }}
              transition={{
                duration: RESULT_DURATION,
                ease: EASE,
                delay: Math.min(i, MAX_STAGGER_INDEX) * STAGGER_DELAY,
                layout: { type: 'spring', visualDuration: RESULT_DURATION, bounce: 0 },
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
