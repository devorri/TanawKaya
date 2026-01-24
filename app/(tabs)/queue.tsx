import { useFocusEffect, useRouter } from 'expo-router';
import { BookOpen, GripVertical, Map, Play, Trash2 } from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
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
import { supabase } from '@/lib/supabase';

export default function ToViewQueue() {
  const router = useRouter();
  const [queue, setQueue] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      fetchQueue();
    }, [])
  );

  async function fetchQueue() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('queue')
        .select(`
          id,
          artwork_id,
          added_at,
          artworks (
            id,
            title,
            artist,
            image_urls,
            category
          )
        `)
        .eq('user_id', user.id)
        .order('added_at', { ascending: true });

      if (error) throw error;

      if (data) {
        const formatted = data.map((item: any) => ({
          queueRecordId: item.id,
          ...item.artworks,
        }));
        setQueue(formatted);
      }
    } catch (error: any) {
      console.error("Queue Fetch Error:", error.message);
      Alert.alert("Error", "Could not load your itinerary.");
    } finally {
      setLoading(false);
    }
  }

  const removeFromQueue = async (queueRecordId: string) => {
    try {
      const { error } = await supabase
        .from('queue')
        .delete()
        .eq('id', queueRecordId);

      if (error) throw error;
      setQueue(prev => prev.filter(item => item.queueRecordId !== queueRecordId));
    } catch (error: any) {
      Alert.alert("Error", "Could not remove item from itinerary.");
    }
  };

  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={styles.queueCard}
      onPress={() => router.push(`/artwork/${item.id}`)} 
      activeOpacity={0.7}
    >
      <GripVertical size={20} color="#CBD5E1" style={styles.dragHandle} />
      
      <Image 
        source={{ uri: item.image_urls?.[0] || 'https://via.placeholder.com/150' }} 
        style={styles.thumb} 
      />
      
      <View style={styles.details}>
        <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.artist}>{item.artist || 'Unknown Artist'}</Text>
        <View style={styles.typeBadge}>
          <Text style={styles.typeText}>{item.category || 'Exhibit'}</Text>
        </View>
      </View>

      <TouchableOpacity 
        onPress={() => removeFromQueue(item.queueRecordId)} 
        style={styles.removeBtn}
      >
        <Trash2 size={18} color="#D2042D" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View style={styles.mainContainer}>
      <StatusBar barStyle="dark-content" />
      
      {/* --- 1. PATTERN HEADER --- */}
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.topHeader}>
          <View style={styles.brandWrapper}>
            <View style={styles.brandLogoContainer}>
               <Map color="#001F3F" size={20} strokeWidth={2.5} />
            </View>
            <View>
              <View style={styles.clippingFixContainer}>
                <ThemedText style={styles.headerTitle}>My Itinerary</ThemedText>
              </View>
              <ThemedText style={styles.brandTag}>YOUR MUSEUM TRIP</ThemedText>
            </View>
          </View>
        </View>
      </SafeAreaView>

      {/* --- 2. LIST CONTENT --- */}
      <View style={styles.content}>
        <Text style={styles.headerSub}>
          {loading ? "Updating your trip..." : `${queue.length} masterpieces waiting for you`}
        </Text>

        {loading ? (
          <View style={styles.loadingCenter}>
            <ActivityIndicator size="large" color="#D2042D" />
          </View>
        ) : queue.length > 0 ? (
          <FlatList
            data={queue}
            renderItem={renderItem}
            keyExtractor={item => item.queueRecordId}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
            onRefresh={fetchQueue}
            refreshing={loading}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
              <BookOpen size={40} color="#F1F5F9" fill="#F1F5F9" />
            </View>
            <Text style={styles.emptyTitle}>Your itinerary is empty</Text>
            <Text style={styles.emptySub}>Add artworks you want to visit during your museum trip to see them here.</Text>
            
            <TouchableOpacity 
              style={styles.browseBtn} 
              onPress={() => router.push('/')}
            >
              <Text style={styles.browseBtnText}>Browse Collection</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* --- 3. STICKY ACTION BUTTON --- */}
      {!loading && queue.length > 0 && (
        <View style={styles.footer}>
          <TouchableOpacity 
            style={styles.startBtn} 
            activeOpacity={0.9}
            onPress={() => router.push(`/artwork/${queue[0].id}`)}
          >
            <View style={styles.playIconContainer}>
              <Play size={18} color="#FFFFFF" fill="#FFFFFF" />
            </View>
            <Text style={styles.startBtnText}>Start Guided Tour</Text>
          </TouchableOpacity>
        </View>
      )}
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
    width: 42, 
    height: 42, 
    borderRadius: 14, 
    backgroundColor: '#F8FAFC', 
    justifyContent: 'center', 
    alignItems: 'center', 
    borderWidth: 1, 
    borderColor: '#F1F5F9' 
  },
  clippingFixContainer: { paddingTop: 6, overflow: 'visible' },
  headerTitle: { 
    fontSize: 24, 
    fontWeight: '900', 
    color: '#001F3F', 
    letterSpacing: -0.5,
    lineHeight: 30,
  },
  brandTag: { fontSize: 8, fontWeight: '800', color: '#AAA', letterSpacing: 1.5, marginTop: -2 },
  
  content: { flex: 1, paddingHorizontal: 20 },
  headerSub: { 
    fontSize: 15, 
    color: '#64748B', 
    marginTop: 20, 
    marginBottom: 20,
    fontWeight: '500' 
  },
  loadingCenter: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  listContainer: { paddingBottom: 120 },
  
  // DRAGGABLE CARD PATTERN
  queueCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 24,
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F1F5F9',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.02,
    shadowRadius: 8,
  },
  dragHandle: { marginRight: 8 },
  thumb: { 
    width: 65, 
    height: 65, 
    borderRadius: 16, 
    backgroundColor: '#F8FAFC' 
  },
  details: { flex: 1, marginLeft: 14 },
  title: { fontSize: 16, fontWeight: '800', color: '#1A1A1A' },
  artist: { fontSize: 13, color: '#64748B', fontWeight: '500', marginTop: 2 },
  
  typeBadge: { 
    alignSelf: 'flex-start', 
    backgroundColor: '#FFF1F1', 
    paddingHorizontal: 8, 
    paddingVertical: 3, 
    borderRadius: 8, 
    marginTop: 8 
  },
  typeText: { fontSize: 10, color: '#D2042D', fontWeight: '800', textTransform: 'uppercase' },
  
  removeBtn: { 
    padding: 12, 
    backgroundColor: '#FFF1F1', 
    borderRadius: 16,
    marginLeft: 5
  },

  // EMPTY STATE
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingBottom: 40 },
  emptyIconCircle: { 
    width: 90, 
    height: 90, 
    borderRadius: 45, 
    backgroundColor: '#FFF', 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10
  },
  emptyTitle: { fontSize: 22, fontWeight: '900', color: '#001F3F' },
  emptySub: { textAlign: 'center', color: '#64748B', marginTop: 10, lineHeight: 22, fontWeight: '500' },
  
  browseBtn: {
    marginTop: 30,
    backgroundColor: '#001F3F',
    paddingHorizontal: 28,
    height: 54,
    borderRadius: 18,
    justifyContent: 'center'
  },
  browseBtnText: { color: 'white', fontWeight: '800', fontSize: 15 },

  // FOOTER CTA
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 25,
    backgroundColor: 'rgba(250, 250, 251, 0.9)',
  },
  startBtn: {
    backgroundColor: '#D2042D',
    height: 64,
    borderRadius: 22,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#D2042D',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  playIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  startBtnText: { color: 'white', fontSize: 17, fontWeight: '900' }
});