import { ThemedText } from '@/components/themed-text';
import Card from '@/components/ui/Card';
import { supabase } from '@/lib/supabase';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  Clock,
  Compass,
  Flame,
  Heart,
  LayoutGrid,
  Search
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Image,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

const { width } = Dimensions.get('window');
const CATEGORIES = ['All', 'Paintings', 'Sculptures', 'Historical', 'Digital'];

export default function HomeScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [nickname, setNickname] = useState('');
  const [artworks, setArtworks] = useState<any[]>([]);
  const [filteredArtworks, setFilteredArtworks] = useState<any[]>([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [stats, setStats] = useState({ favorites: 0, queue: 0 });

  useEffect(() => {
    fetchProfile();
    fetchArtworks();
    fetchStats();
  }, [activeCategory]);

  useEffect(() => {
    const filtered = artworks.filter(art => 
      art.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      art.artist?.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredArtworks(filtered);
  }, [searchQuery, artworks]);

  async function fetchStats() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const [favs, q] = await Promise.all([
      supabase.from('favorites').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
      supabase.from('queue').select('*', { count: 'exact', head: true }).eq('user_id', user.id).eq('is_viewed', false)
    ]);
    setStats({ favorites: favs.count || 0, queue: q.count || 0 });
  }

  async function fetchProfile() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase.from('profiles').select('nickname, username').eq('id', user.id).single();
        if (data) setNickname(data.nickname || data.username || 'Art Lover');
      }
    } catch (e) { setNickname('Explorer'); }
  }

  async function fetchArtworks() {
    setLoading(true);
    try {
      // Order by created_at DESC to get most recent first for the "Must-See" section
      let query = supabase.from('artworks').select('*').order('created_at', { ascending: false });
      if (activeCategory !== 'All') query = query.eq('category', activeCategory);
      const { data } = await query;
      setArtworks(data || []);
      setFilteredArtworks(data || []);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  }

  return (
    <View style={styles.mainContainer}>
      <StatusBar barStyle="dark-content" />
      
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.topHeader}>
          <View style={styles.brandWrapper}>
            <View style={styles.brandLogoContainer}>
              <Image source={require('@/assets/images/logo.png')} style={styles.headerLogo} resizeMode="contain" />
            </View>
            <View style={styles.clippingFixContainer}>
              <ThemedText style={styles.brandName}>
                Inclu<ThemedText style={{color: '#D2042D'}}>siview</ThemedText>
              </ThemedText>
              <ThemedText style={styles.brandTag}>MUSEUM EXPERIENCE</ThemedText>
            </View>
          </View>
        </View>
      </SafeAreaView>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollPadding}>
        
        {/* --- 1. WELCOME, INTRO & STATS --- */}
        <View style={styles.welcomeBox}>
          <ThemedText style={styles.greetingTitle}>
            {nickname ? `Mabuhay, ${nickname}! 👋` : "Mabuhay!"}
          </ThemedText>
          
          <ThemedText style={styles.welcomeSubtext}>
            Experience art without barriers. Discover the stories, 
            sounds, and heritage of our collection, tailored for you.
          </ThemedText>
          
          <View style={styles.statsRow}>
            <TouchableOpacity style={styles.statItem} onPress={() => router.push('/favorites')}>
              <Heart size={14} color="#D2042D" fill="#D2042D" />
              <ThemedText style={styles.statText}>{stats.favorites} Saved</ThemedText>
            </TouchableOpacity>
            <TouchableOpacity style={styles.statItem} onPress={() => router.push('/queue')}>
              <Clock size={14} color="#D2042D" />
              <ThemedText style={styles.statText}>{stats.queue} in Queue</ThemedText>
            </TouchableOpacity>
          </View>

          <View style={styles.searchBar}>
            <Search color="#A0A0A0" size={18} style={styles.searchIcon} />
            <TextInput 
              placeholder="Search masterpieces..." 
              style={styles.searchInput}
              placeholderTextColor="#A0A0A0"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        {/* --- 2. MUST-SEE (MOST RECENT) --- */}
        {!searchQuery && artworks.length > 0 && (
          <View style={styles.featuredSection}>
            <View style={styles.sectionHeader}>
              <Flame color="#D2042D" size={20} fill="#D2042D" />
              <ThemedText style={styles.sectionTitle}>Must-See Exhibits</ThemedText>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.featuredList}>
              {artworks.slice(0, 3).map((item) => (
                <TouchableOpacity 
                  key={`feat-${item.id}`} 
                  style={styles.featuredCard}
                  onPress={() => router.push(`/artwork/${item.id}`)}
                >
                  <Image source={{ uri: item.image_urls?.[0] || item.image_url }} style={styles.featuredImage} />
                  <LinearGradient colors={['transparent', 'rgba(0,31,63,0.85)']} style={styles.featuredGradient}>
                    <View style={styles.newBadge}><ThemedText style={styles.newBadgeText}>NEW</ThemedText></View>
                    <ThemedText style={styles.featuredText}>{item.title}</ThemedText>
                    <ThemedText style={styles.featuredSubText}>{item.artist}</ThemedText>
                  </LinearGradient>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* --- 3. CATEGORIES --- */}
        <View style={styles.categoryOuter}>
          <View style={styles.categoryHeader}>
            <LayoutGrid color="#001F3F" size={18} />
            <ThemedText style={styles.categoryTitle}>Categories</ThemedText>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryInner}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity 
                key={cat} 
                onPress={() => setActiveCategory(cat)}
                style={[styles.catChip, activeCategory === cat && styles.catChipActive]}
              >
                <ThemedText style={[styles.catChipText, activeCategory === cat && styles.catChipTextActive]}>
                  {cat}
                </ThemedText>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* --- 4. GALLERY FEED --- */}
        <View style={styles.galleryWrapper}>
          <View style={styles.galleryHeader}>
            <Compass color="#001F3F" size={20} />
            <ThemedText style={styles.galleryTitle}>Explore Collection</ThemedText>
          </View>

          {loading ? (
            <ActivityIndicator color="#D2042D" style={{ marginTop: 40 }} />
          ) : filteredArtworks.length > 0 ? (
            <View style={styles.gridContainer}>
              {filteredArtworks.map((item) => (
                <Card
                  key={item.id}
                  title={item.title}
                  artist={item.artist}
                  imageUrl={item.image_urls?.[0] || item.image_url} 
                  category={item.category || 'Exhibit'}
                  onPress={() => router.push(`/artwork/${item.id}`)}
                />
              ))}
            </View>
          ) : (
            <View style={styles.emptyCard}>
              <ThemedText style={styles.emptyText}>No artworks found.</ThemedText>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: '#FAFAFB' },
  safeArea: { backgroundColor: '#FFF' },
  topHeader: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  brandWrapper: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  brandLogoContainer: { 
    width: 46, height: 46, borderRadius: 14, 
    backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', 
    elevation: 3, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4, 
    borderWidth: 1, borderColor: '#F5F5F5' 
  },
  headerLogo: { width: '75%', height: '75%' },
  clippingFixContainer: { paddingTop: 4, overflow: 'visible' },
  brandName: { fontSize: 26, fontWeight: '900', color: '#001F3F', letterSpacing: -1, lineHeight: 32 },
  brandTag: { fontSize: 9, fontWeight: '800', color: '#AAA', letterSpacing: 2, marginTop: -2 },
  
  scrollPadding: { paddingBottom: 100 },
  
  welcomeBox: { paddingHorizontal: 20, paddingTop: 25, paddingBottom: 15 },
  greetingTitle: { fontSize: 32, fontWeight: '900', color: '#001F3F', letterSpacing: -1, lineHeight: 38 },
  welcomeSubtext: {
    fontSize: 15,
    color: '#475569',
    lineHeight: 22,
    marginTop: 8,
    fontWeight: '500',
    maxWidth: '92%',
  },
  
  statsRow: { flexDirection: 'row', gap: 10, marginTop: 18 },
  statItem: { 
    flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#FFF', 
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12,
    borderWidth: 1, borderColor: '#F1F5F9',
    shadowColor: '#000', shadowOpacity: 0.02, shadowRadius: 5,
  },
  statText: { fontSize: 13, fontWeight: '700', color: '#001F3F' },

  searchBar: { 
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', 
    borderRadius: 18, paddingHorizontal: 16, height: 56, marginTop: 20, 
    borderWidth: 1, borderColor: '#F1F5F9',
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 10,
  },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, fontSize: 16, color: '#000', fontWeight: '600' },

  featuredSection: { marginTop: 10, marginBottom: 30 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20, marginBottom: 15 },
  sectionTitle: { fontSize: 20, fontWeight: '900', color: '#1A1A1A' },
  featuredList: { paddingHorizontal: 20, gap: 15 },
  featuredCard: { width: width * 0.82, height: 230, borderRadius: 32, overflow: 'hidden', backgroundColor: '#EEE' },
  featuredImage: { width: '100%', height: '100%' },
  featuredGradient: { position: 'absolute', bottom: 0, left: 0, right: 0, height: '70%', justifyContent: 'flex-end', padding: 20 },
  newBadge: { backgroundColor: '#D2042D', alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, marginBottom: 8 },
  newBadgeText: { color: '#FFF', fontSize: 10, fontWeight: '900' },
  featuredText: { color: '#FFF', fontSize: 20, fontWeight: '900', lineHeight: 24 },
  featuredSubText: { color: 'rgba(255,255,255,0.85)', fontSize: 14, fontWeight: '600', marginTop: 4 },

  categoryOuter: { marginBottom: 30 },
  categoryHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20, marginBottom: 12 },
  categoryTitle: { fontSize: 16, fontWeight: '800', color: '#001F3F' },
  categoryInner: { paddingHorizontal: 20, gap: 10 },
  catChip: { paddingHorizontal: 22, paddingVertical: 12, borderRadius: 25, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#EEE' },
  catChipActive: { backgroundColor: '#D2042D', borderColor: '#D2042D' },
  catChipText: { fontSize: 14, fontWeight: '700', color: '#64748B' },
  catChipTextActive: { color: '#FFF' },

  galleryWrapper: { paddingHorizontal: 20 },
  galleryHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 18 },
  galleryTitle: { fontSize: 22, fontWeight: '900', color: '#001F3F' },
  gridContainer: { gap: 18 },
  emptyCard: { padding: 40, alignItems: 'center', backgroundColor: '#FFF', borderRadius: 20, borderWidth: 1, borderColor: '#F1F5F9' },
  emptyText: { color: '#94A3B8', fontWeight: '600' }
});