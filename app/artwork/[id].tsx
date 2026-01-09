import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { supabase } from '@/lib/supabase';
import { downloadArtworkForOffline } from '@/lib/sync'; // We built this earlier!
import { Audio, ResizeMode, Video } from 'expo-av';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronLeft, Download, Eye, Volume2 } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function ArtworkDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];

  const [artwork, setArtwork] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    fetchArtwork();
    return () => {
      if (sound) sound.unloadAsync();
    };
  }, [id]);

  async function fetchArtwork() {
    try {
      // FIX 1: Convert id to Number because schema uses integer
      const { data, error } = await supabase
        .from('artworks')
        .select('*')
        .eq('id', Number(id)) 
        .single();

      if (error) throw error;
      setArtwork(data);
    } catch (e) {
      console.error(e);
      Alert.alert("Error", "Could not load artwork details.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDownload() {
    setIsDownloading(true);
    // Transform data to match the interface expected by sync.ts
    const syncData = {
      ...artwork,
      image_url: artwork.image_urls[0], // Use first image from array
    };
    
    const success = await downloadArtworkForOffline(syncData);
    if (success) {
      Alert.alert("Success", "Artwork saved for offline viewing!");
    }
    setIsDownloading(false);
  }

  async function toggleAudio() {
    if (sound) {
      isPlaying ? await sound.pauseAsync() : await sound.playAsync();
      setIsPlaying(!isPlaying);
    } else if (artwork?.audio_url) {
      const { sound: newSound } = await Audio.Sound.createAsync({ uri: artwork.audio_url });
      setSound(newSound);
      await newSound.playAsync();
      setIsPlaying(true);
    }
  }

  if (loading) return (
    <View style={styles.centered}>
      <ActivityIndicator size="large" color="#5D3FD3" />
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
        <ChevronLeft color="black" size={28} />
      </TouchableOpacity>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* FIX 2: Handle the image_urls ARRAY from your schema */}
        <Image 
          source={{ uri: artwork?.image_urls?.[0] || 'https://via.placeholder.com/400' }} 
          style={styles.mainImage} 
        />

        <View style={styles.content}>
          <Text style={[styles.title, { color: theme.text }]}>{artwork?.title}</Text>
          <Text style={styles.artist}>By {artwork?.artist} • {artwork?.date_text}</Text>

          <View style={styles.actionRow}>
            <TouchableOpacity 
              style={[styles.btn, { backgroundColor: '#5D3FD3' }]} 
              onPress={toggleAudio}
            >
              <Volume2 color="white" size={20} />
              <Text style={styles.btnText}>{isPlaying ? "Stop Audio" : "Listen (Audio Guide)"}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.saveBtn} 
              onPress={handleDownload}
              disabled={isDownloading}
            >
              {isDownloading ? (
                <ActivityIndicator color="#5D3FD3" />
              ) : (
                <Download color="#5D3FD3" size={24} />
              )}
            </TouchableOpacity>
          </View>

          {/* Sign Language Interpretation */}
          {artwork?.video_url ? (
            <View style={styles.videoSection}>
              <View style={styles.sectionHeader}>
                <Eye color="#5D3FD3" size={20} />
                <Text style={[styles.sectionTitle, { color: theme.text }]}>Sign Language Interpretation</Text>
              </View>
              <Video
                source={{ uri: artwork.video_url }}
                style={styles.videoPlayer}
                useNativeControls
                resizeMode={ResizeMode.CONTAIN}
                isLooping
              />
            </View>
          ) : null}

          <Text style={[styles.sectionTitle, { color: theme.text, marginTop: 25 }]}>About this Artwork</Text>
          {/* Note: Your schema uses description_blocks (JSONB). 
              If you store a simple string in 'description', change this accordingly. */}
          <Text style={[styles.description, { color: '#666' }]}>
            {artwork?.description || "No description provided."}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  backButton: { position: 'absolute', top: 50, left: 20, zIndex: 10, backgroundColor: 'rgba(255,255,255,0.8)', padding: 10, borderRadius: 15 },
  mainImage: { width: '100%', height: 400, backgroundColor: '#EEE' },
  content: { padding: 25, borderTopLeftRadius: 30, borderTopRightRadius: 30, marginTop: -30, backgroundColor: 'white' },
  title: { fontSize: 26, fontWeight: '800' },
  artist: { fontSize: 16, color: '#888', marginTop: 5, marginBottom: 20 },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: 15, marginBottom: 25 },
  btn: { flex: 1, flexDirection: 'row', height: 55, borderRadius: 15, justifyContent: 'center', alignItems: 'center', gap: 10 },
  btnText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  saveBtn: { width: 55, height: 55, borderRadius: 15, borderWidth: 1, borderColor: '#DDD', justifyContent: 'center', alignItems: 'center' },
  videoSection: { marginTop: 10, padding: 15, backgroundColor: '#F0EFFF', borderRadius: 20 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontWeight: '700' },
  videoPlayer: { width: '100%', height: 220, borderRadius: 12, backgroundColor: 'black' },
  description: { fontSize: 16, lineHeight: 24, marginTop: 10, paddingBottom: 50 }
});