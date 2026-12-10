import { AVATARS, AVATAR_BACKGROUNDS } from './catalog'
import styles from './Avatar.module.css'

export default function Avatar({ index, backgroundIndex }: { index: number; backgroundIndex: number }) {
  const avatar = AVATARS.find((item) => item.index === index) ?? AVATARS[0]
  const background = AVATAR_BACKGROUNDS.find((item) => item.index === backgroundIndex) ?? AVATAR_BACKGROUNDS[0]
  return (
    <span className={`${styles.badge} ${styles.swatch}`} data-color={background.color} aria-hidden="true">
      <img className={styles.art} src={avatar.image} alt="" draggable={false} />
    </span>
  )
}
