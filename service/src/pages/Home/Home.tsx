import { useMessages } from '../../i18n';
import { useEffect, useEffectEvent, useMemo, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { useLocation, useNavigate } from 'react-router';
import { getCategories } from '../../api/testService/tests';
import { SKELETON_COUNT } from '../../constants';
import type { ApiCategory } from '../../types';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useTests } from '../../hooks/useTests';
import { useScrollToElement } from '../../hooks/useLogoClick';
import Card from '../../components/Card/Card';
import CardSkeleton from '../../components/CardSkeleton/CardSkeleton';
import ErrorScreen from '../ErrorScreen/ErrorScreen';
import Hero from '../../components/Hero/Hero';
import StatusMessage from '../../components/StatusMessage/StatusMessage';
import styles from './Home.module.css';

export default function Home() {
  const { LOAD_ERROR, SEO, common, language, t } = useMessages();
  const [category, setCategory] = useState<ApiCategory | null>(null);
  const [categories, setCategories] = useState<ApiCategory[] | null>(null);
  const [categoriesFailed, setCategoriesFailed] = useState(false);
  const [categoriesAttempt, setCategoriesAttempt] = useState(0);
  const catalog = useTests('', 20);
  const filtered = useTests('', 20, { enabled: category !== null, categoryId: category?.id });
  const { tests: visible, status, retry } = category ? filtered : catalog;
  const loaded = status !== 'loading';
  const showSkeletons = !category && !loaded && visible.length === 0;
  const filtersReady = categories !== null || categoriesFailed;
  const filtersRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const scrollToElement = useScrollToElement();
  const wrapRef = useRef<HTMLDivElement>(null);
  usePageMeta(SEO.home);

  useEffect(() => {
    const controller = new AbortController();
    getCategories(controller.signal)
      .then((items) => {
        if (controller.signal.aborted) return;
        setCategories(items);
        setCategoriesFailed(false);
        setCategory((current) => items.find((item) => item.id === current?.id) ?? null);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setCategories(null);
        setCategory(null);
        setCategoriesFailed(true);
      });
    return () => controller.abort();
  }, [categoriesAttempt, language]);

  const retryCategories = () => {
    setCategoriesFailed(false);
    setCategoriesAttempt((attempt) => attempt + 1);
  };

  // ссылка «#categories»: прокрутить к фильтрам и подсветить их волной
  const scrollToCategories = useEffectEvent(() => {
    const el = filtersRef.current;
    if (location.hash !== '#categories' || !filtersReady || !el) return;
    scrollToElement(el, () => {
      el.focus({ preventScroll: true });
      el.classList.remove(styles.wave);
      void el.offsetWidth;
      el.classList.add(styles.wave);
      navigate('/', { replace: true, preventScrollReset: true });
    }, 4);
  });
  useEffect(() => {
    scrollToCategories();
  }, [location.key, filtersReady]);
  const gridRef = useRef<HTMLDivElement>(null);

  const featured = useMemo(() => catalog.tests.slice(0, 3), [catalog.tests]);

  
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

  if (catalog.offline && !category && location.pathname === '/') {
    return <ErrorScreen
      kind="OFF"
      meta={null}
      onRetry={() => {
        retry();
        if (categoriesFailed) retryCategories();
      }}
    />;
  }

  return (
    <div className={styles.home}>
      <h1 className={styles.srOnly}>{common.headline}</h1>
      {(featured.length > 0 || catalog.status === 'loading') && (
        <Hero
          tests={featured}
          loading={catalog.status === 'loading'}
        />
      )}

      <div className={styles.filters}
        ref={filtersRef}
        id="categories"
        tabIndex={-1}
        role="group"
        aria-label={common.filter}
        aria-busy={!filtersReady}
      >
        {categoriesFailed && (
          <button className={styles.filter}
            type="button"
            onClick={retryCategories}
          >
            {common.retry}
          </button>
        )}
        {categories?.length === 0 && <p>{common.noCategories}</p>}
        {categories?.map((item, i) => (
          <button className={styles.filter}
            key={item.id}
            type="button"
            style={{ '--i': i } as CSSProperties}
            aria-pressed={item.id === category?.id}
            onClick={() => setCategory(item.id === category?.id ? null : item)}
          >
            {item.title}
          </button>
        ))}
      </div>

      <MotionConfig
        reducedMotion="user"
      >
        {showSkeletons ? (
          <div className={`${styles.grid} ${styles.loadingGrid}`}
            aria-busy="true"
          >
            {Array.from({ length: SKELETON_COUNT }, (_, i) => <CardSkeleton
              key={i}
              index={i}
            />)}
          </div>
        ) : (
          <div className={styles.gridWrap}
            ref={wrapRef}
          >
            <div className={styles.grid}
              ref={gridRef}
              aria-busy={!loaded}
            >
              <AnimatePresence
                mode="popLayout"
                initial={false}
              >
                {visible.map((test, i) => (
                  <motion.div
                    key={test.id}
                    layout
                    initial={{ opacity: 0, y: 20, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.35, ease: [0.4, 0, 0.2, 1] } }}
                    transition={{
                      duration: 0.7,
                      ease: [0.22, 1, 0.36, 1],
                      delay: Math.min(i, 8) * 0.05,
                      layout: { type: 'spring', visualDuration: 0.7, bounce: 0 },
                    }}
                  >
                    <Card
                      test={test}
                    />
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

                {status === 'ready' && visible.length === 0 && (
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
