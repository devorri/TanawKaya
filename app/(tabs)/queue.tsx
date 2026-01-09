import { useRouter } from 'expo-router';
import { BookOpen, GripVertical, Play, Sparkles, Trash2 } from 'lucide-react-native';
import React, { useState } from 'react';
import {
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

export default function ToViewQueue() {
  const router = useRouter();

  // Mock data - updated to match tanaw.kaya branding
  const [queue, setQueue] = useState([
    { id: '1', title: 'Spoliarium', artist: 'Juan Luna', thumbnail: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?q=80&w=200', type: 'Painting' },
    { id: '2', title: 'The Making of the Philippine Flag', artist: 'Fernando Amorsolo', thumbnail: 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?q=80&w=200', type: 'Painting' },
    { id: '3', title: 'Oblation', artist: 'Guillermo Tolentino', thumbnail: 'https://images.unsplash.com/photo-1549490349-8643362247b5?q=80&w=200', type: 'Sculpture' },
  ]);

  const removeFromQueue = (id: string) => {
    setQueue(prev => prev.filter(item => item.id !== id));
  };

  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={styles.queueCard}
      onPress={() => router.push(`/artwork/${item.id}`)} 
    >
      <GripVertical size={20} color="#D1D5DB" style={styles.dragHandle} />
      
      <Image source={{ uri: item.thumbnail }} style={styles.thumb} />
      
      <View style={styles.details}>
        <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.artist}>{item.artist}</Text>
        <View style={styles.typeBadge}>
          <Text style={styles.typeText}>{item.type}</Text>
        </View>
      </View>

      <TouchableOpacity onPress={() => removeFromQueue(item.id)} style={styles.removeBtn}>
        <Trash2 size={18} color="#EF4444" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      
      {/* --- HEADER --- */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <Sparkles color={COLORS.primary.yellow} size={20} fill={COLORS.primary.yellow} />
          <ThemedText style={styles.headerTitle}>My Itinerary</ThemedText>
        </View>
        <Text style={styles.headerSub}>{queue.length} masterpieces waiting for you</Text>
      </View>

      {queue.length > 0 ? (
        <FlatList
          data={queue}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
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

      {queue.length > 0 && (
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
  headerTitle: { 
    paddingHorizontal: 20,
    paddingTop: 24, // Increased spacing to prevent text cutoff
    paddingBottom: 25,
    fontSize: 28, 
    fontWeight: '900', 
    color: COLORS.primary.navy,
    letterSpacing: -0.5
  },
  headerSub: { 
    fontSize: 15, 
    color: '#71717A', 
    marginTop: 4,
    fontWeight: '500' 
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
    width: 60, 
    height: 60, 
    borderRadius: 12, 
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
    fontWeight: '500' 
  },
  typeBadge: { 
    alignSelf: 'flex-start', 
    backgroundColor: '#F1F5F9', 
    paddingHorizontal: 8, 
    paddingVertical: 2, 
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
    padding: 8,
    backgroundColor: '#FEF2F2',
    borderRadius: 10,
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
    backgroundColor: 'rgba(255,255,255,0.9)', // Slight blur effect
  },
  startBtn: {
    backgroundColor: COLORS.primary.navy,
    height: 64,
    borderRadius: 20,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    shadowColor: COLORS.primary.navy,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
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