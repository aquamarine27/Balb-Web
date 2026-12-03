import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { useLocation, useNavigate } from 'react-router'
import { searchTests } from '../../api/testService/tests'
import { CATEGORIES } from '../../constants'
import { useScrollToElement } from '../../hooks/useLogoClick'
import Card from '../../components/Card/Card'
import Hero from '../../components/Hero/Hero'
import type { Quiz } from '../../types'
import styles from './Home.module.css'

export default function Home() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [category, setCategory] = useState<string | null>(null)
  const [loaded, setLoaded] = useState(false)
  const filtersRef = useRef<HTMLDivElement>(null)
  const location = useLocation()
  const navigate = useNavigate()
  const scrollToElement = useScrollToElement()
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = filtersRef.current
    if (location.hash !== '#categories' || !loaded || !el) return
    scrollToElement(el, () => {
      el.focus({ preventScroll: true })
      el.classList.remove(styles.wave)
      void el.offsetWidth
      el.classList.add(styles.wave)
      navigate('/', { replace: true, preventScrollReset: true })
    }, 4)
  }, [location.key, loaded])
  const gridRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const controller = new AbortController()
    searchTests('', 20, controller.signal)
      .then(({ quizzes }) => setQuizzes(quizzes))
      .catch(() => {})
      .finally(() => !controller.signal.aborted && setLoaded(true))
    return () => controller.abort()
  }, [])

  
  const categories = CATEGORIES
  const featured = useMemo(() => quizzes.slice(0, 3), [quizzes])
  const visible = category ? quizzes.filter((quiz) => quiz.category === category) : quizzes

  
  useEffect(() => {
    const wrap = wrapRef.current
    const grid = gridRef.current
    if (!wrap || !grid) return
    const observer = new ResizeObserver(() => {
      const next = grid.offsetHeight
      wrap.style.transitionDelay = next < wrap.offsetHeight ? '0.3s' : '0s'
      wrap.style.height = `${next}px`
    })
    observer.observe(grid)
    return () => observer.disconnect()
  }, [])

  return (
    <div className={styles.home}>
      <title>Balb · Quizzes about you and your friends</title>
      <h1 className={styles.srOnly}>Balb — quizzes about you and your friends</h1>
      {featured.length > 0 && <Hero quizzes={featured} />}

      <div
        ref={filtersRef}
        id="categories"
        tabIndex={-1}
        className={styles.filters}
        role="group"
        aria-label="Filter by category"
      >
        {categories.map((name, i) => (
          <button
            key={name}
            type="button"
            className={styles.filter}
            style={{ '--i': i } as CSSProperties}
            aria-pressed={name === category}
            onClick={() => setCategory(name === category ? null : name)}
          >
            {name}
          </button>
        ))}
      </div>

      <MotionConfig reducedMotion="user">
        <div ref={wrapRef} className={styles.gridWrap}>
          <div ref={gridRef} className={styles.grid}>
            <AnimatePresence mode="popLayout">
              {visible.map((quiz, i) => (
                <motion.div
                  key={quiz.id}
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
                  <Card quiz={quiz} />
                </motion.div>
              ))}

              {loaded && visible.length === 0 && (
                <motion.div
                  key="empty"
                  className={styles.empty}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.3 } }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.25 }}
                >
                  <div className={styles.ghosts} aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </div>
                  <p className={styles.emptyTitle}>
                    {category ? `No ${category} quizzes yet` : 'No quizzes yet'}
                  </p>
                  <p className={styles.emptyText}>New ones are on the way, check back soon</p>
                  {category && (
                    <button type="button" className={styles.showAll} onClick={() => setCategory(null)}>
                      Show all quizzes
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </MotionConfig>
    </div>
  )
}
