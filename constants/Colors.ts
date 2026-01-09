const tintColorLight = '#5D3FD3'; // UpSkwela Purple
const tintColorDark = '#A78BFF'; // Lighter purple for dark mode

export const Colors = {
  light: {
    text: '#1A1A1A',
    textSecondary: '#666666',
    background: '#F8F9FE', // Very light grey/blue background
    card: '#FFFFFF',
    tint: tintColorLight,
    icon: '#666666',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: tintColorLight,
    border: '#E5E7EB',
    error: '#FF3B30',
    success: '#34C759',
    star: '#FFD700', // Gold for the 1-5 rating
  },
  dark: {
    text: '#ECEDEE',
    textSecondary: '#9BA1A6',
    background: '#121212',
    card: '#1E1E1E',
    tint: tintColorDark,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: tintColorDark,
    border: '#333333',
    error: '#FF453A',
    success: '#32D74B',
    star: '#FFD700',
  },
};