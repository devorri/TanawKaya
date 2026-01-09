import { COLORS } from '@/constants/Colors';
import { supabase } from '@/lib/supabase';
import { Session } from '@supabase/supabase-js';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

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

    const inTabsGroup = segments[0] === '(tabs)';
    const isAuthPage = segments[0] === 'login' || segments[0] === 'register';

    // AUTH REDIRECT LOGIC
    if (!session && !isAuthPage) {
      // If not logged in and not on login/reg, force login
      router.replace('/login');
    } else if (session && isAuthPage) {
      // If logged in and on login/reg, send to home
      router.replace('/(tabs)');
    }
  }, [session, initialized, segments]);

  if (!initialized) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFF' }}>
        <ActivityIndicator size="large" color={COLORS.primary.navy} />
      </View>
    );
  }

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        {/* These names MUST match your file names exactly */}
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        
        {/* Dynamic route for artwork */}
        <Stack.Screen 
          name="artwork/[id]" 
          options={{ 
            presentation: 'card', 
            animation: 'slide_from_right' 
          }} 
        />

        {/* This clears the 'admin' extraneous warning */}
        <Stack.Screen name="admin" />
      </Stack>
      <StatusBar style="dark" />
    </>
  );
}