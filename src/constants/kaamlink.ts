export interface KaamlinkTheme {
  id: string;
  name: string;
  isDark: boolean;
  bg: string;
  shellBg: string;
  cardBg: string;
  cardAltBg: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryDark: string;
  primaryText: string;
  primarySoftBg: string;
  primarySoftBorder: string;
  heroGradient: string;
  accentAmber: string;
  dangerBg: string;
  dangerBorder: string;
  dangerText: string;
  traceBg: string;
  traceHeaderBg: string;
  traceText: string;
  tabBarBg: string;
}

export const KAAMLINK_THEMES: Record<string, KaamlinkTheme> = {
  light_emerald: {
    id: 'light_emerald',
    name: 'Light Emerald (Clean Mobile)',
    isDark: false,
    bg: '#F1F5F9',
    shellBg: '#F8FAFC',
    cardBg: '#FFFFFF',
    cardAltBg: '#F1F5F9',
    border: '#E2E8F0',
    textPrimary: '#0F172A',
    textSecondary: '#334155',
    textMuted: '#64748B',
    primary: '#059669',
    primaryDark: '#047857',
    primaryText: '#FFFFFF',
    primarySoftBg: '#ECFDF5',
    primarySoftBorder: '#A7F3D0',
    heroGradient: 'linear-gradient(135deg, #064E3B 0%, #047857 55%, #059669 100%)',
    accentAmber: '#D97706',
    dangerBg: '#FEF2F2',
    dangerBorder: '#FECACA',
    dangerText: '#DC2626',
    traceBg: '#0F172A',
    traceHeaderBg: '#1E293B',
    traceText: '#34D399',
    tabBarBg: 'rgba(255, 255, 255, 0.96)',
  },
  light_indigo: {
    id: 'light_indigo',
    name: 'Royal Blue / Indigo',
    isDark: false,
    bg: '#EEF2FF',
    shellBg: '#F8FAFC',
    cardBg: '#FFFFFF',
    cardAltBg: '#F1F5F9',
    border: '#E2E8F0',
    textPrimary: '#0F172A',
    textSecondary: '#334155',
    textMuted: '#64748B',
    primary: '#2563EB',
    primaryDark: '#1D4ED8',
    primaryText: '#FFFFFF',
    primarySoftBg: '#EFF6FF',
    primarySoftBorder: '#BFDBFE',
    heroGradient: 'linear-gradient(135deg, #1E1B4B 0%, #1D4ED8 60%, #3B82F6 100%)',
    accentAmber: '#D97706',
    dangerBg: '#FEF2F2',
    dangerBorder: '#FECACA',
    dangerText: '#DC2626',
    traceBg: '#0F172A',
    traceHeaderBg: '#1E293B',
    traceText: '#60A5FA',
    tabBarBg: 'rgba(255, 255, 255, 0.96)',
  },
  warm_orange: {
    id: 'warm_orange',
    name: 'Warm Cream & Orange',
    isDark: false,
    bg: '#F5F2EB',
    shellBg: '#FAF8F5',
    cardBg: '#FFFFFF',
    cardAltBg: '#F3EFEA',
    border: '#E5E0D8',
    textPrimary: '#1C1917',
    textSecondary: '#44403C',
    textMuted: '#78716C',
    primary: '#EA580C',
    primaryDark: '#C2410C',
    primaryText: '#FFFFFF',
    primarySoftBg: '#FFF7ED',
    primarySoftBorder: '#FED7AA',
    heroGradient: 'linear-gradient(135deg, #431407 0%, #9A3412 55%, #EA580C 100%)',
    accentAmber: '#D97706',
    dangerBg: '#FEF2F2',
    dangerBorder: '#FECACA',
    dangerText: '#DC2626',
    traceBg: '#1C1917',
    traceHeaderBg: '#292524',
    traceText: '#FB923C',
    tabBarBg: 'rgba(255, 255, 255, 0.96)',
  },
  dark_cyber: {
    id: 'dark_cyber',
    name: 'Dark Glass & Emerald',
    isDark: true,
    bg: '#050811',
    shellBg: '#0B1120',
    cardBg: '#111827',
    cardAltBg: '#0F172A',
    border: '#1E293B',
    textPrimary: '#F8FAFC',
    textSecondary: '#CBD5E1',
    textMuted: '#64748B',
    primary: '#10B981',
    primaryDark: '#059669',
    primaryText: '#022C22',
    primarySoftBg: 'rgba(16, 185, 129, 0.14)',
    primarySoftBorder: 'rgba(16, 185, 129, 0.35)',
    heroGradient: 'linear-gradient(135deg, #0F172A 0%, #064E3B 60%, #047857 100%)',
    accentAmber: '#F59E0B',
    dangerBg: 'rgba(127, 29, 29, 0.45)',
    dangerBorder: '#EF4444',
    dangerText: '#FCA5A5',
    traceBg: '#030712',
    traceHeaderBg: '#0F172A',
    traceText: '#34D399',
    tabBarBg: 'rgba(11, 17, 32, 0.95)',
  },
};
