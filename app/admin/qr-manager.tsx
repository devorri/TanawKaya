import { COLORS } from '@/constants/Colors';
import { supabase } from '@/lib/supabase';
import { Box, Printer, RefreshCcw, Search } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';

export default function QRManager() {
  const [artworks, setArtworks] = useState<any[]>([]);
  const [filteredArtworks, setFilteredArtworks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchArtworks();
  }, []);

  async function fetchArtworks() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('artworks')
        .select('id, title, artist, qr_code_data')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      setArtworks(data || []);
      setFilteredArtworks(data || []);
    } catch (e: any) {
      Alert.alert("Error", "Could not fetch artworks: " + e.message);
    } finally {
      setLoading(false);
    }
  }

  const handleSearch = (text: string) => {
    setSearch(text);
    const filtered = artworks.filter(art => 
      art.title?.toLowerCase().includes(text.toLowerCase()) || 
      art.qr_code_data?.toLowerCase().includes(text.toLowerCase())
    );
    setFilteredArtworks(filtered);
  };

  const renderQRItem = ({ item }: { item: any }) => (
    <View style={styles.qrCard}>
      <View style={styles.qrWrapper}>
        <QRCode 
          value={item.qr_code_data || item.id.toString()}
          size={100}
          color={COLORS.primary.navy}
          backgroundColor="white"
        />
      </View>
      
      <View style={styles.info}>
        <View>
          <Text style={styles.artTitle} numberOfLines={1}>{item.title || 'Untitled Artwork'}</Text>
          <Text style={styles.artArtist}>{item.artist || 'Unknown Artist'}</Text>
          <View style={styles.idBadge}>
            <Text style={styles.artId}>{item.qr_code_data || `ID: ${item.id}`}</Text>
          </View>
        </View>

        <TouchableOpacity 
          style={styles.printBtn}
          activeOpacity={0.7}
          onPress={() => Alert.alert(
            "Print Label", 
            `Prepare printing data for "${item.title || 'this piece'}"?`,
            [
              { text: "Cancel", style: "cancel" },
              { text: "Export Label", onPress: () => console.log("Printing Logic...") }
            ]
          )}
        >
          <Printer size={16} color={COLORS.primary.navy} strokeWidth={2.5} />
          <Text style={styles.printBtnText}>Prepare Label</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header with Stats and Search */}
      <View style={styles.header}>
        <View style={styles.statsRow}>
          <View>
            <Text style={styles.greeting}>Museum Registry</Text>
            <Text style={styles.subGreeting}>{artworks.length} total items registered</Text>
          </View>
          <TouchableOpacity onPress={fetchArtworks} style={styles.refreshBtn}>
            <RefreshCcw size={20} color={COLORS.primary.navy} />
          </TouchableOpacity>
        </View>

        <View style={styles.searchContainer}>
          <Search size={20} color="#94A3B8" />
          <TextInput 
            placeholder="Search by title or QR ID..." 
            placeholderTextColor="#94A3B8"
            style={styles.searchInput}
            value={search}
            onChangeText={handleSearch}
          />
        </View>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={COLORS.primary.navy} size="large" />
        </View>
      ) : (
        <FlatList 
          data={filteredArtworks}
          renderItem={renderQRItem}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Box size={48} color="#CBD5E1" />
              <Text style={styles.emptyText}>No artworks found</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 15,
    backgroundColor: '#FFF',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20
  },
  greeting: { fontSize: 24, fontWeight: '900', color: COLORS.primary.navy, letterSpacing: -0.5 },
  subGreeting: { fontSize: 13, color: '#94A3B8', fontWeight: '600', marginTop: 2 },
  refreshBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F1F5F9'
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 15,
    paddingHorizontal: 15,
    height: 50,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
    color: COLORS.primary.navy,
    fontWeight: '600'
  },
  listContent: { 
    padding: 20, 
    paddingBottom: 100 
  },
  qrCard: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 24,
    padding: 16,
    marginBottom: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F1F5F9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  qrWrapper: {
    padding: 10,
    backgroundColor: '#FFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  info: {
    flex: 1,
    marginLeft: 18,
    height: 120,
    justifyContent: 'space-between',
    paddingVertical: 4
  },
  artTitle: { fontSize: 18, fontWeight: '900', color: COLORS.primary.navy },
  artArtist: { fontSize: 14, color: '#64748B', fontWeight: '600', marginTop: 2 },
  idBadge: {
    backgroundColor: '#F8FAFC',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  artId: { 
    fontSize: 10, 
    color: '#94A3B8', 
    fontWeight: '800', 
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' 
  },
  printBtn: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: COLORS.primary.yellow, 
    paddingHorizontal: 14, 
    paddingVertical: 10, 
    borderRadius: 12,
    gap: 8,
    alignSelf: 'flex-start'
  },
  printBtnText: { fontSize: 13, fontWeight: '900', color: COLORS.primary.navy },
  emptyState: { alignItems: 'center', marginTop: 100 },
  emptyText: { marginTop: 10, color: '#94A3B8', fontWeight: '600' }
});