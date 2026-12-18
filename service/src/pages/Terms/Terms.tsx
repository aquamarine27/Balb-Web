import { useEffect, useEffectEvent, useRef } from 'react'
import { motion } from 'motion/react'
import { Link, useLocation } from 'react-router'
import { useLenis } from 'lenis/react'

import { CONTACTS, EASE, SEO, TERMS_ARRIVE, TERMS_TEXTS } from '../../constants'
import { useScrollToElement } from '../../hooks/useLogoClick'
import { usePageMeta } from '../../hooks/usePageMeta'
import { TERMS_INTRO, TERMS_SECTIONS, TERMS_UPDATED, type Block } from './termsContent'
import styles from './Terms.module.css'

const updated = new Date(TERMS_UPDATED).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })

const CONTACT_ROWS = [
  { label: TERMS_TEXTS.email, value: CONTACTS.email, href: `mailto:${CONTACTS.email}` },
  { label: TERMS_TEXTS.hours, value: CONTACTS.hours },
  { label: TERMS_TEXTS.reply, value: CONTACTS.reply },
]

function renderBlock(block: Block, i: number) {
  if (block === 'contacts')
    return (
      <address key={i} className={styles.contacts}>
        <dl>
          {CONTACT_ROWS.map((row) => (
            <div key={row.label} className={styles.contactRow}>
              <dt>{row.label}</dt>
              <dd>{row.href ? <a href={row.href} className={styles.contactLink}>{row.value}</a> : row.value}</dd>
            </div>
          ))}
        </dl>
      </address>
    )
  if (typeof block === 'string') return <p key={i}>{block}</p>
  return (
    <ul key={i}>
      {block.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

export default function Terms() {
  usePageMeta(SEO.terms)
  const location = useLocation()
  const directAnchor = location.key === 'default' && !!location.hash
  const scrollToElement = useScrollToElement()
  const lenis = useLenis()
  const arrivalKey = useRef(location.key)

  // ссылки вида /terms#cookies: доезжаем до раздела после того, как лейаут сбросит скролл
  const scrollToHash = useEffectEvent((arrive = false) => {
    const el = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)))
    if (!el) return
    lenis?.resize() // страница только что сменилась, lenis ещё помнит высоту прошлой
    scrollToElement(el, undefined, 1, arrive ? TERMS_ARRIVE : undefined)
  })
  useEffect(() => {
    if (location.key !== arrivalKey.current) {
      const frame = requestAnimationFrame(() => scrollToHash())
      return () => cancelAnimationFrame(frame)
    }
    const id = setTimeout(() => scrollToHash(true), TERMS_ARRIVE.delay)
    const cancel = () => clearTimeout(id)
    const events = ['wheel', 'touchstart', 'keydown'] as const
    events.forEach((e) => window.addEventListener(e, cancel, { once: true, passive: true }))
    return () => {
      cancel()
      events.forEach((e) => window.removeEventListener(e, cancel))
    }
  }, [location.key])

  return (
    <motion.article
      className={styles.card}
      initial={directAnchor ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: EASE }}
    >
      <header className={styles.head}>
        <p className={styles.eyebrow}>{TERMS_TEXTS.eyebrow}</p>
        <h1 className={styles.title}>{TERMS_TEXTS.title}</h1>
        <p className={styles.updated}>
          {TERMS_TEXTS.updated} <time dateTime={TERMS_UPDATED}>{updated}</time>
        </p>
        <p className={styles.intro}>{TERMS_INTRO}</p>
      </header>

      <nav className={styles.toc} aria-label={TERMS_TEXTS.contents}>
        <h2 className={styles.tocTitle}>{TERMS_TEXTS.contents}</h2>
        <ol>
          {TERMS_SECTIONS.map((s) => (
            <li key={s.id}>
              <Link to={{ hash: s.id }} replace preventScrollReset className={styles.tocLink}>
                {s.title}
              </Link>
            </li>
          ))}
        </ol>
      </nav>

      {TERMS_SECTIONS.map((s, i) => (
        <section key={s.id} id={s.id} className={styles.section} aria-labelledby={`${s.id}-title`}>
          <h2 id={`${s.id}-title`} className={styles.sectionTitle}>
            <span className={styles.num} aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
            {s.title}
          </h2>
          {s.body.map(renderBlock)}
        </section>
      ))}
    </motion.article>
  )
}
