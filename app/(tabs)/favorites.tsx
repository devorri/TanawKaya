import { useRouter } from 'expo-router';
import { Globe, Heart, Library, Search, Smartphone, Trash2 } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { supabase } from '@/lib/supabase'; // Import Supabase
import { getOfflineArt, removeArtOffline } from '../../lib/sqlite';

export default function FavoritesScreen() {
  const router = useRouter();
  const [favorites, setFavorites] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    setLoading(true);
    try {
      // 1. Get Offline Data (SQLite)
      const offlineData = getOfflineArt() || [];
      
      // 2. Get Online Data (Supabase)
      const { data: { user } } = await supabase.auth.getUser();
      let onlineData: any[] = [];
      
      if (user) {
        const { data, error } = await supabase
          .from('favorites')
          .select(`
            id,
            artwork_id,
            artworks (*)
          `)
          .eq('user_id', user.id);
        
        if (data) {
          // Flatten the response to match your card structure
          onlineData = data.map(fav => ({
            ...fav.artworks,
            isOnline: true,
            favId: fav.id
          }));
        }
      }

      // 3. Merge them (using a Map to prevent duplicates)
      const combined = [...offlineData, ...onlineData];
      const uniqueData = Array.from(new Map(combined.map(item => [item.id, item])).values());
      
      setFavorites(uniqueData);
    } catch (error) {
      console.error("Data Load Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (id: string, title: string) => {
    Alert.alert(
      "Remove Artwork",
      `Remove "${title}" from your collection?`,
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Remove", 
          style: "destructive", 
          onPress: async () => {
            // Remove from Offline
            removeArtOffline(id);
            
            // Remove from Online (Supabase)
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
              await supabase.from('favorites').delete().eq('artwork_id', id).eq('user_id', user.id);
            }
            
            loadAllData(); 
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
      <Image source={{ uri: item.image_urls?.[0] || item.image_url }} style={styles.artImage} />
      
      <View style={styles.artInfo}>
        <Text style={styles.artTitle} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.artArtist}>{item.artist}</Text>
        
        <View style={styles.statusRow}>
          {item.isOnline ? (
            <View style={[styles.badge, styles.onlineBadge]}>
              <Globe size={10} color="#64748B" />
              <Text style={styles.onlineText}>Cloud Saved</Text>
            </View>
          ) : (
            <View style={[styles.badge, styles.offlineBadge]}>
              <Smartphone size={10} color="#D2042D" />
              <Text style={styles.offlineText}>Offline Ready</Text>
            </View>
          )}
        </View>
      </View>

      <TouchableOpacity 
        onPress={() => handleDelete(item.id, item.title)}
        style={styles.deleteBtn}
      >
        <Trash2 size={18} color="#D2042D" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View style={styles.mainContainer}>
      <StatusBar barStyle="dark-content" />
      
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.topHeader}>
          <View style={styles.brandWrapper}>
            <View style={styles.brandLogoContainer}>
               <Library color="#001F3F" size={20} strokeWidth={2.5} />
            </View>
            <View>
              <View style={styles.clippingFixContainer}>
                <ThemedText style={styles.headerTitle}>My Collection</ThemedText>
              </View>
              <ThemedText style={styles.brandTag}>SAVED MASTERPIECES</ThemedText>
            </View>
          </View>
        </View>
      </SafeAreaView>

      <View style={styles.content}>
        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator color="#D2042D" />
          </View>
        ) : favorites.length > 0 ? (
          <FlatList
            data={favorites}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderItem}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            ListHeaderComponent={<Text style={styles.headerSub}>You have {favorites.length} items in your collection.</Text>}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
              <Heart size={40} color="#F1F5F9" fill="#F1F5F9" />
            </View>
            <Text style={styles.emptyTitle}>Your gallery is empty</Text>
            <Text style={styles.emptySub}>
              Save artworks to access guides even without internet or to keep them for later.
            </Text>
            
            <TouchableOpacity 
              style={styles.exploreBtn} 
              onPress={() => router.push('/')}
            >
              <Search color="#FFFFFF" size={20} />
              <Text style={styles.exploreBtnText}>Explore Gallery</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: '#FAFAFB' },
  safeArea: { backgroundColor: '#FFF' },
  topHeader: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  brandWrapper: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  brandLogoContainer: { 
    width: 42, height: 42, borderRadius: 14, 
    backgroundColor: '#F8FAFC', justifyContent: 'center', alignItems: 'center', 
    borderWidth: 1, borderColor: '#F1F5F9' 
  },
  clippingFixContainer: { paddingTop: 6, overflow: 'visible' },
  headerTitle: { fontSize: 24, fontWeight: '900', color: '#001F3F', letterSpacing: -0.5, lineHeight: 30 },
  brandTag: { fontSize: 8, fontWeight: '800', color: '#AAA', letterSpacing: 1.5, marginTop: -2 },
  
  content: { flex: 1, paddingHorizontal: 20 },
  headerSub: { fontSize: 15, color: '#64748B', marginTop: 20, marginBottom: 20, fontWeight: '500' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { paddingBottom: 100 },
  
  artCard: {
    flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 24,
    marginBottom: 16, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#F1F5F9'
  },
  artImage: { width: 70, height: 70, borderRadius: 16, backgroundColor: '#F8FAFC' },
  artInfo: { flex: 1, marginLeft: 16 },
  artTitle: { fontSize: 16, fontWeight: '800', color: '#1A1A1A' },
  artArtist: { fontSize: 14, color: '#64748B', marginTop: 2, fontWeight: '500' },
  
  statusRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  offlineBadge: { backgroundColor: '#FFF1F1' },
  onlineBadge: { backgroundColor: '#F1F5F9' },
  offlineText: { fontSize: 10, color: '#D2042D', fontWeight: '800', textTransform: 'uppercase' },
  onlineText: { fontSize: 10, color: '#64748B', fontWeight: '800', textTransform: 'uppercase' },
  
  deleteBtn: { padding: 12, backgroundColor: '#FFF1F1', borderRadius: 16 },

  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingBottom: 60 },
  emptyIconCircle: { width: 90, height: 90, borderRadius: 45, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  emptyTitle: { fontSize: 22, fontWeight: '900', color: '#001F3F' },
  emptySub: { textAlign: 'center', color: '#64748B', marginTop: 10, lineHeight: 22, marginBottom: 32, fontWeight: '500' },
  exploreBtn: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 30, height: 56, borderRadius: 20, backgroundColor: '#D2042D' },
  exploreBtnText: { color: 'white', fontSize: 16, fontWeight: '800' }
});