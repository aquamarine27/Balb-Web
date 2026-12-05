import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'

import { getErrorCode, updateProfile } from '../../api/authService/auth'
import { PROFILE_ERRORS, SEO, USERNAME_PATTERN } from '../../constants'
import { useAuth } from '../../hooks/useAuth'
import { usePageMeta } from '../../hooks/usePageMeta'
import styles from './Profile.module.css'

export default function Profile() {
  const { user, signIn, signOut } = useAuth()
  const navigate = useNavigate()
  const [leaving, setLeaving] = useState(false)
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  usePageMeta(SEO.profile)

  if (!user) return null

  const handleSignOut = async () => {
    setLeaving(true)
    await signOut()
    navigate('/', { replace: true })
  }

  const startEdit = () => {
    setName(user.username)
    setError(null)
    setEditing(true)
  }

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    const next = name.trim()
    if (next === user.username) return setEditing(false)
    if (!USERNAME_PATTERN.test(next)) return setError(PROFILE_ERRORS.invalid_request)

    setSaving(true)
    try {
      signIn(await updateProfile({ username: next }))
      setEditing(false)
    } catch (err) {
      setError(PROFILE_ERRORS[getErrorCode(err)] ?? 'Something went wrong, try again')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className={styles.profile}>
      <div className={styles.card}>
        <div className={styles.avatar} aria-hidden="true">
          {user.username.charAt(0).toUpperCase()}
        </div>

        <div className={styles.info}>
          {editing ? (
            <form className={styles.editForm} onSubmit={handleSave} noValidate>
              <input
                className={styles.input}
                aria-label="Username"
                aria-invalid={!!error}
                autoComplete="nickname"
                autoFocus
                maxLength={32}
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  setError(null)
                }}
                onKeyDown={(e) => e.key === 'Escape' && setEditing(false)}
              />
              <button type="submit" className={styles.save} disabled={saving}>
                Save
              </button>
              <button type="button" className={styles.cancel} onClick={() => setEditing(false)}>
                Cancel
              </button>
              {error && (
                <p className={styles.error} role="alert">
                  {error}
                </p>
              )}
            </form>
          ) : (
            <div className={styles.nameRow}>
              <h1 className={styles.name}>{user.username}</h1>
              <button type="button" className={styles.edit} onClick={startEdit}>
                Edit
              </button>
            </div>
          )}
          <p className={styles.email}>{user.email}</p>
        </div>

        <button type="button" className={styles.signOut} onClick={handleSignOut} disabled={leaving}>
          Log out
        </button>
      </div>
    </section>
  )
}
