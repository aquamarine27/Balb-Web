import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'

import { ANSWER_LABELS } from '../../constants'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { buildDots, drawDots, spring, type Dot } from './dotField'
import styles from './AnswerSlider.module.css'

interface Props {
  value: number
  onChange: (value: number) => void
}

const KNOB = 76
const HALO = 6 
const INSET = KNOB / 2 + HALO
const STEP = 0.1 
const clamp = (v: number) => Math.min(1, Math.max(-1, v))
const labelFor = (v: number) => ANSWER_LABELS.find(([max]) => v <= max)?.[1] ?? ''


export default function AnswerSlider({ value, onChange }: Props) {
  const fieldRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const knobRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const anim = useRef({ pos: value, vel: 0, last: 0, target: value, dragging: false, frame: 0, dots: [] as Dot[], width: 0, height: 0 })
  const kick = useRef<() => void>(() => {})

  useEffect(() => {
    const field = fieldRef.current
    const canvas = canvasRef.current
    const knob = knobRef.current
    const ctx = canvas?.getContext('2d')
    if (!field || !canvas || !knob || !ctx) return
    const a = anim.current

    const render = (f = 1) => {
      const x = INSET + ((clamp(a.pos) + 1) / 2) * (a.width - INSET * 2)
      knob.style.transform = `translate(${x - KNOB / 2}px, -50%)`
      const style = getComputedStyle(field)
      return drawDots(ctx, a.dots, x, a.height / 2, KNOB / 2 + HALO, style.color, style.caretColor, f)
    }

    const tick = (now: number) => {
      const f = a.last ? Math.min(3, Math.max(0.25, (now - a.last) / 16.67)) : 1
      a.last = now
      if (reducedMotion) {
        a.pos = a.target
        a.vel = 0
      } else {
        ;[a.pos, a.vel] = spring(a.pos, a.vel, a.target, 0.07, 0.74, f)
      }
      if (Math.abs(a.target - a.pos) < 1e-4 && Math.abs(a.vel) < 1e-4) {
        a.pos = a.target
        a.vel = 0
      }
      const dotsMoving = render(f)
      a.frame = a.pos !== a.target || a.dragging || dotsMoving ? requestAnimationFrame(tick) : 0
      if (!a.frame) a.last = 0
    }
    kick.current = () => {
      if (!a.frame) a.frame = requestAnimationFrame(tick)
    }

    const resize = () => {
      const dpr = window.devicePixelRatio || 1
      a.width = field.clientWidth
      a.height = field.clientHeight
      canvas.width = a.width * dpr
      canvas.height = a.height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      a.dots = buildDots(a.width, a.height)
      kick.current()
    }

    const observer = new ResizeObserver(resize)
    observer.observe(field)
    const theme = new MutationObserver(() => kick.current())
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => {
      observer.disconnect()
      theme.disconnect()
      cancelAnimationFrame(a.frame)
      a.frame = 0
    }
  }, [reducedMotion])

  useEffect(() => {
    anim.current.target = value
    kick.current()
  }, [value])

  const valueAt = (clientX: number) => {
    const rect = fieldRef.current!.getBoundingClientRect()
    const v = ((clientX - rect.left - INSET) / (rect.width - INSET * 2)) * 2 - 1
    return Math.round(clamp(v) * 100) / 100
  }

  const onPointerDown = (e: PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    anim.current.dragging = true
    onChange(valueAt(e.clientX))
    // фокус для стрелок, но без рамки — она нужна только при управлении с клавиатуры
    knobRef.current?.focus({ preventScroll: true, focusVisible: false } as FocusOptions)
  }
  const onPointerMove = (e: PointerEvent) => anim.current.dragging && onChange(valueAt(e.clientX))
  const onPointerUp = () => {
    anim.current.dragging = false
  }

  const onKeyDown = (e: KeyboardEvent) => {
    const keys: Record<string, number> = { ArrowLeft: -STEP, ArrowDown: -STEP, ArrowRight: STEP, ArrowUp: STEP }
    if (e.key in keys) onChange(Math.round(clamp(value + keys[e.key]) * 100) / 100)
    else if (e.key === 'Home') onChange(-1)
    else if (e.key === 'End') onChange(1)
    else return
    e.preventDefault()
  }

  const label = labelFor(value)

  return (
    <div className={styles.slider}>
      <div className={styles.label} aria-hidden="true">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={label}
            initial={{ opacity: 0, y: 6, filter: 'blur(3px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -6, filter: 'blur(3px)' }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            {label}
          </motion.span>
        </AnimatePresence>
      </div>

      <div
        ref={fieldRef}
        className={styles.field}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
        <div
          ref={knobRef}
          className={styles.knob}
          role="slider"
          tabIndex={0}
          aria-label="Your answer"
          aria-valuemin={-1}
          aria-valuemax={1}
          aria-valuenow={value}
          aria-valuetext={label}
          onKeyDown={onKeyDown}
        />
      </div>
    </div>
  )
}
