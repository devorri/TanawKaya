import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'expo-router';
import {
    ChevronLeft,
    Plus, QrCode, Trash2
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Image,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

export default function AdminDashboard() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];

  const [artworks, setArtworks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchArtworks();
  }, []);

  const fetchArtworks = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('artworks')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) console.error(error);
    else setArtworks(data || []);
    setLoading(false);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchArtworks();
    setRefreshing(false);
  };

  const deleteArtwork = async (id: string) => {
    const { error } = await supabase.from('artworks').delete().eq('id', id);
    if (error) alert(error.message);
    else fetchArtworks();
  };

  const renderArtwork = ({ item }: { item: any }) => (
    <View style={[styles.card, { backgroundColor: theme.card }]}>
      <Image source={{ uri: item.image_url }} style={styles.artThumb} />
      
      <View style={styles.cardContent}>
        <Text style={[styles.artTitle, { color: theme.text }]} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={styles.artArtist}>{item.artist}</Text>
        
        <View style={styles.qrBadge}>
          <QrCode size={14} color={theme.tint} />
          <Text style={[styles.qrText, { color: theme.tint }]}>QR Ready</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity 
          style={styles.qrBtn} 
          onPress={() => alert(`Showing QR for: ${item.title}`)} // You can navigate to a full QR view
        >
          <Image source={{ uri: item.qr_code_url }} style={styles.miniQr} />
        </TouchableOpacity>
        
        <TouchableOpacity onPress={() => deleteArtwork(item.id)}>
          <Trash2 size={20} color="#FF3B30" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <ChevronLeft color={theme.text} size={28} />
        </TouchableOpacity>
        <View>
          <Text style={[styles.headerTitle, { color: theme.text }]}>Admin Panel</Text>
          <Text style={styles.headerSub}>{artworks.length} Total Artworks</Text>
        </View>
      </View>

      {/* Content */}
      {loading && !refreshing ? (
        <ActivityIndicator size="large" color={theme.tint} style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={artworks}
          keyExtractor={(item) => item.id}
          renderItem={renderArtwork}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.tint} />
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={{ color: '#999' }}>No artworks created yet.</Text>
            </View>
          }
        />
      )}

      {/* Floating Add Button */}
      <TouchableOpacity 
        style={[styles.fab, { backgroundColor: theme.tint }]}
        onPress={() => router.push('/admin/create-art')}
      >
        <Plus color="white" size={30} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 25, paddingTop: 60, flexDirection: 'row', alignItems: 'center', gap: 15 },
  headerTitle: { fontSize: 24, fontWeight: '800' },
  headerSub: { fontSize: 14, color: '#888' },
  list: { padding: 20, paddingBottom: 100 },
  card: {
    flexDirection: 'row',
    borderRadius: 20,
    padding: 12,
    marginBottom: 15,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },
  artThumb: { width: 60, height: 60, borderRadius: 12, backgroundColor: '#EEE' },
  cardContent: { flex: 1, marginLeft: 15 },
  artTitle: { fontSize: 16, fontWeight: '700' },
  artArtist: { fontSize: 13, color: '#888', marginTop: 2 },
  qrBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 5 },
  qrText: { fontSize: 11, fontWeight: 'bold' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 15 },
  miniQr: { width: 40, height: 40, borderRadius: 5 },
  qrBtn: { padding: 4, borderRadius: 8, backgroundColor: '#F0EFFF' },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    width: 65,
    height: 65,
    borderRadius: 32.5,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#5D3FD3',
    shadowOpacity: 0.4,
    shadowRadius: 10,
  },
  empty: { alignItems: 'center', marginTop: 50 },
});