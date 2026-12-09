import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import type { ThemePref } from '@/lib/types';

// Converted from the design's oklch tokens (Flex Track.dc.html, [data-theme=…]).
export const palettes = {
  dark: {
    bg: '#0d0f0e',
    surface: '#151816',
    surface2: '#1f2321',
    line: 'rgba(255,255,255,0.08)',
    line2: 'rgba(255,255,255,0.17)',
    text: '#f1f4f2',
    muted: '#a7aca9',
    faint: '#717673',
    accent: '#6de18b',
    onAccent: '#071b0c',
    accentText: '#86e79c',
    accentSoft: 'rgba(109,225,139,0.13)',
    accentBar: 'rgba(109,225,139,0.55)',
    danger: '#f28979',
    dangerSoft: 'rgba(242,137,121,0.12)',
    scrim: 'rgba(0,0,0,0.55)',
  },
  light: {
    bg: '#f5f7f6',
    surface: '#ffffff',
    surface2: '#ebeeec',
    line: 'rgba(18,23,20,0.09)',
    line2: 'rgba(18,23,20,0.18)',
    text: '#141715',
    muted: '#515753',
    faint: '#7b827e',
    accent: '#0e8c41',
    onAccent: '#f9fdfa',
    accentText: '#006e30',
    accentSoft: 'rgba(14,140,65,0.1)',
    accentBar: 'rgba(14,140,65,0.55)',
    danger: '#af3e30',
    dangerSoft: 'rgba(175,62,48,0.08)',
    scrim: 'rgba(22,22,22,0.35)',
  },
};
export type Colors = typeof palettes.dark;
export type Scheme = 'dark' | 'light';

const Ctx = createContext<{ c: Colors; scheme: Scheme }>({ c: palettes.dark, scheme: 'dark' });

export function ThemeProvider({ pref, children }: { pref: ThemePref; children: ReactNode }) {
  const system = useColorScheme();
  const scheme: Scheme = pref === 'system' ? (system === 'light' ? 'light' : 'dark') : pref;
  const value = useMemo(() => ({ c: palettes[scheme], scheme }), [scheme]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useTheme = () => useContext(Ctx);
export const useColors = () => useContext(Ctx).c;
