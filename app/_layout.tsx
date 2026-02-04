import { COLORS } from '@/constants/Colors';
import { supabase } from '@/lib/supabase';
import { Session } from '@supabase/supabase-js';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function RootLayout() {
  const [session, setSession] = useState<Session | null>(null);
  const [initialized, setInitialized] = useState(false);
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    // 1. Initial Session Check
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setInitialized(true);
    });

    // 2. Listen for Login/Logout
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!initialized) return;

    const isAuthPage = segments[0] === 'login' || segments[0] === 'register';

    // AUTH REDIRECT LOGIC
    if (!session && !isAuthPage) {
      router.replace('/login');
    } else if (session && isAuthPage) {
      // Logic: Send user to user-side or admin-side based on session
      // For now, keeping your default:
      router.replace('/(tabs)');
    }
  }, [session, initialized, segments]);

  if (!initialized) {
    return (
      <SafeAreaProvider>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFF' }}>
          <ActivityIndicator size="large" color={COLORS.primary.navy} />
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    // SafeAreaProvider stays here. It's the "engine" that fixes the nav overlap 
    // in your other Tab files.
    <SafeAreaProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        
        <Stack.Screen 
          name="artwork/[id]" 
          options={{ 
            presentation: 'card', 
            animation: 'slide_from_right' 
          }} 
        />

        <Stack.Screen name="admin" />
      </Stack>
      <StatusBar style="dark" />
    </SafeAreaProvider>
  );
}