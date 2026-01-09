import { useRouter } from 'expo-router';
import { Heart, Search, Sparkles } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Image,
    Platform,
    SafeAreaView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { COLORS } from '@/constants/Colors';
import { supabase } from '@/lib/supabase';

export default function FavoritesScreen() {
  const router = useRouter();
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
      style={styles.artCard}
      onPress={() => router.push(`/artwork/${item.id}`)} 
    >
      <Image source={{ uri: item.image_url }} style={styles.artImage} />
      <View style={styles.artInfo}>
        <Text style={styles.artTitle} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.artArtist}>{item.artist}</Text>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryText}>{item.category}</Text>
        </View>
      </View>
      <View style={styles.heartCircle}>
        <Heart size={16} color={COLORS.primary.navy} fill={COLORS.primary.navy} />
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      
      {/* --- HEADER --- */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Sparkles color={COLORS.primary.yellow} size={20} fill={COLORS.primary.yellow} />
          <ThemedText style={styles.headerTitle}>My Collection</ThemedText>
        </View>
        <Text style={styles.headerSub}>Handpicked masterpieces you love.</Text>
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.primary.navy} />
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
            <Heart size={40} color="#E5E7EB" />
          </View>
          <Text style={styles.emptyTitle}>Your gallery is empty</Text>
          <Text style={styles.emptySub}>
            Tapping the heart on an artwork saves it here for quick viewing.
          </Text>
          <TouchableOpacity 
            style={styles.exploreBtn}
            onPress={() => router.push('/')}
          >
            <Search color={COLORS.primary.yellow} size={20} />
            <Text style={styles.exploreBtnText}>Explore Gallery</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { 
    flex: 1, 
    backgroundColor: '#FFFFFF',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  header: { 
    paddingHorizontal: 20, 
    paddingVertical: 15,
    marginBottom: 10
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  headerTitle: { 
    paddingHorizontal: 20,
    paddingTop: 24, // Increased spacing to prevent text cutoff
    paddingBottom: 25,
    fontSize: 28, 
    fontWeight: '900', 
    color: COLORS.primary.navy,
    letterSpacing: -0.5
  },
  headerSub: { 
    fontSize: 15, 
    color: '#71717A', 
    marginTop: 4,
    fontWeight: '500'
  },
  centered: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  list: { 
    paddingHorizontal: 20, 
    paddingBottom: 100 
  },
  artCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 20,
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F1F1F4',
    // Professional subtle shadow
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
  },
  artImage: { 
    width: 70, 
    height: 70, 
    borderRadius: 14,
    backgroundColor: '#F3F4F6'
  },
  artInfo: { 
    flex: 1, 
    marginLeft: 15 
  },
  artTitle: { 
    fontSize: 17, 
    fontWeight: '800', 
    color: '#18181B' 
  },
  artArtist: { 
    fontSize: 14, 
    color: '#71717A', 
    marginTop: 2,
    fontWeight: '500'
  },
  categoryBadge: { 
    alignSelf: 'flex-start', 
    backgroundColor: '#F4F4F5', 
    paddingHorizontal: 8, 
    paddingVertical: 3, 
    borderRadius: 6, 
    marginTop: 6 
  },
  categoryText: { 
    fontSize: 10, 
    color: COLORS.primary.navy, 
    fontWeight: '800', 
    textTransform: 'uppercase' 
  },
  heartCircle: { 
    width: 36, 
    height: 36, 
    borderRadius: 12, 
    backgroundColor: '#F4F4F5', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  emptyContainer: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    padding: 40 
  },
  emptyIconCircle: { 
    width: 90, 
    height: 90, 
    borderRadius: 45, 
    backgroundColor: '#F9FAFB', 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginBottom: 20 
  },
  emptyTitle: { 
    fontSize: 20, 
    fontWeight: '800', 
    color: COLORS.primary.navy 
  },
  emptySub: { 
    textAlign: 'center', 
    color: '#71717A', 
    marginTop: 8, 
    lineHeight: 20, 
    marginBottom: 30,
    fontWeight: '500'
  },
  exploreBtn: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 10, 
    paddingHorizontal: 24, 
    height: 52, 
    borderRadius: 14, 
    backgroundColor: COLORS.primary.navy,
  },
  exploreBtnText: { 
    color: 'white', 
    fontSize: 15, 
    fontWeight: '800' 
  }
});