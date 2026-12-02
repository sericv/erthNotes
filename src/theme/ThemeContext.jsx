import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';

export const THEMES = {
  CLASSIC: 'classic',
  LIGHT: 'light',
  DARK: 'dark',
};

const ThemeContext = createContext();

export function ThemeProvider({ children, initialTheme }) {
  const [theme, setThemeState] = useState(() => {
    if (initialTheme && Object.values(THEMES).includes(initialTheme)) {
      return initialTheme;
    }
    try {
      const stored = localStorage.getItem('athar_pref_theme');
      if (stored && Object.values(THEMES).includes(stored)) return stored;
    } catch (e) {
      console.warn(e);
    }
    return THEMES.CLASSIC; // Default is Athar Classic Brown
  });

  // Apply theme to documentElement
  const applyThemeToDOM = useCallback((newTheme) => {
    try {
      const root = document.documentElement;
      root.setAttribute('data-theme', newTheme);
      if (newTheme === THEMES.DARK) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    } catch (e) {
      console.warn(e);
    }
  }, []);

  useEffect(() => {
    applyThemeToDOM(theme);
    try {
      localStorage.setItem('athar_pref_theme', theme);
    } catch (e) {
      console.warn(e);
    }
  }, [theme, applyThemeToDOM]);

  const setTheme = useCallback(
    (newTheme) => {
      if (!Object.values(THEMES).includes(newTheme)) return;
      setThemeState(newTheme);
      applyThemeToDOM(newTheme);
      try {
        localStorage.setItem('athar_pref_theme', newTheme);
      } catch (e) {
        console.warn(e);
      }
    },
    [applyThemeToDOM]
  );

  const value = useMemo(
    () => ({
      theme,
      setTheme,
      isDark: theme === THEMES.DARK,
      isClassic: theme === THEMES.CLASSIC,
      isLight: theme === THEMES.LIGHT,
    }),
    [theme, setTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
