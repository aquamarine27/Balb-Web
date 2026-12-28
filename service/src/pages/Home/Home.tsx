import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { useLocation } from 'react-router';

import { getCategories } from '../../api/testService/tests';
import { EASE, SKELETON_COUNT } from '../../constants';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useTests } from '../../hooks/useTests';
import { useMessages } from '../../i18n';
import type { ApiCategory } from '../../types';

import Card from '../../components/Card/Card';
import CardSkeleton from '../../components/CardSkeleton/CardSkeleton';
import Hero from '../../components/Hero/Hero';
import StatusMessage from '../../components/StatusMessage/StatusMessage';
import ErrorScreen from '../ErrorScreen/ErrorScreen';

import CategoryFilters from './parts/CategoryFilters';

import styles from './Home.module.css';

// Catalog limits (Home)
const CATALOG_LIMIT = 20;
const FEATURED_COUNT = 3;

// Card animation (Home)
const MAX_STAGGER_INDEX = 8;
const STAGGER_DELAY = 0.05;

export default function Home() {
  const { LOAD_ERROR, SEO, common, language, t } = useMessages();
  const [category, setCategory] = useState<ApiCategory | null>(null);
  const [categories, setCategories] = useState<ApiCategory[] | null>(null);
  const [hasCategoryError, setHasCategoryError] = useState(false);
  const [categoriesAttempt, setCategoriesAttempt] = useState(0);
  const catalog = useTests('', CATALOG_LIMIT);
  const filtered = useTests('', CATALOG_LIMIT, { enabled: category !== null, categoryId: category?.id });
  const location = useLocation();
  const wrapRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const featured = useMemo(() => catalog.tests.slice(0, FEATURED_COUNT), [catalog.tests]);

  const { tests: visibleTests, status, retry } = category ? filtered : catalog;
  const isLoading = status === 'loading';
  const isCatalogLoading = catalog.status === 'loading';
  const showHero = featured.length > 0 || isCatalogLoading;
  const showSkeletons = !category && isLoading && visibleTests.length === 0;
  const showEmpty = status === 'ready' && visibleTests.length === 0;
  const showOffline = catalog.offline && !category && location.pathname === '/';

  usePageMeta(SEO.home);

  useEffect(() => {
    const controller = new AbortController();
    getCategories(controller.signal)
      .then((items) => {
        if (controller.signal.aborted) return;
        setCategories(items);
        setHasCategoryError(false);
        setCategory((current) => items.find((item) => item.id === current?.id) ?? null);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setCategories(null);
        setCategory(null);
        setHasCategoryError(true);
      });
    return () => controller.abort();
  }, [categoriesAttempt, language]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const grid = gridRef.current;
    if (!wrap || !grid) return;

    let height = 0;
    const observer = new ResizeObserver(([entry]) => {
      const next = entry.borderBoxSize[0].blockSize;
      wrap.style.transitionDelay = next < height ? '0.3s' : '0s';
      wrap.style.height = `${next}px`;
      height = next;
    });
    observer.observe(grid);
    return () => observer.disconnect();
  }, [showSkeletons, catalog.offline]);

  const handleRetryCategories = () => {
    setHasCategoryError(false);
    setCategoriesAttempt((attempt) => attempt + 1);
  };

  const handleRetry = () => {
    retry();
    if (hasCategoryError) handleRetryCategories();
  };

  if (showOffline) {
    return (
      <ErrorScreen
        kind="OFF"
        meta={null}
        onRetry={handleRetry}
      />
    );
  }

  return (
    <div className={styles.home}>
      <h1 className={styles.srOnly}>{common.headline}</h1>
      {showHero && <Hero tests={featured} loading={isCatalogLoading} />}

      <CategoryFilters
        categories={categories}
        category={category}
        hasError={hasCategoryError}
        onRetry={handleRetryCategories}
        onChange={setCategory}
      />

      <MotionConfig reducedMotion="user">
        {showSkeletons ? (
          <div className={`${styles.grid} ${styles.loadingGrid}`}
            aria-busy="true"
          >
            {Array.from({ length: SKELETON_COUNT }, (_, index) => (
              <CardSkeleton key={index} index={index} />
            ))}
          </div>
        ) : (
          <div className={styles.gridWrap}
            ref={wrapRef}
          >
            <div className={styles.grid}
              ref={gridRef}
              aria-busy={isLoading}
            >
              <AnimatePresence mode="popLayout" initial={false}>
                {visibleTests.map((test, index) => (
                  <motion.div
                    key={test.id}
                    layout
                    initial={{ opacity: 0, y: 20, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.35, ease: [0.4, 0, 0.2, 1] } }}
                    transition={{
                      duration: 0.7,
                      ease: EASE,
                      delay: Math.min(index, MAX_STAGGER_INDEX) * STAGGER_DELAY,
                      layout: { type: 'spring', visualDuration: 0.7, bounce: 0 },
                    }}
                  >
                    <Card test={test} />
                  </motion.div>
                ))}

                {status === 'error' && (
                  <StatusMessage
                    key="error"
                    tone="error"
                    title={LOAD_ERROR.title}
                    text={LOAD_ERROR.text}
                    action={{ label: LOAD_ERROR.action, onClick: retry }}
                  />
                )}

                {showEmpty && (
                  <StatusMessage
                    key="empty"
                    title={category ? t('common.empty', { title: category.title }) : common.noTests}
                    text={common.soon}
                    action={category ? { label: common.all, onClick: () => setCategory(null) } : undefined}
                  />
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </MotionConfig>
    </div>
  );
}
