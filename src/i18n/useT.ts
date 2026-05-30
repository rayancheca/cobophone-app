import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import { persistLanguage, type AppLanguage } from './index';

/**
 * App translation hook. Returns the `t` function plus the current language and
 * helpers to switch it (persisted). Use everywhere instead of raw
 * `useTranslation` so language switching stays consistent.
 */
export function useT() {
  const { t, i18n } = useTranslation();
  const language = (i18n.language?.startsWith('en') ? 'en' : 'es') as AppLanguage;

  const setLanguage = useCallback((next: AppLanguage) => {
    void persistLanguage(next);
  }, []);

  const toggleLanguage = useCallback(() => {
    void persistLanguage(language === 'es' ? 'en' : 'es');
  }, [language]);

  return { t, language, setLanguage, toggleLanguage };
}
