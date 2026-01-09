import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'expo-router';
import { Heart, Search } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function FavoritesScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];

  const [favorites, setFavorites] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFavorites();
  }, []);

  async function fetchFavorites() {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('favorites')
        .select(`
          artwork_id,
          artworks (
            id,
            title,
            artist,
            image_url,
            category
          )
        `)
        .eq('user_id', user.id);

      if (data) {
        const flattened = data.map((f: any) => f.artworks).filter(Boolean);
        setFavorites(flattened);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={[styles.artCard, { backgroundColor: theme.card }]}
      // FIX 1: Point to the dynamic artwork detail route
      onPress={() => router.push(`/artwork/${item.id}`)} 
    >
      <Image source={{ uri: item.image_url }} style={styles.artImage} />
      <View style={styles.artInfo}>
        <Text style={[styles.artTitle, { color: theme.text }]} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.artArtist}>{item.artist}</Text>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryText}>{item.category}</Text>
        </View>
      </View>
      <View style={styles.heartCircle}>
        <Heart size={18} color="#FF3B30" fill="#FF3B30" />
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>My Favorites</Text>
        <Text style={styles.headerSub}>Artworks you've marked as loved</Text>
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={theme.tint} />
        </View>
      ) : favorites.length > 0 ? (
        <FlatList
          data={favorites}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconCircle}>
            <Heart size={40} color="#CCC" />
          </View>
          <Text style={styles.emptyTitle}>No Favorites Yet</Text>
          <Text style={styles.emptySub}>
            Start exploring the gallery and tap the heart icon on artworks you love.
          </Text>
          <TouchableOpacity 
            style={[styles.exploreBtn, { backgroundColor: theme.tint }]}
            // FIX 2: Point to "/" instead of "/(tabs)/"
            onPress={() => router.push('/')}
          >
            <Search color="white" size={20} />
            <Text style={styles.exploreBtnText}>Explore Gallery</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

// ... styles remain the same ...
const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 25, paddingTop: 60 },
  headerTitle: { fontSize: 28, fontWeight: '800' },
  headerSub: { fontSize: 16, color: '#666', marginTop: 4 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { padding: 20, paddingBottom: 100 },
  artCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 24,
    marginBottom: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    backgroundColor: 'white'
  },
  artImage: { width: 80, height: 80, borderRadius: 18 },
  artInfo: { flex: 1, marginLeft: 15 },
  artTitle: { fontSize: 18, fontWeight: '700' },
  artArtist: { fontSize: 14, color: '#888', marginTop: 2 },
  categoryBadge: { 
    alignSelf: 'flex-start', 
    backgroundColor: '#F0EFFF', 
    paddingHorizontal: 10, 
    paddingVertical: 3, 
    borderRadius: 8, 
    marginTop: 8 
  },
  categoryText: { fontSize: 10, color: '#5D3FD3', fontWeight: 'bold', textTransform: 'uppercase' },
  heartCircle: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#FFF0F0', justifyContent: 'center', alignItems: 'center' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyIconCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#F5F5F5', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  emptyTitle: { fontSize: 22, fontWeight: '700', color: '#444' },
  emptySub: { textAlign: 'center', color: '#999', marginTop: 10, lineHeight: 22, marginBottom: 30 },
  exploreBtn: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 25, height: 55, borderRadius: 18, elevation: 5 },
  exploreBtnText: { color: 'white', fontSize: 16, fontWeight: '700' }
});