import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { supabase } from '@/lib/supabase';
import { Audio, ResizeMode, Video } from 'expo-av';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronLeft, Download, Eye, Volume2 } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function ArtworkDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];

  const [artwork, setArtwork] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    fetchArtwork();
    return () => {
      if (sound) sound.unloadAsync(); // Clean up audio on exit
    };
  }, [id]);

  async function fetchArtwork() {
    const { data } = await supabase.from('artworks').select('*').eq('id', id).single();
    if (data) setArtwork(data);
    setLoading(false);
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

  if (loading) return <ActivityIndicator size="large" color={theme.tint} style={{flex:1}} />;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Floating Back Button */}
      <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
        <ChevronLeft color="black" size={28} />
      </TouchableOpacity>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* 1. Main Visual Art */}
        <Image source={{ uri: artwork?.image_url }} style={styles.mainImage} />

        <View style={styles.content}>
          <Text style={[styles.title, { color: theme.text }]}>{artwork?.title}</Text>
          <Text style={styles.artist}>Artist: {artwork?.artist}</Text>

          {/* Action Row */}
          <View style={styles.actionRow}>
            <TouchableOpacity style={[styles.btn, { backgroundColor: theme.tint }]} onPress={toggleAudio}>
              <Volume2 color="white" size={20} />
              <Text style={styles.btnText}>{isPlaying ? "Stop Audio" : "Listen (Blind Access)"}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.saveBtn}>
              <Download color={theme.tint} size={24} />
            </TouchableOpacity>
          </View>

          {/* 2. Sign Language Interpretation (For Deaf) */}
          {artwork?.video_url ? (
            <View style={styles.videoSection}>
              <View style={styles.sectionHeader}>
                <Eye color={theme.tint} size={20} />
                <Text style={[styles.sectionTitle, { color: theme.text }]}>Sign Language Video</Text>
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

          {/* 3. Text Description */}
          <Text style={[styles.sectionTitle, { color: theme.text, marginTop: 25 }]}>Description</Text>
          <Text style={[styles.description, { color: theme.textSecondary }]}>
            {artwork?.description}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  backButton: { position: 'absolute', top: 50, left: 20, zIndex: 10, backgroundColor: 'rgba(255,255,255,0.7)', padding: 10, borderRadius: 15 },
  mainImage: { width: '100%', height: 350 },
  content: { padding: 25, borderTopLeftRadius: 30, borderTopRightRadius: 30, marginTop: -30, backgroundColor: 'white' },
  title: { fontSize: 26, fontWeight: '800' },
  artist: { fontSize: 16, color: '#666', marginTop: 5, marginBottom: 20 },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: 15, marginBottom: 25 },
  btn: { flex: 1, flexDirection: 'row', height: 55, borderRadius: 15, justifyContent: 'center', alignItems: 'center', gap: 10 },
  btnText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  saveBtn: { width: 55, height: 55, borderRadius: 15, borderWidth: 1, borderColor: '#EEE', justifyContent: 'center', alignItems: 'center' },
  videoSection: { marginTop: 10, padding: 15, backgroundColor: '#F8F9FE', borderRadius: 20 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontWeight: '700' },
  videoPlayer: { width: '100%', height: 200, borderRadius: 12 },
  description: { fontSize: 16, lineHeight: 24, marginTop: 10 }
});