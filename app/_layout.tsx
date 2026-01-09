import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';

export const unstable_settings = {
  initialRouteName: 'login', 
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        {/* Auth Group */}
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />

        {/* Main Tab Interface */}
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />

        {/* Dynamic Artwork Route (Focus Mode) */}
        <Stack.Screen 
          name="artwork/[id]" 
          options={{ 
            presentation: 'card', 
            animation: 'slide_from_right',
            headerShown: false 
          }} 
        />

        {/* Admin Section */}
        <Stack.Screen name="admin" options={{ headerShown: false }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}