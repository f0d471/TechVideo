import React, {createContext, useContext} from 'react';

export const W = 1920;
export const H = 1080;

export type ThemeTokens = {
  name: string;
  isDark: boolean;
  bg: string;
  bgSubtle: string;
  surface: string;
  surfaceRecessed: string;
  surfaceElevated: string;
  border: string;
  borderHighlight: string;
  grid: string;
  ink: string;
  inkSecondary: string;
  inkMuted: string;
  accentPrimary: string;
  accentPrimarySoft: string;
  accentSecondary: string;
  accentTertiary: string;
  accentTertiarySoft: string;
  accentWarn: string;
  accentWarnSoft: string;
  glowPrimary: string;
  shadowCard: string;
  shadowTile: string;
  fonts: {
    display: string;
    sans: string;
    mono: string;
  };
};

export const PRESET_THEMES: Record<string, ThemeTokens> = {
  daylight: {
    name: 'daylight',
    isDark: false,
    bg: '#F3F1EC',
    bgSubtle: '#EAE7DF',
    surface: '#FAF9F6',
    surfaceRecessed: '#EAE7E0',
    surfaceElevated: '#FFFFFF',
    border: 'rgba(12, 14, 18, 0.16)',
    borderHighlight: 'rgba(12, 14, 18, 0.34)',
    grid: 'rgba(12, 14, 18, 0.045)',
    ink: '#0C0E12',
    inkSecondary: '#454B54',
    inkMuted: '#787F8A',
    accentPrimary: '#1847B8',
    accentPrimarySoft: '#E4EAF5',
    accentSecondary: '#1D5E7A',
    accentTertiary: '#0B6E4F',
    accentTertiarySoft: '#DFECE6',
    accentWarn: '#C8321E',
    accentWarnSoft: '#F5E3DF',
    glowPrimary: 'rgba(24, 71, 184, 0.12)',
    shadowCard: 'none',
    shadowTile: 'none',
    fonts: {
      display: '"Inter", "Space Grotesk", "Noto Sans SC", sans-serif',
      sans: '"Inter", "Noto Sans SC", sans-serif',
      mono: '"JetBrains Mono", "Noto Sans SC", monospace',
    },
  },
  appleSilicon: {
    name: 'appleSilicon',
    isDark: true,
    bg: '#050507',
    bgSubtle: '#0B0C0F',
    surface: '#121317',
    surfaceRecessed: '#08090C',
    surfaceElevated: '#1A1C22',
    border: 'rgba(255, 255, 255, 0.075)',
    borderHighlight: 'rgba(255, 255, 255, 0.14)',
    grid: 'rgba(255, 255, 255, 0.03)',
    ink: '#F5F5F7',
    inkSecondary: '#A1A1A6',
    inkMuted: '#6E6E73',
    accentPrimary: '#2997FF',
    accentPrimarySoft: 'rgba(41, 151, 255, 0.16)',
    accentSecondary: '#64D2FF',
    accentTertiary: '#30D158',
    accentTertiarySoft: 'rgba(48, 209, 88, 0.16)',
    accentWarn: '#FF453A',
    accentWarnSoft: 'rgba(255, 69, 58, 0.16)',
    glowPrimary: 'rgba(41, 151, 255, 0.22)',
    shadowCard: 'none',
    shadowTile: 'none',
    fonts: {
      display: '"Inter", "Space Grotesk", "Noto Sans SC", sans-serif',
      sans: '"Inter", "Noto Sans SC", sans-serif',
      mono: '"JetBrains Mono", "Noto Sans SC", monospace',
    },
  },
  obsidian: {
    name: 'obsidian',
    isDark: true,
    bg: '#090B10',
    bgSubtle: '#0E121A',
    surface: '#131924',
    surfaceRecessed: '#080B11',
    surfaceElevated: '#1B2333',
    border: 'rgba(148, 163, 184, 0.14)',
    borderHighlight: 'rgba(255, 255, 255, 0.16)',
    grid: 'rgba(148, 163, 184, 0.05)',
    ink: '#F8FAFC',
    inkSecondary: '#CBD5E1',
    inkMuted: '#64748B',
    accentPrimary: '#38BDF8',
    accentPrimarySoft: 'rgba(56, 189, 248, 0.16)',
    accentSecondary: '#A78BFA',
    accentTertiary: '#34D399',
    accentTertiarySoft: 'rgba(52, 211, 153, 0.16)',
    accentWarn: '#FB923C',
    accentWarnSoft: 'rgba(251, 146, 60, 0.16)',
    glowPrimary: 'rgba(56, 189, 248, 0.3)',
    shadowCard: 'none',
    shadowTile: 'none',
    fonts: {
      display: '"Space Grotesk", "Noto Sans SC", sans-serif',
      sans: '"Inter", "Noto Sans SC", sans-serif',
      mono: '"JetBrains Mono", monospace',
    },
  },
};

const ThemeCtx = createContext<ThemeTokens>(PRESET_THEMES.daylight);

export const ThemeProvider: React.FC<{
  theme?: ThemeTokens | keyof typeof PRESET_THEMES;
  children: React.ReactNode;
}> = ({theme = 'daylight', children}) => {
  const resolved = typeof theme === 'string' ? (PRESET_THEMES[theme] ?? PRESET_THEMES.daylight) : theme;
  return React.createElement(ThemeCtx.Provider, {value: resolved}, children);
};

export const useTheme = () => useContext(ThemeCtx);
