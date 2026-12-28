import type { MouseEvent } from 'react';
import { Link, useNavigate } from 'react-router';

import { useMessages } from '../../i18n';
import { useLogoClick, useScrollToTop } from '../../hooks/useLogoClick';
import { onIntent } from '../../utils/lazyWithPreload';

import { Terms } from '../../pages/lazy';

import shared from '../../styles/Underline.module.css';
import styles from './Footer.module.css';

// Catalog links (Footer)
const SEARCH_PATH = '?search=';
const CATEGORIES_PATH = '/#categories';
const termsIntent = onIntent(Terms.preload);

export default function Footer() {
  const { footer } = useMessages();
  const handleLogoClick = useLogoClick();
  const scrollToTop = useScrollToTop();
  const navigate = useNavigate();

  const year = new Date().getFullYear();
  const navigation = [
    {
      title: footer.explore,
      links: [
        { label: footer.all, to: SEARCH_PATH, onClick: handleSearch },
        { label: footer.categories, to: CATEGORIES_PATH, onClick: handleCategories },
      ],
    },
    {
      title: footer.company,
      links: [
        { label: footer.subscription, to: '/terms#subscription', ...termsIntent },
        { label: footer.contact, to: '/terms#contact', ...termsIntent },
      ],
    },
  ];

  const legalLinks = [
    { label: footer.privacy, to: '/terms#privacy' },
    { label: footer.terms, to: '/terms' },
  ];

  function handleSearch(event: MouseEvent) {
    event.preventDefault();
    scrollToTop(() => navigate(SEARCH_PATH));
  }

  function handleCategories(event: MouseEvent) {
    event.preventDefault();
    navigate(CATEGORIES_PATH);
  }

  return (
    <footer className={styles.footer}>
      <div className={styles.main}>
        <div className={styles.brand}>
          <Link className={styles.logo}
            to="/"
            onClick={handleLogoClick}
          >
            Balb
          </Link>
          <p className={styles.tagline}>{footer.tagline}</p>
        </div>

        <nav className={styles.nav}
          aria-label={footer.nav}
        >
          {navigation.map((group) => (
            <div className={styles.navGroup}
              key={group.title}
            >
              <h3 className={styles.navTitle}>{group.title}</h3>
              <ul className={styles.navList}>
                {group.links.map(({ label, ...link }) => (
                  <li key={label}>
                    <Link className={`${styles.link} ${shared.underline}`}
                      {...link}
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className={styles.bottom}>
        <p>© {year} – {year + 1} {footer.rights}</p>
        <div className={styles.legal}>
          {legalLinks.map((link) => (
            <Link className={`${styles.link} ${shared.underline}`}
              key={link.label}
              to={link.to}
              {...termsIntent}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
