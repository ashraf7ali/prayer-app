// Color palettes for the three Islamic themes + light/dark mode

export type AccentName = 'tealMosque' | 'midnightBlue' | 'desertSand';

const accentPalettes: Record<AccentName, { primary: string; primaryLight: string; gradient: [string, string]; name: string }> = {
  tealMosque: {
    name: 'Teal Mosque',
    primary: '#0D7377',
    primaryLight: '#4B9B9F',
    gradient: ['#0A4F52', '#14919B'],
  },
  midnightBlue: {
    name: 'Midnight Blue',
    primary: '#1B3A5C',
    primaryLight: '#4A6B90',
    gradient: ['#0F2337', '#2D6A9F'],
  },
  desertSand: {
    name: 'Desert Sand',
    primary: '#8B6F47',
    primaryLight: '#BB9F78',
    gradient: ['#5C3D2E', '#B8956A'],
  },
};

const Colors = {
  light: {
    text: '#2C231F', // Deep warm gray/brown
    textSecondary: '#8B7D74',
    background: '#FDF8F0', // Warm ivory
    surface: '#FFFFFF',
    surfaceElevated: '#F5EBE1', // Slightly warmer elevation
    border: '#EAE0D5',
    tabBar: '#FFFFFF',
    tabIconDefault: '#A59A94',
    statusBarStyle: 'dark' as const,
  },
  dark: {
    text: '#FDF8F0',
    textSecondary: '#A0B1C4',
    background: '#0A1628', // Deep navy night sky
    surface: '#122540',
    surfaceElevated: '#1A3356',
    border: '#1A3356',
    tabBar: '#122540',
    tabIconDefault: '#5B7694',
    statusBarStyle: 'light' as const,
  },
};

// Warm gold accent universally used for important/active indicators
export const GoldAccent = '#D4A843';

export { accentPalettes };
export default Colors;
