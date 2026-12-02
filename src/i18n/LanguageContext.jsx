import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import ar from './translations/ar';
import en from './translations/en';

const dictionaries = { ar, en };

const LanguageContext = createContext();

export function LanguageProvider({ children, initialLanguage }) {
  const [language, setLanguageState] = useState(() => {
    if (initialLanguage && (initialLanguage === 'ar' || initialLanguage === 'en')) {
      return initialLanguage;
    }
    try {
      const stored = localStorage.getItem('athar_pref_lang');
      if (stored === 'ar' || stored === 'en') return stored;
    } catch (e) {
      console.warn(e);
    }
    return 'ar'; // Default Arabic
  });

  const dir = language === 'ar' ? 'rtl' : 'ltr';
  const isRTL = language === 'ar';

  // Apply lang and dir to documentElement whenever language changes
  useEffect(() => {
    try {
      const root = document.documentElement;
      root.lang = language;
      root.dir = dir;
      localStorage.setItem('athar_pref_lang', language);
    } catch (e) {
      console.warn(e);
    }
  }, [language, dir]);

  const setLanguage = useCallback((newLang) => {
    if (newLang !== 'ar' && newLang !== 'en') return;
    setLanguageState(newLang);
    try {
      localStorage.setItem('athar_pref_lang', newLang);
      document.documentElement.lang = newLang;
      document.documentElement.dir = newLang === 'ar' ? 'rtl' : 'ltr';
    } catch (e) {
      console.warn(e);
    }
  }, []);

  /**
   * Translate a key path (e.g. 'tasks.columns.pending' or 'common.save')
   * Optional params object for interpolation (e.g. { count: 3 })
   */
  const t = useCallback(
    (keyPath, params = {}) => {
      if (!keyPath || typeof keyPath !== 'string') return '';

      const activeDict = dictionaries[language] || dictionaries.ar;
      const fallbackDict = dictionaries.ar;

      const resolve = (dict, path) => {
        const parts = path.split('.');
        let current = dict;
        for (const part of parts) {
          if (current && typeof current === 'object' && part in current) {
            current = current[part];
          } else {
            return undefined;
          }
        }
        return current;
      };

      let text = resolve(activeDict, keyPath);
      if (text === undefined) {
        text = resolve(fallbackDict, keyPath);
      }
      if (text === undefined) {
        // Fallback to the last segment of the path for readability if key is missing
        return keyPath.split('.').pop() || keyPath;
      }

      if (typeof text !== 'string') return text;

      // Replace {param} placeholders
      if (params && typeof params === 'object') {
        Object.entries(params).forEach(([k, val]) => {
          text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), val !== undefined && val !== null ? String(val) : '');
        });
      }

      return text;
    },
    [language]
  );

  /**
   * Format dates according to current language
   */
  const formatDate = useCallback(
    (dateInput, customOptions = null) => {
      if (!dateInput) return '';
      const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
      if (isNaN(date.getTime())) return String(dateInput);

      const locale = language === 'ar' ? 'ar-SA-u-ca-gregory' : 'en-US';

      const defaultOptions = {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      };

      try {
        return new Intl.DateTimeFormat(locale, customOptions || defaultOptions).format(date);
      } catch {
        return date.toLocaleDateString();
      }
    },
    [language]
  );

  /**
   * Format time (e.g., 10:30 PM)
   */
  const formatTime = useCallback(
    (timeStr) => {
      if (!timeStr) return '';
      if (language === 'ar') return timeStr;
      return timeStr;
    },
    [language]
  );

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      dir,
      isRTL,
      t,
      formatDate,
      formatTime,
    }),
    [language, setLanguage, dir, isRTL, t, formatDate, formatTime]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
