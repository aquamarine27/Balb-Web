import { useEffect, useLayoutEffect, useRef } from 'react';
import { Link, useLocation, useOutletContext } from 'react-router';

import { useMediaQuery } from '../../hooks/useMediaQuery';
import { usePageMeta, type PageMeta } from '../../hooks/usePageMeta';
import { useMessages } from '../../i18n';
import { mountLife, type Seed } from './life';
import styles from './ErrorScreen.module.css';

interface Props {
  kind: Seed;
  onRetry?: () => void;
  meta?: PageMeta | null;
}

export default function ErrorScreen({ kind, onRetry, meta }: Props) {
  const { ERRORS, SEO } = useMessages();
  const { title, text } = ERRORS[kind];
  const { pathname } = useLocation();
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const canvas = useRef<HTMLCanvasElement>(null);
  const fullscreen = useOutletContext<((value: boolean) => void) | undefined>();
  usePageMeta(
    meta === undefined
      ? kind === '404'
        ? SEO.notFound
        : {
            title: title + ' · Balb',
            description: text,
            noindex: true,
          }
      : meta,
  );

  useLayoutEffect(() => {
    fullscreen?.(true);
    window.scrollTo(0, 0);
    return () => fullscreen?.(false);
  }, [fullscreen]);

  useEffect(() => {
    if (canvas.current) return mountLife(canvas.current, kind);
  }, [kind]);

  return (
    <section className={styles.screen}
      aria-labelledby="error-title"
    >
      <div className={styles.header}>
        {pathname !== '/' && (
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
      <button className={styles.field}
        type="button"
        disabled={reduced}
        aria-label={reduced ? kind : kind + '. ' + ERRORS.hint}
      >
        <canvas
          ref={canvas}
          aria-hidden="true"
        />
      </button>
      <div className={styles.copy}>
        <h1
          id="error-title"
        >{title}</h1>
        <p>{text}</p>
      </div>
      <div className={styles.actions}>
        {!reduced && <p className={styles.hint}>{ERRORS.hint}</p>}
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
