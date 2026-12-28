import { useEffect, useEffectEvent, useRef, type CSSProperties } from 'react';
import { useLocation, useNavigate } from 'react-router';

import { useScrollToElement } from '../../../hooks/useLogoClick';
import { useMessages } from '../../../i18n';
import type { ApiCategory } from '../../../types';

import styles from '../Home.module.css';

interface Props {
  categories: ApiCategory[] | null;
  category: ApiCategory | null;
  hasError: boolean;
  onRetry: () => void;
  onChange: (category: ApiCategory | null) => void;
}

// Filter offset (rem)
const FILTER_GAP = 4;

export default function CategoryFilters({ categories, category, hasError, onRetry, onChange }: Props) {
  const { common } = useMessages();
  const filtersRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const scrollToElement = useScrollToElement();

  const areFiltersReady = categories !== null || hasError;

  // Category anchor (Footer)
  const scrollToCategories = useEffectEvent(() => {
    const filters = filtersRef.current;
    if (location.hash !== '#categories' || !areFiltersReady || !filters) return;
    scrollToElement(filters, () => {
      filters.focus({ preventScroll: true });
      filters.classList.remove(styles.wave);
      void filters.offsetWidth;
      filters.classList.add(styles.wave);
      navigate('/', { replace: true, preventScrollReset: true });
    }, FILTER_GAP);
  });

  useEffect(() => {
    scrollToCategories();
  }, [location.key, areFiltersReady]);

  const handleCategoryClick = (item: ApiCategory) => {
    onChange(item.id === category?.id ? null : item);
  };

  return (
    <div className={styles.filters}
      ref={filtersRef}
      id="categories"
      tabIndex={-1}
      role="group"
      aria-label={common.filter}
      aria-busy={!areFiltersReady}
    >
      {hasError && (
        <button className={styles.filter}
          type="button"
          onClick={onRetry}
        >
          {common.retry}
        </button>
      )}
      {categories?.length === 0 && <p>{common.noCategories}</p>}
      {categories?.map((item, index) => (
        <button className={styles.filter}
          key={item.id}
          type="button"
          style={{ '--i': index } as CSSProperties}
          aria-pressed={item.id === category?.id}
          onClick={() => handleCategoryClick(item)}
        >
          {item.title}
        </button>
      ))}
    </div>
  );
}
