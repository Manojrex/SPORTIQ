import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { ThemeId, ThemePalette } from '../types/sports';
import { isValidThemeId } from '../utils/validation';
import { useOptionalAuditLog } from './AuditLogContext';

export const SPORTIQ_THEMES: ThemePalette[] = [
  {
    id: 'midnight-blue',
    name: 'Midnight Blue',
    description: 'Professional sports analytics dashboard',
    isLight: false,
    colors: {
      background: '#0B1120',
      sidebar: '#111A2E',
      card: '#172338',
      elevated: '#1E2D47',
      primary: '#3B82F6',
      secondary: '#60A5FA',
      success: '#22C55E',
      warning: '#F59E0B',
      danger: '#EF4444',
      textPrimary: '#F8FAFC',
      textSecondary: '#94A3B8',
      border: '#263449',
      shadow: 'rgba(2, 6, 23, 0.45)',
    },
  },
  {
    id: 'emerald-arena',
    name: 'Emerald Arena',
    description: 'Modern sports field-inspired analytics interface',
    isLight: false,
    colors: {
      background: '#071A17',
      sidebar: '#0B2621',
      card: '#12352D',
      elevated: '#18443A',
      primary: '#10B981',
      secondary: '#34D399',
      success: '#4ADE80',
      warning: '#FBBF24',
      danger: '#FB7185',
      textPrimary: '#ECFDF5',
      textSecondary: '#A7CDBE',
      border: '#245044',
      shadow: 'rgba(2, 20, 16, 0.5)',
    },
  },
  {
    id: 'purple-vision',
    name: 'Purple Vision',
    description: 'Premium futuristic sports analytics interface',
    isLight: false,
    colors: {
      background: '#130D24',
      sidebar: '#1B1433',
      card: '#261C43',
      elevated: '#302454',
      primary: '#8B5CF6',
      secondary: '#A78BFA',
      success: '#34D399',
      warning: '#FBBF24',
      danger: '#F87171',
      textPrimary: '#F5F3FF',
      textSecondary: '#B8A9D9',
      border: '#3B2D5E',
      shadow: 'rgba(10, 5, 25, 0.5)',
    },
  },
  {
    id: 'light-arena',
    name: 'Light Arena',
    description: 'Clean and bright academic dashboard',
    isLight: true,
    colors: {
      background: '#F1F5F9',
      sidebar: '#FFFFFF',
      card: '#FFFFFF',
      elevated: '#F8FAFC',
      primary: '#2563EB',
      secondary: '#3B82F6',
      success: '#16A34A',
      warning: '#D97706',
      danger: '#DC2626',
      textPrimary: '#0F172A',
      textSecondary: '#64748B',
      border: '#E2E8F0',
      shadow: 'rgba(15, 23, 42, 0.08)',
    },
  },
  {
    id: 'crimson-pro',
    name: 'Crimson Pro',
    description: 'Bold professional sports competition dashboard',
    isLight: false,
    colors: {
      background: '#170B10',
      sidebar: '#241019',
      card: '#351622',
      elevated: '#431C2B',
      primary: '#E11D48',
      secondary: '#FB7185',
      success: '#22C55E',
      warning: '#F59E0B',
      danger: '#F43F5E',
      textPrimary: '#FFF1F2',
      textSecondary: '#D4A3B0',
      border: '#512333',
      shadow: 'rgba(15, 4, 8, 0.5)',
    },
  },
];

const THEME_STORAGE_KEY = 'sportiq_theme';

interface ThemeContextValue {
  themeId: ThemeId;
  theme: ThemePalette;
  themes: ThemePalette[];
  setTheme: (id: ThemeId) => void;
  isThemeModalOpen: boolean;
  setIsThemeModalOpen: (open: boolean) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

function applyThemeToDocument(palette: ThemePalette) {
  const root = document.documentElement;
  const c = palette.colors;
  root.style.setProperty('--bg-main', c.background);
  root.style.setProperty('--bg-sidebar', c.sidebar);
  root.style.setProperty('--bg-card', c.card);
  root.style.setProperty('--bg-elevated', c.elevated);
  root.style.setProperty('--accent-primary', c.primary);
  root.style.setProperty('--accent-secondary', c.secondary);
  root.style.setProperty('--color-success', c.success);
  root.style.setProperty('--color-warning', c.warning);
  root.style.setProperty('--color-danger', c.danger);
  root.style.setProperty('--text-primary', c.textPrimary);
  root.style.setProperty('--text-secondary', c.textSecondary);
  root.style.setProperty('--border-color', c.border);
  root.style.setProperty('--shadow-color', c.shadow);
  root.style.colorScheme = palette.isLight ? 'light' : 'dark';
  root.setAttribute('data-theme', palette.id);
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [themeId, setThemeId] = useState<ThemeId>(() => {
    try {
      const stored = localStorage.getItem(THEME_STORAGE_KEY);
      if (isValidThemeId(stored)) {
        return stored;
      }
    } catch {
      // ignore storage access issues
    }
    return 'midnight-blue';
  });

  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);
  const audit = useOptionalAuditLog();

  const theme = useMemo(
    () => SPORTIQ_THEMES.find((t) => t.id === themeId) ?? SPORTIQ_THEMES[0],
    [themeId]
  );

  useEffect(() => {
    applyThemeToDocument(theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme.id);
    } catch {
      // ignore
    }
  }, [theme]);

  const setTheme = (id: ThemeId) => {
    if (!isValidThemeId(id)) return;
    setThemeId(id);
    audit?.recordEvent('THEME_CHANGE', 'THEME_UPDATED', `Active theme set to ${id}.`);
  };

  return (
    <ThemeContext.Provider
      value={{
        themeId,
        theme,
        themes: SPORTIQ_THEMES,
        setTheme,
        isThemeModalOpen,
        setIsThemeModalOpen,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }
  return ctx;
}
