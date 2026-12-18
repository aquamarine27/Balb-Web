import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'

import { getErrorCode, updateProfile } from '../../api/authService/auth'
import Avatar from '../../components/Avatar/Avatar'
import { EASE, PROFILE_ERRORS, PROFILE_TEXTS, SEO } from '../../constants'
import { validateUsername } from '../../utils/validateUsername'
import { useAuth } from '../../hooks/useAuth'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { usePageMeta } from '../../hooks/usePageMeta'
import { useSize } from '../../hooks/useSize'
import AvatarPicker from './AvatarPicker'
import styles from './Profile.module.css'

const ICONS = {
  name: 'M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm8 5h3m-3 3h3m-3 3h2m-9 1v-1a2 2 0 0 1 4 0v1m0-7a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  email: 'M3 6h18v12H3z M3 6l9 7 9-7 M3 18l6-6m6 0 6 6',
  resetPassword: 'M9 13a5 5 0 1 1 6 0v3h-2v2h2v2l-3 2-3-2Zm4-5a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z',
  saved: 'M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16l-6-4-6 4Z',
}

function ProfileIcon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  )
}

export default function Profile() {
  const { user, signIn, signOut } = useAuth()
  const navigate = useNavigate()
  const [leaving, setLeaving] = useState(false)
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState('')
  const [error, setError] = useState<string>()
  const [saving, setSaving] = useState(false)
  const [choosingAvatar, setChoosingAvatar] = useState(false)
  const [nameContentRef, nameContentSize] = useSize<HTMLDivElement>()
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const nameTransition = { duration: reducedMotion ? 0 : 0.45, ease: EASE }
  usePageMeta(SEO.profile)

  if (!user) return null

  const handleSignOut = async () => {
    setLeaving(true)
    await signOut()
    navigate('/', { replace: true })
  }

  const startEdit = () => {
    setName(user.username)
    setError(undefined)
    setEditing(true)
  }

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    if (saving) return
    const next = name.trim()
    const message = validateUsername(next)
    if (message) return setError(message)
    if (next === user.username) return setEditing(false)

    setSaving(true)
    try {
      signIn(await updateProfile({ username: next }))
      setEditing(false)
    } catch (err) {
      setError(PROFILE_ERRORS[getErrorCode(err)] ?? PROFILE_TEXTS.saveError)
    } finally {
      setSaving(false)
    }
  }

  const changeAvatar = async (avatarIndex: number, backgroundIndex: number) => {
    signIn(await updateProfile({ avatar_index: avatarIndex, background_index: backgroundIndex }))
  }

  return (
    <section className={styles.profile} aria-label={PROFILE_TEXTS.title}>
      <div className={styles.avatarGroup}>
        <div className={styles.avatar} aria-hidden="true">
          <Avatar index={user.avatarIndex} backgroundIndex={user.backgroundIndex} />
        </div>
        <button
          type="button"
          className={styles.change}
          aria-expanded={choosingAvatar}
          aria-label={PROFILE_TEXTS.chooseAvatar}
          aria-haspopup="dialog"
          disabled={saving}
          onClick={() => setChoosingAvatar(true)}
        >
          {PROFILE_TEXTS.changeAvatar}
        </button>
        {choosingAvatar && (
          <AvatarPicker
            avatarIndex={user.avatarIndex}
            backgroundIndex={user.backgroundIndex}
            onClose={() => setChoosingAvatar(false)}
            onSave={changeAvatar}
          />
        )}
      </div>

      <div className={styles.card}>
        <motion.div
          className={`${styles.setting} ${styles.nameSetting}`}
          initial={false}
          animate={{ height: nameContentSize?.height ?? 'auto' }}
          transition={nameTransition}
        >
          <div ref={nameContentRef}>
            {editing ? (
              <motion.form
                className={styles.editForm}
                onSubmit={handleSave}
                noValidate
                initial={reducedMotion ? false : { opacity: 0.65 }}
                animate={{ opacity: 1 }}
                transition={nameTransition}
              >
                <label className={styles.label} htmlFor="profile-name">
                  <ProfileIcon name="name" />
                  {PROFILE_TEXTS.name}
                </label>
                <input
                  id="profile-name"
                  className={styles.input}
                  aria-invalid={!!error}
                  autoComplete="nickname"
                  readOnly={saving}
                  autoFocus
                  autoCapitalize="none"
                  spellCheck={false}
                  aria-describedby={error ? 'profile-name-error' : undefined}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value)
                    setError(validateUsername(e.target.value, 'input'))
                  }}
                  onKeyDown={(e) => e.key === 'Escape' && !saving && setEditing(false)}
                />
                <div className={styles.editActions}>
                  <button type="submit" className={styles.save} disabled={saving}>{PROFILE_TEXTS.save}</button>
                  <button type="button" className={styles.cancel} onClick={() => setEditing(false)} disabled={saving}>{PROFILE_TEXTS.cancel}</button>
                </div>
                <AnimatePresence initial={false}>
                  {error && (
                    <motion.p
                      id="profile-name-error"
                      className={styles.error}
                      role="status"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: reducedMotion ? 0 : 0.24, ease: EASE }}
                    >
                      {error}
                    </motion.p>
                  )}
                </AnimatePresence>
              </motion.form>
            ) : (
              <button type="button" className={`${styles.row} ${styles.action}`} onClick={startEdit}>
                <span className={styles.label}><ProfileIcon name="name" />{PROFILE_TEXTS.name}</span>
                <span className={styles.value}>{user.username}</span>
              </button>
            )}
          </div>
        </motion.div>

        <div className={styles.setting}>
          <div className={styles.row}>
            <span className={styles.label}><ProfileIcon name="email" />{PROFILE_TEXTS.email}</span>
            <span className={styles.value}>{user.email}</span>
          </div>
        </div>
        <div className={styles.setting}>
          <Link className={`${styles.row} ${styles.action}`} to="?auth=forgot">
            <span className={styles.label}><ProfileIcon name="resetPassword" />{PROFILE_TEXTS.resetPassword}</span>
          </Link>
        </div>
        <div className={styles.setting}>
          <button type="button" className={styles.row} disabled title={PROFILE_TEXTS.savedUnavailable}>
            <span className={styles.label}><ProfileIcon name="saved" />{PROFILE_TEXTS.saved}</span>
          </button>
        </div>
      </div>

      <button type="button" className={styles.signOut} onClick={handleSignOut} disabled={leaving || saving}>
        {PROFILE_TEXTS.exit}
      </button>
    </section>
  )
}
