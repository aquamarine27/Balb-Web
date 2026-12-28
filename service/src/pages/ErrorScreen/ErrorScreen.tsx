import { useEffect, useLayoutEffect, useRef } from 'react';
import { Link, useLocation, useOutletContext } from 'react-router';

import { useMediaQuery } from '../../hooks/useMediaQuery';
import { usePageMeta, type PageMeta } from '../../hooks/usePageMeta';
import { useMessages } from '../../i18n';

import { mountLife, REDUCED_MOTION_QUERY, type Seed } from './life';

import styles from './ErrorScreen.module.css';

interface Props {
  kind: Seed;
  onRetry?: () => void;
  meta?: PageMeta | null;
}

export default function ErrorScreen({ kind, onRetry, meta }: Props) {
  const { ERRORS, SEO } = useMessages();
  const { pathname } = useLocation();
  const shouldReduceMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const setFullscreen = useOutletContext<((value: boolean) => void) | undefined>();

  const { title, text } = ERRORS[kind];
  const showExit = pathname !== '/';
  const isNotFound = kind === '404';
  const fieldLabel = shouldReduceMotion ? kind : kind + '. ' + ERRORS.hint;
  const defaultMeta = isNotFound ? SEO.notFound : { title: title + ' · Balb', description: text, noindex: true };

  usePageMeta(meta === undefined ? defaultMeta : meta);

  useLayoutEffect(() => {
    setFullscreen?.(true);
    window.scrollTo(0, 0);
    return () => setFullscreen?.(false);
  }, [setFullscreen]);

  useEffect(() => {
    if (canvasRef.current) return mountLife(canvasRef.current, kind);
  }, [kind]);

  return (
    <section className={styles.screen}
      data-not-found={isNotFound || undefined}
      aria-labelledby="error-title"
    >
      {!isNotFound && (
        <div className={styles.header}>
          {showExit && (
            <Link className={styles.exit}
              to="/"
              replace
              reloadDocument={kind === '451'}
            >
              <svg
                width="10"
                height="16"
                viewBox="0 0 10 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M8 1.5 1.5 8 8 14.5"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {ERRORS.exit}
            </Link>
          )}
        </div>
      )}
      <button className={styles.field}
        type="button"
        disabled={shouldReduceMotion}
        aria-label={fieldLabel}
      >
        <canvas ref={canvasRef} aria-hidden="true" />
      </button>
      <div className={styles.copy}>
        <h1 id="error-title">{title}</h1>
        <p>{text}</p>
      </div>
      {isNotFound && showExit && (
        <Link className={styles.homeLink}
          to="/"
          replace
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20 12H4m7-7-7 7 7 7" />
          </svg>
          {ERRORS.exit}
        </Link>
      )}
      <div className={styles.actions}>
        {!shouldReduceMotion && <p className={styles.hint}>{ERRORS.hint}</p>}
        {onRetry && (
          <button className={styles.retry}
            type="button"
            onClick={onRetry}
          >
            {ERRORS.retry}
          </button>
        )}
      </div>
    </section>
  );
}
