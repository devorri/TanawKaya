import { useRouter } from 'expo-router';
import { Sparkles } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, TouchableOpacity, View } from 'react-native';

import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { supabase } from '@/lib/supabase';

// Mock data for now - we will replace this with Supabase fetch soon!
const CATEGORIES = ['All', 'Paintings', 'Sculptures', 'Historical', 'Digital'];

export default function HomeScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];
  
  const [loading, setLoading] = useState(true);
  const [nickname, setNickname] = useState('Guest');

  useEffect(() => {
    fetchProfile();
  }, []);

  async function fetchProfile() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase
          .from('profiles')
          .select('nickname')
          .eq('id', user.id)
          .single();
        if (data) setNickname(data.nickname);
      }
    } catch (e) {
      console.log(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#5D3FD3', dark: '#2E1A7A' }}
      headerImage={
        <View style={styles.headerContent}>
          <Sparkles color="white" size={40} style={styles.headerIcon} />
          <ThemedText style={styles.headerTitle}>Discover Art</ThemedText>
        </View>
      }>
      
      {/* Greeting Section */}
      <ThemedView style={styles.titleContainer}>
        <View>
          <ThemedText type="subtitle">Hello, {nickname} 👋</ThemedText>
          <ThemedText style={{ color: theme.textSecondary }}>Explore the TanawKaya collection.</ThemedText>
        </View>
      </ThemedView>

      {/* Category Filter Bar */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryBar}>
        {CATEGORIES.map((cat) => (
          <TouchableOpacity key={cat} style={[styles.categoryChip, cat === 'All' && { backgroundColor: theme.tint }]}>
            <ThemedText style={[styles.categoryText, cat === 'All' && { color: '#FFF' }]}>{cat}</ThemedText>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Main Content Area */}
      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">Recently Added</ThemedText>
        
        {loading ? (
          <ActivityIndicator color={theme.tint} style={{ marginTop: 20 }} />
        ) : (
          <View style={styles.placeholderCard}>
             <ThemedText style={{ textAlign: 'center', opacity: 0.5 }}>
               Your museum collection will appear here once you add artworks in the Admin panel!
             </ThemedText>
          </View>
        )}
      </ThemedView>

    </ParallaxScrollView>
  );
}

// We need to import ScrollView for the categories
import { ScrollView } from 'react-native';

const styles = StyleSheet.create({
  headerContent: {
    height: 250,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#5D3FD3',
  },
  headerIcon: { marginBottom: 10, opacity: 0.8 },
  headerTitle: { fontSize: 32, fontWeight: '900', color: 'white' },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 20,
    gap: 8,
  },
  categoryBar: {
    marginBottom: 20,
    flexDirection: 'row',
  },
  categoryChip: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#E5E7EB',
    marginRight: 10,
  },
  categoryText: { fontWeight: '600', fontSize: 13, color: '#666' },
  stepContainer: {
    gap: 15,
    marginBottom: 20,
  },
  placeholderCard: {
    height: 150,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#EEE',
    borderStyle: 'dashed',
    justifyContent: 'center',
    padding: 20,
    marginTop: 10
  }
});