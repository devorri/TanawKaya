import { useRouter } from 'expo-router';
import { Sparkles } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';

import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import Card from '@/components/ui/Card'; // Import our new Card
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { supabase } from '@/lib/supabase';

const CATEGORIES = ['All', 'Paintings', 'Sculptures', 'Historical', 'Digital'];

export default function HomeScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];
  
  const [loading, setLoading] = useState(true);
  const [nickname, setNickname] = useState('Guest');
  const [artworks, setArtworks] = useState<any[]>([]);
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    fetchProfile();
    fetchArtworks();
  }, [activeCategory]);

  async function fetchProfile() {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data } = await supabase.from('profiles').select('nickname').eq('id', user.id).single();
      if (data) setNickname(data.nickname);
    }
  }

  async function fetchArtworks() {
    setLoading(true);
    let query = supabase.from('artworks').select('*').order('created_at', { ascending: false });
    
    if (activeCategory !== 'All') {
      query = query.eq('category', activeCategory);
    }

    const { data, error } = await query;
    if (error) console.log("Fetch Error:", error.message);
    else setArtworks(data || []);
    setLoading(false);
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
      
      <ThemedView style={styles.titleContainer}>
        <View>
          <ThemedText type="subtitle">Hello, {nickname} 👋</ThemedText>
          <ThemedText style={{ color: '#666' }}>Explore the TanawKaya collection.</ThemedText>
        </View>
      </ThemedView>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryBar}>
        {CATEGORIES.map((cat) => (
          <TouchableOpacity 
            key={cat} 
            onPress={() => setActiveCategory(cat)}
            style={[styles.categoryChip, activeCategory === cat && { backgroundColor: '#5D3FD3' }]}
          >
            <ThemedText style={[styles.categoryText, activeCategory === cat && { color: '#FFF' }]}>{cat}</ThemedText>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle" style={{ marginBottom: 10 }}>Recently Added</ThemedText>
        
        {loading ? (
          <ActivityIndicator color="#5D3FD3" style={{ marginTop: 20 }} />
        ) : artworks.length > 0 ? (
          artworks.map((item) => (
            <Card
              key={item.id}
              title={item.title}
              artist={item.artist}
              imageUrl={item.image_url}
              category={item.category}
              onPress={() => router.push(`/artwork/${item.id}`)}
            />
          ))
        ) : (
          <View style={styles.placeholderCard}>
             <ThemedText style={{ textAlign: 'center', opacity: 0.5 }}>
               No artworks found in this category.
             </ThemedText>
          </View>
        )}
      </ThemedView>

    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  headerContent: { height: 250, justifyContent: 'center', alignItems: 'center', backgroundColor: '#5D3FD3' },
  headerIcon: { marginBottom: 10, opacity: 0.8 },
  headerTitle: { fontSize: 32, fontWeight: '900', color: 'white' },
  titleContainer: { paddingVertical: 20 },
  categoryBar: { marginBottom: 20 },
  categoryChip: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, backgroundColor: '#E5E7EB', marginRight: 10 },
  categoryText: { fontWeight: '600', fontSize: 13, color: '#666' },
  stepContainer: { paddingBottom: 40 },
  placeholderCard: { height: 150, borderRadius: 20, borderWidth: 2, borderColor: '#EEE', borderStyle: 'dashed', justifyContent: 'center', padding: 20, marginTop: 10 }
});