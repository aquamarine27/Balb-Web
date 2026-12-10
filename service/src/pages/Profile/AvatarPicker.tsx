import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type WheelEvent } from 'react'
import { useLenis } from 'lenis/react'
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from 'motion/react'

import { AVATARS, AVATAR_BACKGROUNDS } from '../../components/Avatar/catalog'
import avatarStyles from '../../components/Avatar/Avatar.module.css'
import { getErrorCode } from '../../api/authService/auth'
import { PROFILE_ERRORS, PROFILE_TEXTS } from '../../constants'
import styles from './AvatarPicker.module.css'

interface Props {
  avatarIndex: number
  backgroundIndex: number
  onClose: () => void
  onSave: (avatarIndex: number, backgroundIndex: number) => Promise<void>
}

interface Swipe {
  id: number
  x: number
  y: number
  track?: { axis: Axis; position: number; step: number }
}

type Axis = 'x' | 'y'

const TRACK_THRESHOLD = 7
const WHEEL_SETTLE_DELAY = 120
const SETTLE_DELAY = 650
const PICKER_SPRING = { stiffness: 280, damping: 29, mass: 0.72 }
// Дублируем палитру, чтобы перестановка круга происходила уже за видимым краем.
const BACKGROUND_TRACK = [...AVATAR_BACKGROUNDS, ...AVATAR_BACKGROUNDS]
const wrap = (index: number, count: number) => ((index % count) + count) % count
const offsetFrom = (position: number, current: number, count: number) => {
  const half = count / 2
  return wrap(position - current + half, count) - half
}

const avatarPosition = (index: number) => Math.max(0, AVATARS.findIndex((item) => item.index === index))
const backgroundPosition = (index: number) => Math.max(0, AVATAR_BACKGROUNDS.findIndex((item) => item.index === index))

function itemStep(rail: HTMLDivElement, axis: Axis) {
  const diameter = rail.querySelector<HTMLElement>(`.${styles.figure}`)?.offsetWidth ?? 0
  if (axis === 'y') return Math.max(1, (rail.clientHeight - diameter) / 4)
  const width = rail.querySelector<HTMLElement>(`.${styles.colorTrack}`)?.offsetWidth ?? 0
  return Math.max(1, (width - diameter) / 2)
}

function BackgroundLayer({ index, scroll }: { index: number; scroll: MotionValue<number> }) {
  const color = AVATAR_BACKGROUNDS[index]
  const opacity = useTransform(scroll, (position) => {
    const count = AVATAR_BACKGROUNDS.length
    const whole = Math.floor(position)
    const from = wrap(whole, count)
    const to = wrap(from + 1, count)
    const mix = position - whole
    // Нижний слой целиком закрывает фон, верхний задаёт долю смешивания.
    if (index === from) return from < to ? 1 : 1 - mix
    if (index === to && mix > 0) return to < from ? 1 : mix
    return 0
  })
  return (
    <motion.span
      className={`${styles.figureColor} ${avatarStyles.swatch} ${avatarStyles.shimmer}`}
      style={{ opacity }}
      data-color={color.color}
    />
  )
}

function BackgroundOption({ index, current, scroll, disabled, onSelect }: {
  index: number
  current: number
  scroll: MotionValue<number>
  disabled: boolean
  onSelect: () => void
}) {
  const item = BACKGROUND_TRACK[index]
  const offset = useTransform(scroll, (position) => offsetFrom(index, position, BACKGROUND_TRACK.length))
  const distance = useTransform(offset, Math.abs)
  const scale = useTransform(distance, [0, 1, 1.95], [0.83, 0.72, 0.55])
  const opacity = useTransform(distance, [0, 0.06, 0.28, 1.14, 1.95], [0, 0, 0.78, 0.78, 0])
  const blur = useTransform(distance, [0, 1, 1.95], [0, 0.55, 1.8])
  const pointerEvents = useTransform(distance, (value) => value > 0.28 && value < 1.55 ? 'auto' : 'none')
  const x = useMotionTemplate`calc(-50% + ${offset} * var(--color-step))`
  const filter = useMotionTemplate`blur(${blur}px)`
  const selectedOffset = offsetFrom(index, current, BACKGROUND_TRACK.length)
  const isOffscreen = Math.abs(selectedOffset) > 1

  return (
    <motion.button
      type="button"
      className={`${styles.color} ${avatarStyles.swatch} ${avatarStyles.shimmer}`}
      style={{ x, y: '-50%', scale, opacity, filter, pointerEvents }}
      data-color={item.color}
      aria-label={item.label}
      aria-pressed={selectedOffset === 0}
      aria-hidden={isOffscreen || undefined}
      tabIndex={selectedOffset === 0 || isOffscreen ? -1 : undefined}
      data-picker-control
      disabled={disabled}
      onClick={onSelect}
    />
  )
}

function AvatarOption({ index, current, scroll, disabled, onSelect }: {
  index: number
  current: number
  scroll: MotionValue<number>
  disabled: boolean
  onSelect: () => void
}) {
  const item = AVATARS[index]
  const offset = useTransform(scroll, (position) => offsetFrom(index, position, AVATARS.length))
  const distance = useTransform(offset, Math.abs)
  const scale = useTransform(distance, [0, 1, 2, 2.8], [1, 0.71, 0.54, 0.47])
  const opacity = useTransform(distance, [0, 1, 2, 2.6], [1, 0.83, 0.34, 0])
  const blur = useTransform(distance, [0, 1, 2], [0, 0.45, 2.6])
  const zIndex = useTransform(distance, (value) => Math.round((3.5 - value) * 10))
  const pointerEvents = useTransform(distance, (value) => value < 2.25 ? 'auto' : 'none')
  const y = useMotionTemplate`calc(-50% + ${offset} * var(--avatar-step))`
  const filter = useMotionTemplate`blur(${blur}px)`
  const isOffscreen = Math.abs(offsetFrom(index, current, AVATARS.length)) > 2

  return (
    <motion.button
      type="button"
      className={styles.figure}
      style={{ x: '-50%', y, scale, opacity, filter, zIndex, pointerEvents }}
      aria-label={item.label}
      aria-pressed={index === current}
      aria-hidden={isOffscreen || undefined}
      tabIndex={index === current || isOffscreen ? -1 : undefined}
      data-picker-control
      disabled={disabled}
      onClick={onSelect}
    >
      <img className={avatarStyles.art} src={item.image} alt="" draggable={false} />
    </motion.button>
  )
}

export default function AvatarPicker({ avatarIndex, backgroundIndex, onClose, onSave }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const railRef = useRef<HTMLDivElement>(null)
  const lenis = useLenis()
  const reducedMotion = useReducedMotion()
  const [avatar, setAvatar] = useState(() => avatarPosition(avatarIndex))
  const [backgroundSlot, setBackgroundSlot] = useState(() => backgroundPosition(backgroundIndex))
  const [tracking, setTracking] = useState(false)
  const [saving, setSaving] = useState(false)
  const [closing, setClosing] = useState(false)
  const [failure, setFailure] = useState<{ selection: number; message: string } | null>(null)
  const swipe = useRef<Swipe | null>(null)
  const dragged = useRef(false)
  const wheel = useRef<{ axis: Axis; timer: number } | null>(null)
  const avatarOffset = useMotionValue(avatar)
  const backgroundOffset = useMotionValue(backgroundSlot)
  const avatarSpring = useSpring(avatarOffset, PICKER_SPRING)
  const backgroundSpring = useSpring(backgroundOffset, PICKER_SPRING)
  const offsets = { x: backgroundOffset, y: avatarOffset }
  const scrolls = reducedMotion ? offsets : { x: backgroundSpring, y: avatarSpring }
  const background = wrap(backgroundSlot, AVATAR_BACKGROUNDS.length)
  const selection = avatar * AVATAR_BACKGROUNDS.length + background
  const changed = avatar !== avatarPosition(avatarIndex) || background !== backgroundPosition(backgroundIndex)
  const error = failure?.selection === selection ? failure.message : null

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.showModal()
    railRef.current?.focus({ preventScroll: true })
    lenis?.stop()
    return () => {
      window.clearTimeout(wheel.current?.timer)
      dialog.close()
      lenis?.start()
    }
  }, [lenis])

  const saveSelection = useEffectEvent(async () => {
    setSaving(true)
    try {
      await onSave(AVATARS[avatar].index, AVATAR_BACKGROUNDS[background].index)
    } catch (err) {
      const message = getErrorCode(err) === 'network' ? PROFILE_ERRORS.network : PROFILE_TEXTS.saveError
      setFailure({ selection, message })
      setClosing(false)
    } finally {
      setSaving(false)
    }
  })

  const closePicker = useEffectEvent(onClose)

  useEffect(() => {
    if (saving || tracking || error) return
    if (!changed) {
      if (closing) closePicker()
      return
    }
    const timer = window.setTimeout(() => void saveSelection(), closing ? 0 : SETTLE_DELAY)
    return () => window.clearTimeout(timer)
  }, [selection, changed, saving, tracking, closing, error])

  const select = (axis: Axis, next: number) => {
    const target = Math.round(next)
    offsets[axis].set(target)
    if (axis === 'y') setAvatar(wrap(target, AVATARS.length))
    else setBackgroundSlot(target)
    setFailure(null)
  }

  const finishWheel = () => {
    const active = wheel.current
    if (!active) return
    window.clearTimeout(active.timer)
    wheel.current = null
    select(active.axis, offsets[active.axis].get())
    setTracking(false)
  }

  const requestClose = () => {
    if (wheel.current) {
      finishWheel()
      setClosing(true)
      return
    }
    const track = swipe.current?.track
    if (track) {
      swipe.current = null
      select(track.axis, offsets[track.axis].get())
      setTracking(false)
      setClosing(true)
      return
    }
    if (!saving && (!changed || error)) onClose()
    else setClosing(true)
  }

  const step = (axis: Axis, direction: number) => {
    if (closing) return
    finishWheel()
    select(axis, Math.round(offsets[axis].get()) + direction)
  }

  const selectItem = (axis: Axis, index: number) => {
    finishWheel()
    const center = Math.round(offsets[axis].get())
    const count = axis === 'y' ? AVATARS.length : BACKGROUND_TRACK.length
    select(axis, center + offsetFrom(index, center, count))
  }

  const handleKey = (event: KeyboardEvent<HTMLDialogElement>) => {
    const key = event.key
    if (key !== 'ArrowUp' && key !== 'ArrowDown' && key !== 'ArrowLeft' && key !== 'ArrowRight') return
    event.preventDefault()
    step(key === 'ArrowUp' || key === 'ArrowDown' ? 'y' : 'x', key === 'ArrowUp' || key === 'ArrowLeft' ? -1 : 1)
  }

  const startSwipe = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || event.button !== 0 || closing) return
    finishWheel()
    dragged.current = false
    swipe.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    }
  }

  const moveSwipe = (event: PointerEvent<HTMLDivElement>) => {
    const start = swipe.current
    if (start?.id !== event.pointerId) return
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    const rail = event.currentTarget
    if (!start.track) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < TRACK_THRESHOLD) return
      const axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
      start.track = { axis, position: scrolls[axis].get(), step: itemStep(rail, axis) }
      dragged.current = true
      rail.setPointerCapture(event.pointerId)
      setTracking(true)
    }
    const { axis, position, step } = start.track
    offsets[axis].set(position - (axis === 'x' ? dx : dy) / step)
  }

  const finishSwipe = (event: PointerEvent<HTMLDivElement>) => {
    const start = swipe.current
    if (start?.id !== event.pointerId) return
    swipe.current = null
    if (!start.track) return
    setTracking(false)
    const { axis, position, step } = start.track
    const released = event.type === 'pointerup'
    const target = offsets[axis]
    const velocity = released && !reducedMotion ? target.getVelocity() : 0
    const glide = Math.max(-2, Math.min(2, velocity * 0.12))
    const distance = axis === 'x' ? event.clientX - start.x : event.clientY - start.y
    select(axis, (released ? position - distance / step : target.get()) + glide)
  }

  const handleWheel = (event: WheelEvent<HTMLDivElement>) => {
    const amount = Math.hypot(event.deltaX, event.deltaY)
    if (closing || swipe.current || amount === 0) return
    const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY)
    const axis = horizontal || event.shiftKey ? 'x' : 'y'
    if (wheel.current && wheel.current.axis !== axis) finishWheel()
    const step = itemStep(event.currentTarget, axis)
    const units = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? step : 1
    const delta = horizontal ? event.deltaX : event.deltaY
    offsets[axis].set(offsets[axis].get() + (delta * units) / step)
    setTracking(true)
    window.clearTimeout(wheel.current?.timer)
    wheel.current = { axis, timer: window.setTimeout(finishWheel, WHEEL_SETTLE_DELAY) }
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-label={PROFILE_TEXTS.avatarPicker}
      aria-describedby="avatar-picker-controls"
      onKeyDown={handleKey}
      onClick={(event) => {
        if (event.target instanceof Element && !event.target.closest('[data-picker-control]')) requestClose()
      }}
      onCancel={(event) => {
        event.preventDefault()
        requestClose()
      }}
    >
      <div className={styles.panel}>
        <p id="avatar-picker-controls" className={styles.srOnly}>{PROFILE_TEXTS.avatarControls}</p>
        <p className={styles.srOnly} aria-live="polite">
          {AVATARS[avatar].label}, {AVATAR_BACKGROUNDS[background].label}
        </p>
        <div
          ref={railRef}
          className={styles.rail}
          tabIndex={0}
          onPointerDown={startSwipe}
          onPointerMove={moveSwipe}
          onPointerUp={finishSwipe}
          onPointerCancel={finishSwipe}
          onLostPointerCapture={(event) => {
            if (event.target === event.currentTarget) finishSwipe(event)
          }}
          onWheel={handleWheel}
          onClickCapture={(event) => {
            if (event.detail === 0 || !dragged.current) return
            event.stopPropagation()
            dragged.current = false
          }}
        >
          <div className={styles.avatarTrack} data-picker-control aria-hidden="true" />
          <div className={styles.colorTrack} data-picker-control aria-hidden="true" />
          <div role="group" aria-label={PROFILE_TEXTS.chooseBackground}>
            {BACKGROUND_TRACK.map((_, index) => (
              <BackgroundOption
                key={index}
                index={index}
                current={backgroundSlot}
                scroll={scrolls.x}
                disabled={closing}
                onSelect={() => selectItem('x', index)}
              />
            ))}
          </div>
          <div className={styles.centerBackground} aria-hidden="true">
            {AVATAR_BACKGROUNDS.map((color, index) => (
              <BackgroundLayer key={color.index} index={index} scroll={scrolls.x} />
            ))}
          </div>
          <div role="group" aria-label={PROFILE_TEXTS.chooseAvatar}>
            {AVATARS.map((item, index) => (
              <AvatarOption
                key={item.index}
                index={index}
                current={avatar}
                scroll={scrolls.y}
                disabled={closing}
                onSelect={() => selectItem('y', index)}
              />
            ))}
          </div>
        </div>
        {error && (
          <div className={styles.error}>
            <p role="alert">{error}</p>
            <button type="button" className={styles.retry} data-picker-control onClick={() => setFailure(null)}>{PROFILE_TEXTS.retryAvatar}</button>
          </div>
        )}
      </div>
    </dialog>
  )
}
