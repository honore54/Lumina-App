// src/theme.js — Lumina Design System

export const colors = {
  void:    '#07070d',
  s1:      '#0f0f1a',
  s2:      '#161624',
  s3:      '#1d1d2e',
  s4:      '#252538',
  gold:    '#f2c94c',
  gold2:   '#fbe88a',
  sage:    '#5cb87a',
  rose:    '#e8708a',
  sky:     '#4faee8',
  purple:  '#9b8ff5',
  orange:  '#ff9f43',
  mint:    '#55efc4',
  t1:      '#f0ebe0',
  t2:      '#9994a8',
  t3:      '#4a485a',
  border:  'rgba(242,201,76,0.12)',
  borderSoft: 'rgba(255,255,255,0.06)',
};

export const fonts = {
  h1: { fontSize: 32, fontWeight: '700', color: colors.t1, letterSpacing: -0.5 },
  h2: { fontSize: 24, fontWeight: '700', color: colors.t1 },
  h3: { fontSize: 18, fontWeight: '600', color: colors.t1 },
  body: { fontSize: 15, fontWeight: '400', color: colors.t1, lineHeight: 24 },
  bodySmall: { fontSize: 13, fontWeight: '400', color: colors.t2, lineHeight: 20 },
  label: { fontSize: 11, fontWeight: '600', color: colors.t2, letterSpacing: 1, textTransform: 'uppercase' },
  gold: { color: colors.gold, fontWeight: '700' },
};

export const spacing = {
  xs: 4, sm: 8, md: 14, lg: 20, xl: 28, xxl: 40,
};

export const radius = {
  sm: 10, md: 14, lg: 20, xl: 28, full: 99,
};

export const shadows = {
  gold: {
    shadowColor: colors.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
};

// Category color mapping
export const CATEGORY_COLORS = {
  health:        '#5cb87a',
  mind:          '#9b8ff5',
  career:        '#4faee8',
  finance:       '#f2c94c',
  relationships: '#e8708a',
  creativity:    '#ff9f43',
  sleep:         '#a29bfe',
  nutrition:     '#55efc4',
  fitness:       '#fd79a8',
  personal:      '#ffeaa7',
};
