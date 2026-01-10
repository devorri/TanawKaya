import { useFocusEffect, useRouter } from 'expo-router';
import { BookOpen, GripVertical, Play, Sparkles, Trash2 } from 'lucide-react-native';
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
import { COLORS } from '@/constants/Colors';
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
    >
      <GripVertical size={20} color="#D1D5DB" style={styles.dragHandle} />
      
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
        <Trash2 size={18} color="#EF4444" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <Sparkles color={COLORS.primary.yellow} size={20} fill={COLORS.primary.yellow} />
          
          {/* brandContainer fixes the clipping issue */}
          <View style={styles.brandContainer}>
            <ThemedText style={styles.headerTitle}>My Itinerary</ThemedText>
          </View>
        </View>
        <Text style={styles.headerSub}>
          {loading ? "Updating your trip..." : `${queue.length} masterpieces waiting for you`}
        </Text>
      </View>

      {loading ? (
        <View style={styles.loadingCenter}>
          <ActivityIndicator size="large" color={COLORS.primary.navy} />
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
            <BookOpen size={40} color="#CBD5E1" />
          </View>
          <Text style={styles.emptyText}>Your itinerary is empty</Text>
          <Text style={styles.emptySub}>Add artworks you want to visit during your museum trip to see them here.</Text>
          
          <TouchableOpacity 
            style={styles.browseBtn} 
            onPress={() => router.push('/')}
          >
            <Text style={styles.browseBtnText}>Browse Collection</Text>
          </TouchableOpacity>
        </View>
      )}

      {!loading && queue.length > 0 && (
        <View style={styles.footer}>
          <TouchableOpacity 
            style={styles.startBtn} 
            activeOpacity={0.9}
            onPress={() => router.push(`/artwork/${queue[0].id}`)}
          >
            <View style={styles.playIconContainer}>
              <Play size={18} color={COLORS.primary.navy} fill={COLORS.primary.navy} />
            </View>
            <Text style={styles.startBtnText}>Start Guided Tour</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { 
    flex: 1, 
    backgroundColor: '#FFFFFF' 
  },
  header: { 
    paddingHorizontal: 20, 
    paddingTop: Platform.OS === 'android' ? 15 : 10,
    paddingBottom: 20 
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  // NEW STYLES FOR CLIPPING FIX
  brandContainer: {
    paddingTop: 8,
    paddingBottom: 4,
    overflow: 'visible',
  },
  headerTitle: { 
    fontSize: 28, 
    fontWeight: '900', 
    color: COLORS.primary.navy,
    letterSpacing: -0.5,
    lineHeight: 34,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  headerSub: { 
    fontSize: 15, 
    color: '#71717A', 
    marginTop: 2,
    fontWeight: '500' 
  },
  loadingCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  listContainer: { 
    paddingHorizontal: 20, 
    paddingBottom: 120 
  },
  queueCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 20,
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F1F5F9',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 2,
  },
  dragHandle: { 
    marginRight: 8 
  },
  thumb: { 
    width: 65, 
    height: 65, 
    borderRadius: 14, 
    backgroundColor: '#F1F5F9' 
  },
  details: { 
    flex: 1, 
    marginLeft: 12 
  },
  title: { 
    fontSize: 16, 
    fontWeight: '800', 
    color: '#18181B' 
  },
  artist: { 
    fontSize: 13, 
    color: '#64748B', 
    fontWeight: '500',
    marginTop: 2
  },
  typeBadge: { 
    alignSelf: 'flex-start', 
    backgroundColor: '#F1F5F9', 
    paddingHorizontal: 8, 
    paddingVertical: 3, 
    borderRadius: 6, 
    marginTop: 6 
  },
  typeText: { 
    fontSize: 10, 
    color: COLORS.primary.navy, 
    fontWeight: '800',
    textTransform: 'uppercase' 
  },
  removeBtn: { 
    padding: 10,
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    marginLeft: 5
  },
  emptyContainer: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    padding: 40 
  },
  emptyIconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20
  },
  emptyText: { 
    fontSize: 20, 
    fontWeight: '800', 
    color: COLORS.primary.navy 
  },
  emptySub: { 
    textAlign: 'center', 
    color: '#64748B', 
    marginTop: 8, 
    lineHeight: 20,
    fontWeight: '500' 
  },
  browseBtn: {
    marginTop: 25,
    backgroundColor: COLORS.primary.navy,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 14,
  },
  browseBtnText: {
    color: 'white',
    fontWeight: '800',
    fontSize: 15
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 25,
    backgroundColor: 'rgba(255,255,255,0.92)',
  },
  startBtn: {
    backgroundColor: COLORS.primary.navy,
    height: 64,
    borderRadius: 22,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    shadowColor: COLORS.primary.navy,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
  },
  playIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: COLORS.primary.yellow,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: -5
  },
  startBtnText: { 
    color: 'white', 
    fontSize: 17, 
    fontWeight: '900',
    letterSpacing: 0.5
  }
});