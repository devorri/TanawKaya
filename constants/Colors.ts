// The "IncluSiview" Palette
const cherryRed = '#D2042D';     // Deep, vibrant cherry red
const darkCherry = '#8B0000';    // For pressed states/darker accents
const pureWhite = '#FFFFFF';
const offWhite = '#FDFDFD';      // Very subtle grey for backgrounds
const softGrey = '#F2F2F2';      // For borders and disabled areas
const slateText = '#1A1A1A';     // Deep near-black for readability
const slate600 = '#4B5563';      // Secondary text
const slate400 = '#9CA3AF';      // Tertiary text

export const Colors = {
  light: {
    text: slateText,
    textSecondary: slate600,
    textTertiary: slate400,
    background: offWhite,
    card: pureWhite,
    tint: cherryRed,
    icon: slate600,
    tabIconDefault: slate400,
    tabIconSelected: cherryRed,
    primary: {
      navy: cherryRed,     // Re-mapped 'navy' to Cherry Red to keep code compatible
      blue: '#2563EB',      // Kept a standard blue for links
      yellow: '#FFCC00',    // Kept for warning/stars
      white: pureWhite,
      red: cherryRed,
    },
    border: {
      light: '#E5E7EB',
    }
  },
  dark: {
    text: '#F9FAFB',
    textSecondary: slate400,
    textTertiary: slate600,
    background: '#121212',
    card: '#1E1E1E',
    tint: cherryRed,
    icon: slate400,
    tabIconDefault: slate400,
    tabIconSelected: cherryRed,
    primary: {
      navy: cherryRed,
      blue: '#60A5FA',
      yellow: '#FFCC00',
      white: pureWhite,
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
    white: pureWhite,
    secondary: slate600,
    tertiary: slate400,
    main: slateText,
  },
  background: {
    light: offWhite,
    white: pureWhite,
    grey: softGrey,
  },
  border: {
    light: '#E5E7EB',
  }
};