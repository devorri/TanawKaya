import { COLORS } from '@/constants/Colors';
import { supabase } from '@/lib/supabase';
import { Printer } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg'; // Need to install this

export default function QRManager() {
  const [artworks, setArtworks] = useState<any[]>([]);

  useEffect(() => {
    fetchArtworks();
  }, []);

  async function fetchArtworks() {
    const { data } = await supabase.from('artworks').select('id, title, qr_code_data');
    setArtworks(data || []);
  }

  const renderQRItem = ({ item }: { item: any }) => (
    <View style={styles.qrCard}>
      <View style={styles.qrContainer}>
        <QRCode 
          value={item.qr_code_data || item.id.toString()}
          size={120}
          color={COLORS.primary.navy}
        />
      </View>
      <View style={styles.info}>
        <Text style={styles.artTitle}>{item.title}</Text>
        <Text style={styles.artId}>ID: {item.qr_code_data}</Text>
        <View style={styles.btnRow}>
          <TouchableOpacity style={styles.miniBtn}>
            <Printer size={16} color={COLORS.primary.navy} />
            <Text style={styles.miniBtnText}>Print</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.hint}>Generate and print QR codes for museum placement.</Text>
      <FlatList 
        data={artworks}
        renderItem={renderQRItem}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={{ padding: 20 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  hint: { padding: 20, color: '#64748B', fontSize: 14, fontWeight: '500' },
  qrCard: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 15,
    marginBottom: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  qrContainer: { padding: 10, backgroundColor: '#FFF', borderRadius: 12, borderWidth: 1, borderColor: '#F1F5F9' },
  info: { flex: 1, marginLeft: 20 },
  artTitle: { fontSize: 18, fontWeight: '800', color: COLORS.primary.navy },
  artId: { fontSize: 12, color: '#94A3B8', marginTop: 4 },
  btnRow: { flexDirection: 'row', marginTop: 12 },
  miniBtn: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: COLORS.primary.yellow + '30', 
    paddingHorizontal: 12, 
    paddingVertical: 6, 
    borderRadius: 8,
    gap: 6
  },
  miniBtnText: { fontSize: 12, fontWeight: '700', color: COLORS.primary.navy }
});