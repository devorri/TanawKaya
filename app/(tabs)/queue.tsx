import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useRouter } from 'expo-router';
import { BookOpen, GripVertical, Play, Trash2 } from 'lucide-react-native';
import React, { useState } from 'react';
import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function ToViewQueue() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];

  // Mock data - in a real app, this would come from SQLite or a global State
  const [queue, setQueue] = useState([
    { id: '1', title: 'Spoliarium', artist: 'Juan Luna', thumbnail: 'https://api.dicebear.com/7.x/shapes/svg?seed=Art1', type: 'Painting' },
    { id: '2', title: 'The Making of the Philippine Flag', artist: 'Fernando Amorsolo', thumbnail: 'https://api.dicebear.com/7.x/shapes/svg?seed=Art2', type: 'Painting' },
    { id: '3', title: 'Oblation', artist: 'Guillermo Tolentino', thumbnail: 'https://api.dicebear.com/7.x/shapes/svg?seed=Art3', type: 'Sculpture' },
  ]);

  const removeFromQueue = (id: string) => {
    setQueue(prev => prev.filter(item => item.id !== id));
  };

  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={[styles.queueCard, { backgroundColor: theme.card }]}
      // FIX: Use the actual artwork route instead of the tab group name
      onPress={() => router.push(`/artwork/${item.id}`)} 
    >
      <GripVertical size={20} color="#CCC" style={styles.dragHandle} />
      
      <Image source={{ uri: item.thumbnail }} style={styles.thumb} />
      
      <View style={styles.details}>
        <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.artist}>{item.artist}</Text>
        <View style={styles.typeBadge}>
          <Text style={styles.typeText}>{item.type}</Text>
        </View>
      </View>

      <TouchableOpacity onPress={() => removeFromQueue(item.id)} style={styles.removeBtn}>
        <Trash2 size={18} color="#FF3B30" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>My Itinerary</Text>
        <Text style={styles.headerSub}>{queue.length} items waiting to be explored</Text>
      </View>

      {queue.length > 0 ? (
        <FlatList
          data={queue}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContainer}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <BookOpen size={60} color="#CCC" />
          <Text style={styles.emptyText}>Your queue is empty</Text>
          <Text style={styles.emptySub}>Browse the gallery and add artworks you want to visit later.</Text>
          
          {/* FIX: Navigate back to home/gallery */}
          <TouchableOpacity 
            style={[styles.startBtn, { position: 'relative', marginTop: 20, width: 200 }]} 
            onPress={() => router.push('/')}
          >
            <Text style={styles.startBtnText}>Browse Art</Text>
          </TouchableOpacity>
        </View>
      )}

      {queue.length > 0 && (
        <TouchableOpacity 
          style={styles.startBtn} 
          activeOpacity={0.8}
          onPress={() => router.push(`/artwork/${queue[0].id}`)} // Start with first item
        >
          <Play size={20} color="white" fill="white" />
          <Text style={styles.startBtnText}>Start Guided Tour</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 25, paddingTop: 60 },
  headerTitle: { fontSize: 28, fontWeight: '800' },
  headerSub: { fontSize: 16, color: '#666', marginTop: 4 },
  listContainer: { paddingHorizontal: 20, paddingBottom: 120 },
  queueCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 20,
    marginBottom: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },
  dragHandle: { marginRight: 8 },
  thumb: { width: 55, height: 55, borderRadius: 12, backgroundColor: '#F0F0F0' },
  details: { flex: 1, marginLeft: 12 },
  title: { fontSize: 16, fontWeight: '700' },
  artist: { fontSize: 13, color: '#888' },
  typeBadge: { 
    alignSelf: 'flex-start', 
    backgroundColor: '#F0EFFF', 
    paddingHorizontal: 8, 
    paddingVertical: 2, 
    borderRadius: 6, 
    marginTop: 4 
  },
  typeText: { fontSize: 10, color: '#5D3FD3', fontWeight: 'bold' },
  removeBtn: { padding: 8 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyText: { fontSize: 18, fontWeight: '700', color: '#999', marginTop: 15 },
  emptySub: { textAlign: 'center', color: '#BBB', marginTop: 8, lineHeight: 20 },
  startBtn: {
    position: 'absolute',
    bottom: 30,
    left: 25,
    right: 25,
    backgroundColor: '#5D3FD3',
    height: 60,
    borderRadius: 20,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    elevation: 5,
  },
  startBtnText: { color: 'white', fontSize: 18, fontWeight: '700' }
});