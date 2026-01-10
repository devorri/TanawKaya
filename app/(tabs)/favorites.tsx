import { useRouter } from 'expo-router';
import { Heart, Search, Smartphone, Sparkles, Trash2 } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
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

// UPDATED IMPORT PATH: Up two levels to root, then into lib
import { getOfflineArt, removeArtOffline } from '../../lib/sqlite';

export default function FavoritesScreen() {
  const router = useRouter();
  const [favorites, setFavorites] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Load local data when the screen is viewed
  useEffect(() => {
    loadLocalData();
  }, []);

  const loadLocalData = () => {
    setLoading(true);
    try {
      const data = getOfflineArt();
      setFavorites(data || []);
    } catch (error) {
      console.error("SQLite Load Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (id: string, title: string) => {
    Alert.alert(
      "Remove Offline Copy",
      `This will delete the local images, audio, and sign language video for "${title}".`,
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Remove", 
          style: "destructive", 
          onPress: () => {
            removeArtOffline(id);
            loadLocalData(); 
          } 
        }
      ]
    );
  };

  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={styles.artCard}
      onPress={() => router.push(`/artwork/${item.id}`)} 
      activeOpacity={0.7}
    >
      <Image source={{ uri: item.image_url }} style={styles.artImage} />
      
      <View style={styles.artInfo}>
        <Text style={styles.artTitle} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.artArtist}>{item.artist}</Text>
        
        <View style={styles.statusRow}>
          <View style={styles.offlineBadge}>
            <Smartphone size={10} color="#166534" />
            <Text style={styles.offlineText}>Offline Ready</Text>
          </View>
          <Text style={styles.categoryText}>{item.category}</Text>
        </View>
      </View>

      <TouchableOpacity 
        onPress={() => handleDelete(item.id, item.title)}
        style={styles.deleteBtn}
      >
        <Trash2 size={18} color="#FF4444" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.brandIcon}>
            <Sparkles color={COLORS.primary.yellow} size={16} fill={COLORS.primary.yellow} />
          </View>
          
          {/* Brand Container added here to fix clipping */}
          <View style={styles.brandContainer}>
            <ThemedText style={styles.headerTitle}>My Collection</ThemedText>
          </View>
        </View>
        <Text style={styles.headerSub}>Offline masterpieces for accessible viewing.</Text>
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator color={COLORS.primary.navy} />
        </View>
      ) : favorites.length > 0 ? (
        <FlatList
          data={favorites}
          keyExtractor={(item) => item.id.toString()}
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
            Save artworks to access audio guides and sign language videos even without internet.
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
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 
  },
  header: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 15 },
  headerTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandIcon: { backgroundColor: COLORS.primary.navy, padding: 6, borderRadius: 8 },
  
  // NEW STYLES FOR CLIPPING FIX
  brandContainer: {
    paddingTop: 8,
    paddingBottom: 4,
    overflow: 'visible',
  },
  headerTitle: { 
    fontSize: 26, 
    fontWeight: '900', 
    color: COLORS.primary.navy, 
    letterSpacing: -0.5,
    lineHeight: 32,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },

  headerSub: { fontSize: 14, color: '#71717A', marginTop: 2, fontWeight: '500' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { paddingHorizontal: 20, paddingBottom: 100 },
  artCard: {
    flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 22,
    marginBottom: 16, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#F1F1F4',
    shadowColor: "#000", shadowOpacity: 0.03, shadowRadius: 10, elevation: 2,
  },
  artImage: { width: 75, height: 75, borderRadius: 16, backgroundColor: '#F3F4F6' },
  artInfo: { flex: 1, marginLeft: 15 },
  artTitle: { fontSize: 17, fontWeight: '800', color: '#18181B' },
  artArtist: { fontSize: 14, color: '#71717A', marginTop: 2, fontWeight: '500' },
  statusRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 10 },
  offlineBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#F0FDF4',
    paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, borderWidth: 0.5, borderColor: '#BBF7D0'
  },
  offlineText: { fontSize: 9, color: '#166534', fontWeight: '700', textTransform: 'uppercase' },
  categoryText: { fontSize: 10, color: '#A1A1AA', fontWeight: '700', textTransform: 'uppercase' },
  deleteBtn: { padding: 10, backgroundColor: '#FFF1F2', borderRadius: 12 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyIconCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#F9FAFB', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  emptyTitle: { fontSize: 22, fontWeight: '900', color: COLORS.primary.navy },
  emptySub: { textAlign: 'center', color: '#71717A', marginTop: 10, lineHeight: 22, marginBottom: 32 },
  exploreBtn: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 28, height: 56, borderRadius: 18, backgroundColor: COLORS.primary.navy },
  exploreBtnText: { color: 'white', fontSize: 16, fontWeight: '800' }
});