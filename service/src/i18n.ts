import i18n from 'i18next';
import { initReactI18next, useTranslation } from 'react-i18next';

import { LANGUAGES, STORAGE_KEYS } from './constants';
import en from './locales/en';

type Language = (typeof LANGUAGES)[number]['code'];
type Messages = typeof en;

declare module 'i18next' {
  interface CustomTypeOptions {
    resources: { translation: Messages };
  }
}

// Language fallback (i18n)
const DEFAULT_LANGUAGE: Language = 'en';

function preferredLanguage(): Language {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.language);
    const match = LANGUAGES.find(({ code }) => code === saved);
    if (match) return match.code;
  } catch {
    // Storage unavailable
  }

  const browserLanguages = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const locale of browserLanguages) {
    const base = locale.toLowerCase().split('-')[0];
    const match = LANGUAGES.find(({ code }) => code === base);
    if (match) return match.code;
  }

  return DEFAULT_LANGUAGE;
}

i18n.on('languageChanged', (language) => {
  if (!i18n.hasResourceBundle(language, 'translation')) return;
  document.documentElement.lang = language;
});

export function initLanguage() {
  return i18n
    .use(initReactI18next)
    .use({
      type: 'backend' as const,
      read(language: string, _namespace: string, done: (error: unknown, data?: Messages) => void) {
        if (language !== 'ru') return done(null, en);
        import('./locales/ru').then(({ default: ru }) => done(null, ru)).catch(done);
      },
    })
    .init({
      partialBundledLanguages: true,
      lng: preferredLanguage(),
      fallbackLng: DEFAULT_LANGUAGE,
      supportedLngs: LANGUAGES.map(({ code }) => code),
      resources: { en: { translation: en } },
      interpolation: { escapeValue: false },
    });
}

export const getLocale = () => i18n.resolvedLanguage ?? DEFAULT_LANGUAGE;

export function useMessages() {
  const { t } = useTranslation();
  const language = getLocale();
  const messages: Messages = i18n.getResourceBundle(language, 'translation');

  return { ...messages, language, t };
}

export function setLanguage(language: Language) {
  try {
    localStorage.setItem(STORAGE_KEYS.language, language);
  } catch {
    // Session only
  }

  void i18n.changeLanguage(language);
}
