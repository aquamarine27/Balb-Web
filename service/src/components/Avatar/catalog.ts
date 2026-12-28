import alien from '../../assets/avatars/alien.png';
import daisy from '../../assets/avatars/daisy.png';
import manekiNeko from '../../assets/avatars/maneki-neko.png';
import mushroom from '../../assets/avatars/mushroom.png';
import surfboard from '../../assets/avatars/surfboard.png';
import teddyBear from '../../assets/avatars/teddy-bear.png';
import walker from '../../assets/avatars/walker.png';

// Stable profile IDs
// Avatar order (AvatarPicker)
export const AVATARS = [
  { index: 1, image: alien },
  { index: 2, image: teddyBear },
  { index: 3, image: daisy },
  { index: 4, image: mushroom },
  { index: 5, image: manekiNeko },
  { index: 6, image: walker },
  { index: 7, image: surfboard },
] as const;

// Background order (AvatarPicker)
export const AVATAR_BACKGROUNDS = [
  { index: 1, color: 'lavender' },
  { index: 2, color: 'periwinkle' },
  { index: 3, color: 'gold' },
] as const;
