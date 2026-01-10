import { COLORS } from '@/constants/Colors';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'expo-router';
import {
    ChevronLeft,
    Edit3,
    Image as ImageIcon,
    Search,
    Trash2
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

export default function GalleryManager() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [artworks, setArtworks] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchArtworks();
  }, []);

  const fetchArtworks = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('artworks')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setArtworks(data || []);
    } catch (e: any) {
      Alert.alert("Error", e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (id: string, title: string) => {
    Alert.alert(
      "Delete Artwork",
      `Are you sure you want to remove "${title}"? This cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Delete", 
          style: "destructive", 
          onPress: async () => {
            const { error } = await supabase.from('artworks').delete().eq('id', id);
            if (!error) {
              setArtworks(prev => prev.filter(item => item.id !== id));
            }
          }
        }
      ]
    );
  };

  const filteredArt = artworks.filter(item => 
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.artist.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.artCard}>
      <Image 
        source={{ uri: item.image_urls?.[0] }} 
        style={styles.thumbnail} 
      />
      <View style={styles.info}>
        <Text style={styles.artTitle} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.artArtist}>{item.artist}</Text>
        <View style={styles.categoryTag}>
            <Text style={styles.categoryText}>{item.category}</Text>
        </View>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity 
          style={styles.editBtn} 
          onPress={() => router.push({ pathname: '/admin/create-art', params: { id: item.id } })}
        >
          <Edit3 color={COLORS.primary.navy} size={18} />
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.deleteBtn} 
          onPress={() => handleDelete(item.id, item.title)}
        >
          <Trash2 color="#EF4444" size={18} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <ChevronLeft color={COLORS.primary.navy} size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Gallery Manager</Text>
      </View>

      <View style={styles.searchSection}>
        <View style={styles.searchBar}>
          <Search color="#94A3B8" size={20} />
          <TextInput
            placeholder="Search by title or artist..."
            placeholderTextColor="#94A3B8"
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={COLORS.primary.navy} style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={filteredArt}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <ImageIcon size={48} color="#CBD5E1" />
              <Text style={styles.emptyText}>No masterpieces found</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: 20, 
    backgroundColor: '#FFF' 
  },
  backBtn: { marginRight: 15 },
  headerTitle: { fontSize: 22, fontWeight: '900', color: COLORS.primary.navy },
  searchSection: { padding: 20, backgroundColor: '#FFF' },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 15,
    borderRadius: 15,
    height: 50,
    gap: 10
  },
  searchInput: { flex: 1, fontWeight: '600', color: COLORS.primary.navy },
  listContainer: { padding: 20, gap: 15 },
  artCard: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2
  },
  thumbnail: { width: 70, height: 70, borderRadius: 12, backgroundColor: '#F1F5F9' },
  info: { flex: 1, marginLeft: 15, justifyContent: 'center' },
  artTitle: { fontSize: 16, fontWeight: '800', color: COLORS.primary.navy },
  artArtist: { fontSize: 13, color: '#64748B', fontWeight: '500', marginTop: 2 },
  categoryTag: { 
    alignSelf: 'flex-start', 
    backgroundColor: '#F1F5F9', 
    paddingHorizontal: 8, 
    paddingVertical: 2, 
    borderRadius: 6, 
    marginTop: 6 
  },
  categoryText: { fontSize: 10, fontWeight: '800', color: '#94A3B8', textTransform: 'uppercase' },
  actions: { flexDirection: 'row', gap: 8 },
  editBtn: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center' },
  deleteBtn: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#FEF2F2', justifyContent: 'center', alignItems: 'center' },
  emptyState: { alignItems: 'center', marginTop: 100 },
  emptyText: { marginTop: 10, color: '#94A3B8', fontWeight: '600' }
});