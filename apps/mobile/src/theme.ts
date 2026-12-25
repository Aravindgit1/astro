import { useColorScheme } from 'react-native';

const light = {
  bg: '#fbf7f0',
  surface: '#ffffff',
  surface2: '#f4ede2',
  text: '#2a2118',
  muted: '#74675a',
  border: '#e4d9c8',
  accent: '#b4530f',
  accentText: '#ffffff',
  accentSoft: '#f7e2cf',
  good: '#1f7a3f',
  goodBg: '#e5f4ea',
  neutral: '#6b5d10',
  neutralBg: '#f6f0d4',
  bad: '#a32020',
  badBg: '#fbe7e5',
  now: '#2756b5',
};
export type Theme = typeof light;

const dark: Theme = {
  bg: '#17130f',
  surface: '#211b16',
  surface2: '#2b241d',
  text: '#f0e8dc',
  muted: '#b0a291',
  border: '#3d342a',
  accent: '#f08a3e',
  accentText: '#1b130c',
  accentSoft: '#4a2e18',
  good: '#6fd08e',
  goodBg: '#1c3324',
  neutral: '#e2cf6c',
  neutralBg: '#33301a',
  bad: '#f28b82',
  badBg: '#3d1f1d',
  now: '#8fb1ff',
};

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? dark : light;
}
