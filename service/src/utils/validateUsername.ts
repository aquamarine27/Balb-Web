import i18n from 'i18next';

import { USERNAME_MAX, USERNAME_MIN } from '../constants';

// Username validation (Profile, AuthModal)
export function validateUsername(value: string, stage: 'input' | 'submit' = 'submit') {
  const name = value.trim();
  const isSubmit = stage === 'submit';

  if (!name) return isSubmit ? i18n.t('USERNAME_ERRORS.empty') : undefined;
  if (/\s/.test(name)) return i18n.t('USERNAME_ERRORS.spaces');
  if (name.includes('_')) return i18n.t('USERNAME_ERRORS.underscore');
  if (/\p{Extended_Pictographic}|\p{Regional_Indicator}|\u20e3/u.test(name)) return i18n.t('USERNAME_ERRORS.emoji');
  if (/\P{ASCII}/u.test(name)) return i18n.t('USERNAME_ERRORS.characters');
  if (/[^a-zA-Z0-9]/.test(name)) return i18n.t('USERNAME_ERRORS.special');
  if (name.length > USERNAME_MAX) return i18n.t('USERNAME_ERRORS.long', { max: USERNAME_MAX });
  if (isSubmit && name.length < USERNAME_MIN) return i18n.t('USERNAME_ERRORS.short', { min: USERNAME_MIN });
}
