import type { Theme } from '../../state/theme';

export const chartColors = (theme: Theme) => ({
  accent: theme === 'dark' ? '#5eead4' : '#0f766e',
  accentSoft: theme === 'dark' ? 'rgba(94, 234, 212, 0.18)' : 'rgba(15, 118, 110, 0.14)',
  grid: theme === 'dark' ? '#23272e' : '#e6e8eb',
  axis: theme === 'dark' ? '#8b949e' : '#68727d',
  surface: theme === 'dark' ? '#12151a' : '#ffffff',
  border: theme === 'dark' ? '#262b32' : '#e3e6ea',
  text: theme === 'dark' ? '#e8eaed' : '#12151a',
  muted: theme === 'dark' ? '#9aa3ad' : '#5f6b76',
  paid: theme === 'dark' ? '#5eead4' : '#0f766e',
  pending: theme === 'dark' ? '#fbbf24' : '#b45309',
  refunded: theme === 'dark' ? '#f87171' : '#b91c1c',
  bars: theme === 'dark'
    ? ['#5eead4', '#60a5fa', '#a78bfa', '#fbbf24']
    : ['#0f766e', '#1d4ed8', '#6d28d9', '#b45309'],
});
