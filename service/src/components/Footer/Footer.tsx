import { useMessages } from '../../i18n';
import type { MouseEvent } from 'react';
import { Link, useNavigate } from 'react-router';

import { useLogoClick, useScrollToTop } from '../../hooks/useLogoClick';
import { Terms } from '../../pages/lazy';
import { onIntent } from '../../utils/lazyWithPreload';
import shared from '../../styles/Underline.module.css';
import styles from './Footer.module.css';

export default function Footer() {
  const { footer } = useMessages();
  const NAV = [
    { title: footer.explore, links: [{ label: footer.all, to: '?search=' }, { label: footer.categories, to: '/#categories' }] },
    { title: footer.company, links: [{ label: footer.subscription, to: '/terms#subscription' }, { label: footer.contact, to: '/terms#contact' }] },
  ];

  const LEGAL = [
    { label: footer.privacy, to: '/terms#privacy' },
    { label: footer.terms, to: '/terms' },
  ];
  const year = new Date().getFullYear();
  const onLogoClick = useLogoClick();
  const scrollToTop = useScrollToTop();
  const navigate = useNavigate();

  
  const openSearch = (e: MouseEvent) => {
    e.preventDefault();
    scrollToTop(() => navigate('?search='));
  };

  const openCategories = (e: MouseEvent) => {
    e.preventDefault();
    navigate('/#categories');
  };

  return (
    <footer className={styles.footer}>
      <div className={styles.main}>
        <div className={styles.brand}>
          <Link to="/" className={styles.logo} onClick={onLogoClick}>
            Balb
          </Link>
          <p className={styles.tagline}>{footer.tagline}</p>
        </div>

        <nav className={styles.nav} aria-label={footer.nav}>
          {NAV.map((group) => (
            <div key={group.title} className={styles.navGroup}>
              <h3 className={styles.navTitle}>{group.title}</h3>
              <ul className={styles.navList}>
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className={`${styles.link} ${shared.underline}`}
                      {...(link.to.startsWith('/terms') ? onIntent(Terms.preload) : {})}
                      onClick={
                        link.to.startsWith('?search') ? openSearch : link.to === '/#categories' ? openCategories : undefined
                      }
                    >
                      {link.label}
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
          {LEGAL.map((link) => (
            <Link key={link.label} to={link.to} className={`${styles.link} ${shared.underline}`} {...onIntent(Terms.preload)}>
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
