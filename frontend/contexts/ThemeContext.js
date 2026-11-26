import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  DARK_COLORS,
  DARK_SHADOWS,
  LIGHT_COLORS,
  LIGHT_SHADOWS,
} from '../constants/theme';
import { getStoredTheme, storeTheme } from '../services/tokenStorage';

const ThemeContext = createContext({
  theme: 'dark',
  isDark: true,
  colors: DARK_COLORS,
  shadows: DARK_SHADOWS,
  toggleTheme: () => {},
  setTheme: () => {},
});

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState('dark');

  useEffect(() => {
    let cancelled = false;
    getStoredTheme()
      .then((saved) => {
        if (!cancelled && (saved === 'dark' || saved === 'light')) {
          setThemeState(saved);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  const setTheme = useCallback(async (mode) => {
    const next = mode === 'light' ? 'light' : 'dark';
    setThemeState(next);
    try {
      await storeTheme(next);
    } catch {}
  }, []);

  const toggleTheme = useCallback(async () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setThemeState(next);
    try {
      await storeTheme(next);
    } catch {}
  }, [theme]);

  const colors = useMemo(() => {
    return theme === 'dark' ? DARK_COLORS : LIGHT_COLORS;
  }, [theme]);

  const shadows = useMemo(() => {
    return theme === 'dark' ? DARK_SHADOWS : LIGHT_SHADOWS;
  }, [theme]);

  const value = useMemo(
    () => ({
      theme,
      isDark: theme === 'dark',
      colors,
      shadows,
      toggleTheme,
      setTheme,
    }),
    [theme, colors, shadows, toggleTheme, setTheme]
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
