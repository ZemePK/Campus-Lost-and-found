// theme.js
// One place for every colour and size, so the whole app stays consistent.
// Want a different look? Change the values here and the entire app updates.

export const colors = {
  bg: '#0B0F1A',
  surface: '#141A2A',
  surfaceAlt: '#1B2336',
  border: 'rgba(255,255,255,0.08)',

  text: '#F4F6FB',
  textSoft: '#C3CAE0',
  muted: '#8691AD',

  brand: '#6D5DFB',
  heroGradient: ['#5B3DF5', '#3B6CF6', '#1FA5E8'],

  lost: '#FF6B6B',
  lostSoft: 'rgba(255,107,107,0.14)',
  lostGradient: ['#FF6B6B', '#FF8F5C'],

  found: '#2DD4A7',
  foundSoft: 'rgba(45,212,167,0.14)',
  foundGradient: ['#2DD4A7', '#22B8E0'],

  done: '#9AA4C0',
  doneSoft: 'rgba(154,164,192,0.14)',
};

export const radius = { sm: 10, md: 16, lg: 22, xl: 32, pill: 999 };

export const shadow = {
  shadowColor: '#000',
  shadowOpacity: 0.35,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 8 },
  elevation: 8,
};
