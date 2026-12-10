import alien from '../../assets/avatars/alien.png'
import daisy from '../../assets/avatars/daisy.png'
import manekiNeko from '../../assets/avatars/maneki-neko.png'
import mushroom from '../../assets/avatars/mushroom.png'
import surfboard from '../../assets/avatars/surfboard.png'
import teddyBear from '../../assets/avatars/teddy-bear.png'
import walker from '../../assets/avatars/walker.png'

// Индексы хранятся в профиле. Порядок в массиве определяет порядок в карусели.
export const AVATARS = [
  { index: 1, label: 'Alien', image: alien },
  { index: 2, label: 'Teddy bear', image: teddyBear },
  { index: 3, label: 'Daisy', image: daisy },
  { index: 4, label: 'Mushroom', image: mushroom },
  { index: 5, label: 'Maneki-neko', image: manekiNeko },
  { index: 6, label: 'Walker', image: walker },
  { index: 7, label: 'Surfboard', image: surfboard },
] as const

export const AVATAR_BACKGROUNDS = [
  { index: 1, label: 'Lavender', color: 'lavender' },
  { index: 2, label: 'Periwinkle', color: 'periwinkle' },
  { index: 3, label: 'Gold', color: 'gold' },
] as const
