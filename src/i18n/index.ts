import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { getLocales } from 'expo-localization';

import { kv, STORAGE_KEYS } from '@/lib/kv';
import en from './en.json';
import es from './es.json';

export const SUPPORTED_LANGUAGES = ['es', 'en'] as const;
export type AppLanguage = (typeof SUPPORTED_LANGUAGES)[number];
export const DEFAULT_LANGUAGE: AppLanguage = 'es';

/** Follow device locale; default to Spanish when it's neither es nor en. */
function detectDeviceLanguage(): AppLanguage {
  try {
    const code = getLocales()[0]?.languageCode?.toLowerCase();
    return code === 'en' ? 'en' : 'es';
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

if (!i18n.isInitialized) {
  void i18n.use(initReactI18next).init({
    resources: {
      en: { translation: en },
      es: { translation: es },
    },
    lng: detectDeviceLanguage(),
    fallbackLng: DEFAULT_LANGUAGE,
    supportedLngs: SUPPORTED_LANGUAGES,
    interpolation: { escapeValue: false },
    returnNull: false,
  });
}

/**
 * Apply the persisted language preference (if any) over the device default.
 * Call once during app bootstrap. Resolves when language is settled.
 */
export async function hydrateLanguage(): Promise<void> {
  const stored = await kv.get(STORAGE_KEYS.language);
  if (stored === 'es' || stored === 'en') {
    if (i18n.language !== stored) await i18n.changeLanguage(stored);
  }
}

export async function persistLanguage(language: AppLanguage): Promise<void> {
  await i18n.changeLanguage(language);
  await kv.set(STORAGE_KEYS.language, language);
}

export default i18n;
