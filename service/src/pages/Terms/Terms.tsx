import { useEffect, useEffectEvent, useRef } from 'react';
import { motion } from 'motion/react';
import { Link, useLocation } from 'react-router';
import { useLenis } from 'lenis/react';

import { EASE, TERMS_ARRIVE } from '../../constants';
import { useScrollToElement } from '../../hooks/useLogoClick';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useMessages } from '../../i18n';

import type { Block } from './termsContent';
import * as en from './termsContent';
import * as ru from './termsContent.ru';

import styles from './Terms.module.css';

function renderBlock(block: Block, position: number, contacts: { label: string; value: string; href?: string }[]) {
  if (block === 'contacts') {
    return (
      <address className={styles.contacts}
        key={position}
      >
        <dl>
          {contacts.map((row) => (
            <div className={styles.contactRow}
              key={row.label}
            >
              <dt>{row.label}</dt>
              <dd>
                {row.href ? (
                  <a className={styles.contactLink}
                    href={row.href}
                  >
                    {row.value}
                  </a>
                ) : (
                  row.value
                )}
              </dd>
            </div>
          ))}
        </dl>
      </address>
    );
  }

  if (typeof block === 'string') return <p key={position}>{block}</p>;
  return (
    <ul key={position}>
      {block.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export default function Terms() {
  const { SEO, TERMS_TEXTS, CONTACTS, language } = useMessages();
  usePageMeta(SEO.terms);
  const location = useLocation();
  const scrollToElement = useScrollToElement();
  const lenis = useLenis();
  const arrivalKey = useRef(location.key);

  const isDirectAnchor = location.key === 'default' && Boolean(location.hash);
  const { TERMS_INTRO, TERMS_SECTIONS } = language === 'ru' ? ru : en;
  const updated = new Date(en.TERMS_UPDATED).toLocaleDateString(language === 'en' ? 'en-US' : language, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });

  const contacts = [
    { label: TERMS_TEXTS.email, value: CONTACTS.email, href: `mailto:${CONTACTS.email}` },
    { label: TERMS_TEXTS.hours, value: CONTACTS.hours },
    { label: TERMS_TEXTS.reply, value: CONTACTS.reply },
  ];

  // Anchor scrolling (Terms)
  const scrollToHash = useEffectEvent((isArrival = false) => {
    const element = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!element) return;
    lenis?.resize();
    scrollToElement(element, undefined, 1, isArrival ? TERMS_ARRIVE : undefined);
  });

  useEffect(() => {
    if (location.key !== arrivalKey.current) {
      const frame = requestAnimationFrame(() => scrollToHash());
      return () => cancelAnimationFrame(frame);
    }

    const timer = setTimeout(() => scrollToHash(true), TERMS_ARRIVE.delay);
    const handleCancel = () => clearTimeout(timer);
    const events = ['wheel', 'touchstart', 'keydown'] as const;
    events.forEach((event) => window.addEventListener(event, handleCancel, { once: true, passive: true }));
    return () => {
      handleCancel();
      events.forEach((event) => window.removeEventListener(event, handleCancel));
    };
  }, [location.key]);

  return (
    <motion.article className={styles.card}
      initial={isDirectAnchor ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: EASE }}
    >
      <header className={styles.head}>
        <p className={styles.eyebrow}>{TERMS_TEXTS.eyebrow}</p>
        <h1 className={styles.title}>{TERMS_TEXTS.title}</h1>
        <p className={styles.updated}>
          {TERMS_TEXTS.updated} <time dateTime={en.TERMS_UPDATED}>{updated}</time>
        </p>
        <p className={styles.intro}>{TERMS_INTRO}</p>
      </header>

      <nav className={styles.toc}
        aria-label={TERMS_TEXTS.contents}
      >
        <h2 className={styles.tocTitle}>{TERMS_TEXTS.contents}</h2>
        <ol>
          {TERMS_SECTIONS.map((section) => (
            <li key={section.id}>
              <Link className={styles.tocLink}
                to={{ hash: section.id }}
                replace
                preventScrollReset
              >
                {section.title}
              </Link>
            </li>
          ))}
        </ol>
      </nav>

      {TERMS_SECTIONS.map((section, position) => (
        <section className={styles.section}
          key={section.id}
          id={section.id}
          aria-labelledby={`${section.id}-title`}
        >
          <h2 className={styles.sectionTitle}
            id={`${section.id}-title`}
          >
            <span className={styles.num}
              aria-hidden="true"
            >
              {String(position + 1).padStart(2, '0')}
            </span>
            {section.title}
          </h2>
          {section.body.map((block, index) => renderBlock(block, index, contacts))}
        </section>
      ))}
    </motion.article>
  );
}
