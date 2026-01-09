import { useLocalSearchParams, useRouter } from 'expo-router';
import {
    ArrowLeft,
    CheckCircle2,
    Heart,
    Mic,
    Play,
    Share2,
    Sparkles
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

import { COLORS } from '@/constants/Colors';
import { supabase } from '@/lib/supabase';
import { downloadArtworkForOffline } from '../../lib/offlineLogic';
import { isArtSaved, removeArtOffline } from '../../lib/sqlite';

const { width } = Dimensions.get('window');

export default function ArtworkDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  
  const [artwork, setArtwork] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    fetchArtworkDetails();
    checkOfflineStatus();
  }, [id]);

  const fetchArtworkDetails = async () => {
    try {
      const { data, error } = await supabase
        .from('artworks')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      setArtwork(data);
    } catch (error: any) {
      console.error(error.message);
      Alert.alert("Error", "Could not load artwork details.");
    } finally {
      setLoading(false);
    }
  };

  const checkOfflineStatus = () => {
    const saved = isArtSaved(id as string);
    setIsSaved(saved);
  };

  const handleToggleSave = async () => {
    if (isSaved) {
      // Remove from SQLite
      removeArtOffline(id as string);
      setIsSaved(false);
      Alert.alert("Removed", "Artwork removed from offline collection.");
    } else {
      setSyncing(true);
      // 1. Download files to FileSystem
      const success = await downloadArtworkForOffline(artwork);
      
      if (success) {
        setIsSaved(true);
        Alert.alert("Success", "Masterpiece saved for offline & accessible use!");
      } else {
        Alert.alert("Sync Failed", "Check your connection and try again.");
      }
      setSyncing(false);
    }
  };

  if (loading) return (
    <View style={styles.centered}>
      <ActivityIndicator size="large" color={COLORS.primary.navy} />
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* --- IMAGE HEADER --- */}
        <View style={styles.imageContainer}>
          <Image 
            source={{ uri: artwork.image_urls?.[0] || artwork.image_url }} 
            style={styles.mainImage} 
          />
          
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <ArrowLeft color="#000" size={24} />
          </TouchableOpacity>

          <View style={styles.actionFloat}>
            <TouchableOpacity style={styles.circleBtn}>
              <Share2 color={COLORS.primary.navy} size={20} />
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.circleBtn, isSaved && styles.savedBtn]} 
              onPress={handleToggleSave}
              disabled={syncing}
            >
              {syncing ? (
                <ActivityIndicator size="small" color={COLORS.primary.yellow} />
              ) : (
                <Heart 
                  color={isSaved ? COLORS.primary.yellow : COLORS.primary.navy} 
                  fill={isSaved ? COLORS.primary.yellow : 'transparent'} 
                  size={20} 
                />
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* --- CONTENT --- */}
        <View style={styles.detailsBox}>
          <View style={styles.badgeRow}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{artwork.category}</Text>
            </View>
            {isSaved && (
              <View style={styles.offlineReady}>
                <CheckCircle2 size={12} color="#166534" />
                <Text style={styles.offlineReadyText}>Available Offline</Text>
              </View>
            )}
          </View>

          <Text style={styles.title}>{artwork.title}</Text>
          <Text style={styles.artist}>by {artwork.artist}</Text>

          {/* --- ACCESSIBILITY TOOLS --- */}
          <View style={styles.toolsGrid}>
            <TouchableOpacity style={styles.toolCard}>
              <View style={[styles.toolIcon, { backgroundColor: '#E0E7FF' }]}>
                <Mic color="#4338CA" size={22} />
              </View>
              <Text style={styles.toolLabel}>Audio Guide</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.toolCard}>
              <View style={[styles.toolIcon, { backgroundColor: '#FEF3C7' }]}>
                <Play color="#B45309" size={22} />
              </View>
              <Text style={styles.toolLabel}>Sign Language</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>About this piece</Text>
          <Text style={styles.description}>{artwork.description}</Text>
        </View>
      </ScrollView>

      {/* --- BOTTOM SYNC BAR (Only when downloading) --- */}
      {syncing && (
        <View style={styles.syncBar}>
          <Sparkles color={COLORS.primary.yellow} size={18} />
          <Text style={styles.syncText}>Downloading high-quality assets...</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  imageContainer: { width: width, height: 400 },
  mainImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  backBtn: { 
    position: 'absolute', top: 50, left: 20, 
    backgroundColor: 'rgba(255,255,255,0.8)', padding: 10, borderRadius: 15 
  },
  actionFloat: { position: 'absolute', bottom: -25, right: 30, flexDirection: 'row', gap: 15 },
  circleBtn: { 
    width: 55, height: 55, borderRadius: 28, backgroundColor: '#FFF', 
    justifyContent: 'center', alignItems: 'center', elevation: 5,
    shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10
  },
  savedBtn: { backgroundColor: COLORS.primary.navy },
  detailsBox: { paddingHorizontal: 25, paddingTop: 40, paddingBottom: 100 },
  badgeRow: { flexDirection: 'row', gap: 10, marginBottom: 15 },
  categoryBadge: { backgroundColor: '#F3F4F6', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  categoryText: { fontSize: 12, fontWeight: '700', color: COLORS.primary.navy, textTransform: 'uppercase' },
  offlineReady: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#DCFCE7', paddingHorizontal: 10, borderRadius: 8 },
  offlineReadyText: { fontSize: 11, fontWeight: '700', color: '#166534' },
  title: { fontSize: 30, fontWeight: '900', color: '#1A1A1A', letterSpacing: -0.5 },
  artist: { fontSize: 18, color: '#71717A', marginTop: 5, fontWeight: '500' },
  toolsGrid: { flexDirection: 'row', gap: 20, marginTop: 30 },
  toolCard: { flex: 1, alignItems: 'center', padding: 15, borderRadius: 20, backgroundColor: '#FAFAFA', borderWidth: 1, borderColor: '#F1F1F4' },
  toolIcon: { width: 50, height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  toolLabel: { fontSize: 13, fontWeight: '700', color: '#1A1A1A' },
  divider: { height: 1, backgroundColor: '#F1F1F4', marginVertical: 30 },
  sectionTitle: { fontSize: 20, fontWeight: '800', color: '#1A1A1A', marginBottom: 12 },
  description: { fontSize: 16, color: '#4B5563', lineHeight: 26 },
  syncBar: { 
    position: 'absolute', bottom: 0, width: '100%', backgroundColor: COLORS.primary.navy, 
    flexDirection: 'row', padding: 20, alignItems: 'center', gap: 12, borderTopLeftRadius: 20, borderTopRightRadius: 20 
  },
  syncText: { color: '#FFF', fontWeight: '700', fontSize: 14 }
});