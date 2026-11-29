import { useState } from 'react'
import { useNavigate } from 'react-router'

import { useAuth } from '../../hooks/useAuth'
import styles from './Profile.module.css'

export default function Profile() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [leaving, setLeaving] = useState(false)

  if (!user) return null

  const handleSignOut = async () => {
    setLeaving(true)
    await signOut()
    navigate('/', { replace: true })
  }

  return (
    <section className={styles.profile}>
      <div className={styles.card}>
        <div className={styles.avatar} aria-hidden="true">
          {user.username.charAt(0).toUpperCase()}
        </div>

        <div className={styles.info}>
          <h1 className={styles.name}>{user.username}</h1>
          <p className={styles.email}>{user.email}</p>
        </div>

        <button type="button" className={styles.signOut} onClick={handleSignOut} disabled={leaving}>
          Log out
        </button>
      </div>
    </section>
  )
}
