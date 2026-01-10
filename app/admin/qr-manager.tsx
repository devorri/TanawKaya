import { COLORS } from '@/constants/Colors';
import { supabase } from '@/lib/supabase';
import * as MediaLibrary from 'expo-media-library';
import * as Print from 'expo-print';
import { useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { Edit3, Image as ImageIcon, Printer, RefreshCcw, Search, Trash2 } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import ViewShot, { captureRef } from 'react-native-view-shot';

export default function QRManager() {
  const router = useRouter();
  const [artworks, setArtworks] = useState<any[]>([]);
  const [filteredArtworks, setFilteredArtworks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Ref for the hidden label capture
  const viewShotRef = useRef<any>(null);
  const [activeItem, setActiveItem] = useState<any>(null);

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
      Alert.alert("Error", e.message);
    } finally {
      setLoading(false);
    }
  }

  // --- PDF PRINTING ---
  const handlePrintPDF = async (item: any) => {
    try {
      const html = `
        <html>
          <body style="display:flex; flex-direction:column; align-items:center; justify-content:center; padding:50px; font-family:sans-serif;">
            <div style="border:4px solid #1C2B48; padding:40px; border-radius:30px; text-align:center; width: 400px;">
              <h1 style="font-size:44px; color:#1C2B48; margin-bottom:5px;">${item.title}</h1>
              <h2 style="color:#64748B; font-size:28px; margin-top:0;">${item.artist}</h2>
              <img src="https://quickchart.io/qr?text=${item.qr_code_data}&size=350" style="width:350px; height:350px; margin-top:20px;" />
              <p style="margin-top:30px; font-size:18px; letter-spacing:2px; font-weight:bold; color:#1C2B48;">TANAW MUSEUM</p>
            </div>
          </body>
        </html>
      `;
      const { uri } = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(uri, { UTI: '.pdf', mimeType: 'application/pdf' });
    } catch (e) {
      Alert.alert("Error", "Failed to generate PDF");
    }
  };

  // --- SAVE STYLED IMAGE TO GALLERY ---
  const handleSaveToGallery = async (item: any) => {
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert("Permission Denied", "Enable gallery access in settings.");
        return;
      }

      setLoading(true);
      // Set the item to be rendered in the hidden view
      setActiveItem(item);

      // Small delay to ensure the hidden view updates with new data
      setTimeout(async () => {
        try {
          const uri = await captureRef(viewShotRef, {
            format: 'png',
            quality: 1.0,
            result: 'tmpfile'
          });

          await MediaLibrary.saveToLibraryAsync(uri);
          Alert.alert("Success!", "Styled label saved to Gallery.");
        } catch (err) {
          Alert.alert("Error", "Failed to capture label.");
        } finally {
          setLoading(false);
          setActiveItem(null);
        }
      }, 500);

    } catch (e) {
      setLoading(false);
    }
  };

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
          size={60} 
          color={COLORS.primary.navy}
          backgroundColor="white"
        />
      </View>
      
      <View style={styles.info}>
        <View>
          <Text style={styles.artTitle} numberOfLines={1}>{item.title || 'Untitled'}</Text>
          <Text style={styles.artArtist}>{item.artist || 'Unknown'}</Text>
        </View>

        <View style={styles.buttonRow}>
          <TouchableOpacity 
            style={styles.actionBtn}
            onPress={() => router.push({ pathname: '/admin/create-art', params: { id: item.id } })}
          >
            <Edit3 size={14} color={COLORS.primary.navy} />
          </TouchableOpacity>

          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#F1F5F9' }]} onPress={() => handlePrintPDF(item)}>
            <Printer size={14} color={COLORS.primary.navy} />
            <Text style={styles.btnLabel}>PDF</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#E0E7FF' }]} onPress={() => handleSaveToGallery(item)}>
            <ImageIcon size={14} color="#4F46E5" />
            <Text style={[styles.btnLabel, { color: '#4F46E5' }]}>SAVE</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionBtn, { backgroundColor: '#FEE2E2' }]} 
            onPress={() => {
                Alert.alert("Delete", `Remove ${item.title}?`, [
                    { text: "Cancel" },
                    { text: "Delete", style: "destructive", onPress: async () => {
                        await supabase.from('artworks').delete().eq('id', item.id);
                        fetchArtworks();
                    }}
                ])
            }}
          >
            <Trash2 size={14} color="#EF4444" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* HEADER & SEARCH */}
      <View style={styles.header}>
        <View style={styles.statsRow}>
          <View>
            <Text style={styles.greeting}>Museum Registry</Text>
            <Text style={styles.subGreeting}>{artworks.length} items registered</Text>
          </View>
          <TouchableOpacity onPress={fetchArtworks} style={styles.refreshBtn}>
            <RefreshCcw size={20} color={COLORS.primary.navy} />
          </TouchableOpacity>
        </View>

        <View style={styles.searchContainer}>
          <Search size={20} color="#94A3B8" />
          <TextInput 
            placeholder="Search registry..." 
            placeholderTextColor="#94A3B8"
            style={styles.searchInput}
            value={search}
            onChangeText={handleSearch}
          />
        </View>
      </View>

      <FlatList 
        data={filteredArtworks}
        renderItem={renderQRItem}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {loading && (
        <View style={styles.floatingLoader}>
           <ActivityIndicator color={COLORS.primary.navy} size="small" />
        </View>
      )}

      {/* HIDDEN VIEW FOR IMAGE CAPTURE (MATCHES PDF DESIGN) */}
      <View style={styles.hiddenContainer} pointerEvents="none">
        <ViewShot ref={viewShotRef} options={{ format: "png", quality: 1.0 }}>
          <View style={styles.labelPreview}>
            <Text style={styles.labelTitle}>{activeItem?.title || 'Title'}</Text>
            <Text style={styles.labelArtist}>{activeItem?.artist || 'Artist'}</Text>
            <View style={styles.labelQR}>
              <QRCode 
                value={activeItem?.qr_code_data || "placeholder"}
                size={250}
                color="#1C2B48"
              />
            </View>
            <Text style={styles.labelMuseum}>INCLUSIVIEW MUSEUM</Text>
          </View>
        </ViewShot>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  header: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 15 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  greeting: { fontSize: 26, fontWeight: '900', color: COLORS.primary.navy },
  subGreeting: { fontSize: 13, color: '#94A3B8', fontWeight: '600' },
  refreshBtn: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#F8FAFC', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#F1F5F9' },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F1F5F9', borderRadius: 15, paddingHorizontal: 15, height: 50 },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 15, color: COLORS.primary.navy, fontWeight: '600' },
  listContent: { padding: 20, paddingBottom: 100 },
  qrCard: { flexDirection: 'row', backgroundColor: '#FFF', borderRadius: 20, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: '#F1F5F9', elevation: 2 },
  qrWrapper: { padding: 6, borderRadius: 12, borderWidth: 1, borderColor: '#F1F5F9' },
  info: { flex: 1, marginLeft: 12, justifyContent: 'space-between' },
  artTitle: { fontSize: 15, fontWeight: '900', color: COLORS.primary.navy },
  artArtist: { fontSize: 12, color: '#64748B', marginBottom: 8 },
  buttonRow: { flexDirection: 'row', gap: 5 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.primary.yellow, paddingHorizontal: 8, paddingVertical: 6, borderRadius: 8, gap: 4 },
  btnLabel: { fontSize: 10, fontWeight: '900', color: COLORS.primary.navy },
  floatingLoader: { position: 'absolute', bottom: 30, alignSelf: 'center', backgroundColor: '#FFF', padding: 12, borderRadius: 25, elevation: 10 },
  
  // STYLES FOR THE CAPTURED IMAGE
  hiddenContainer: { position: 'absolute', left: -1000, top: 0 }, // Off-screen
  labelPreview: {
    width: 400,
    backgroundColor: '#FFFFFF',
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 10,
    borderColor: '#1C2B48',
    borderRadius: 40,
  },
  labelTitle: { fontSize: 36, fontWeight: '900', color: '#1C2B48', textAlign: 'center' },
  labelArtist: { fontSize: 22, color: '#64748B', marginTop: 5, marginBottom: 20 },
  labelQR: { padding: 20, backgroundColor: '#FFF', borderRadius: 20 },
  labelMuseum: { fontSize: 18, fontWeight: 'bold', color: '#1C2B48', marginTop: 25, letterSpacing: 3 }
});