// The "UpSkwela We Know" Hex Codes
const upskwelaPurple = '#5D3FD3'; // That signature vibrant purple
const upskwelaBlue = '#3B82F6';
const upskwelaGold = '#FFD700';   // Bright gold for stars and "kaya"
const white = '#FFFFFF';
const softBg = '#F8F9FE';         // Signature light blue-grey background
const slate600 = '#666666';       // Secondary text
const slate400 = '#9BA1A6';       // Tertiary text
const errorRed = '#FF3B30';

export const Colors = {
  light: {
    text: '#1A1A1A',
    textSecondary: slate600,
    textTertiary: slate400,
    background: softBg,
    card: white,
    tint: upskwelaPurple,
    icon: slate600,
    tabIconDefault: slate400,
    tabIconSelected: upskwelaPurple,
    primary: {
      navy: upskwelaPurple, // We map 'navy' to purple to keep your code working
      blue: upskwelaBlue,
      yellow: upskwelaGold,
      white: white,
      red: errorRed,
    },
    border: {
      light: '#E5E7EB',
    }
  },
  dark: {
    text: '#ECEDEE',
    textSecondary: slate400,
    textTertiary: slate600,
    background: '#121212',
    card: '#1E1E1E',
    tint: upskwelaPurple,
    icon: slate400,
    tabIconDefault: slate400,
    tabIconSelected: upskwelaPurple,
    primary: {
      navy: upskwelaPurple,
      blue: '#60A5FA',
      yellow: upskwelaGold,
      white: white,
      red: '#FF453A',
    },
    border: {
      light: '#333333',
    }
  },
};

export const COLORS = {
  primary: Colors.light.primary,
  card: Colors.light.card,
  text: {
    white: white,
    secondary: slate600,
    tertiary: slate400,
  },
  background: {
    light: softBg,
    white: white,
  },
  border: {
    light: '#E5E7EB',
  }
};