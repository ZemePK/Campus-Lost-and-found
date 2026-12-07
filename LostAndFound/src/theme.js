import { Platform } from 'react-native';

export const colors = {
  bg: '#080C1C',
  surface: '#111735',
  surfaceAlt: '#1A2147',
  line: 'rgba(255,255,255,0.09)',

  text: '#F3F5FF',
  textSoft: '#BAC1DE',
  muted: '#8890B3',

  brand: '#7B61FF',
  lostText: '#2A1600', // text on the amber gradient
  danger: '#FF7A7A',
  success: '#4ADE9A',
};

export const gradients = {
  hero: ['#4527C9', '#2A47D8', '#1572C9'],
  brand: ['#7B61FF', '#3D6BFF'],
  lost: ['#FFC24D', '#FF8A3D'],
  found: ['#3A5FF0', '#2A7BE8'],
  done: ['#3A4268', '#262C4C'],
};

export const radius = { sm: 8, md: 14, lg: 20, xl: 30 };

// Condensed face for headings. Built-in system fonts only, so nothing extra to install.
export const display = Platform.select({
  ios: { fontFamily: 'AvenirNextCondensed-Bold' },
  android: { fontFamily: 'sans-serif-condensed', fontWeight: '700' },
  default: { fontWeight: '700' },
});

export const shadow = {
  shadowColor: '#000',
  shadowOpacity: 0.4,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 6 },
  elevation: 6,
};
