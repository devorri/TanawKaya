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
  Search
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');
const CATEGORIES = ['All', 'Paintings', 'Sculptures', 'Historical', 'Digital'];

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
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
      supabase.from('queue').select('*', { count: 'exact', head: true }).eq('user_id', user.id)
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
      let query = supabase.from('artworks').select('*').order('created_at', { ascending: false });
      if (activeCategory !== 'All') query = query.eq('category', activeCategory);
      const { data } = await query;
      setArtworks(data || []);
      setFilteredArtworks(data || []);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  }

  // Get the most recent artwork image for the top background
  const heroImage = artworks.length > 0 ? artworks[0].image_urls?.[0] : null;

  return (
    <View style={styles.mainContainer}>
      <StatusBar barStyle="light-content" />
      
      {/* --- DYNAMIC HERO HEADER --- */}
      <View style={styles.heroHeader}>
        <Image 
          source={{ uri: heroImage || 'https://images.unsplash.com/photo-1518998053901-5348d3961a04' }} 
          style={styles.heroImage} 
        />
        <LinearGradient 
          colors={['rgba(0,0,0,0.6)', 'rgba(250,250,251,1)']} 
          style={styles.heroOverlay}
        />
        
        <View style={[styles.headerSafe, { paddingTop: insets.top }]}>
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

          <View style={styles.welcomeBox}>
            <ThemedText style={styles.greetingTitle} numberOfLines={2}>
              {nickname ? `Mabuhay, ${nickname}! 👋` : "Mabuhay!"}
            </ThemedText>
            <View style={styles.statsRow}>
              <TouchableOpacity style={styles.statItem} onPress={() => router.push('/favorites')}>
                <Heart size={12} color="#D2042D" fill="#D2042D" />
                <ThemedText style={styles.statText}>{stats.favorites} Saved</ThemedText>
              </TouchableOpacity>
              <TouchableOpacity style={styles.statItem} onPress={() => router.push('/queue')}>
                <Clock size={12} color="#001F3F" />
                <ThemedText style={styles.statText}>{stats.queue} in Queue</ThemedText>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={[styles.scrollPadding, { paddingBottom: insets.bottom + 100 }]}
        stickyHeaderIndices={[1]} // Makes category bar sticky
      >

        {/* --- SEARCH BAR --- */}
        <View style={styles.searchContainer}>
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

        {/* --- CATEGORIES (Sticky) --- */}
        <View style={styles.categoryStickyContainer}>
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

        {/* --- MUST-SEE SECTION --- */}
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
                  <LinearGradient colors={['transparent', 'rgba(0,31,63,0.9)']} style={styles.featuredGradient}>
                    <View style={styles.newBadge}><ThemedText style={styles.newBadgeText}>NEW</ThemedText></View>
                    <ThemedText style={styles.featuredText}>{item.title}</ThemedText>
                    <ThemedText style={styles.featuredSubText}>{item.artist}</ThemedText>
                  </LinearGradient>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* --- GALLERY FEED --- */}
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
  mainContainer: { 
    flex: 1, 
    backgroundColor: '#FAFAFB' 
  },
  heroHeader: { 
    height: 320, 
    width: '100%' 
  },
  heroImage: { 
    ...StyleSheet.absoluteFillObject, 
    width: '100%', 
    height: '100%' 
  },
  heroOverlay: { 
    ...StyleSheet.absoluteFillObject 
  },
  headerSafe: { 
    flex: 1 
  },
  topHeader: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandWrapper: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 12 
  },
  brandLogoContainer: { 
    width: 40, 
    height: 40, 
    borderRadius: 12, 
    backgroundColor: '#FFF', 
    justifyContent: 'center', 
    alignItems: 'center', 
  },
  headerLogo: { 
    width: '70%', 
    height: '70%' 
  },
  clippingFixContainer: { 
    overflow: 'visible' 
  },
  brandName: { 
    fontSize: 22, 
    fontWeight: '900', 
    color: '#FFF', 
    letterSpacing: -1 
  },
  brandTag: { 
    fontSize: 8, 
    fontWeight: '800', 
    color: 'rgba(255,255,255,0.6)', 
    letterSpacing: 2 
  },
  
  welcomeBox: { 
    paddingHorizontal: 20, 
    marginTop: 20 
  },
  greetingTitle: { 
    fontSize: 30, 
    fontWeight: '900', 
    color: '#FFF', 
    letterSpacing: -0.5,
    lineHeight: 36
  },
  statsRow: { 
    flexDirection: 'row', 
    gap: 8, 
    marginTop: 12 
  },
  statItem: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 5, 
    backgroundColor: 'rgba(255,255,255,0.95)', 
    paddingHorizontal: 10, 
    paddingVertical: 6, 
    borderRadius: 10,
  },
  statText: { 
    fontSize: 11, 
    fontWeight: '800', 
    color: '#001F3F' 
  },

  scrollPadding: { 
    paddingBottom: 100 
  },
  searchContainer: { 
    paddingHorizontal: 20, 
    marginTop: -25, // Reduced from -30 to show more
    marginBottom: 20 
  },
  searchBar: { 
    marginTop:70,
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#FFF', 
    borderRadius: 20, 
    paddingHorizontal: 16, 
    height: 60,
    elevation: 10, 
    shadowColor: '#000', 
    shadowOpacity: 0.1, 
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    borderWidth: 1, 
    borderColor: '#F1F5F9',
  },
  searchIcon: { 
    marginRight: 10 
  },
  searchInput: { 
    flex: 1, 
    fontSize: 16, 
    color: '#000', 
    fontWeight: '600' 
  },

  categoryStickyContainer: { 
    backgroundColor: '#FAFAFB', 
    paddingVertical: 10 
  },
  categoryInner: { 
    paddingHorizontal: 20, 
    gap: 8 
  },
  catChip: { 
    paddingHorizontal: 20, 
    paddingVertical: 10, 
    borderRadius: 15, 
    backgroundColor: '#FFF', 
    borderWidth: 1, 
    borderColor: '#EEE' 
  },
  catChipActive: { 
    backgroundColor: '#001F3F', 
    borderColor: '#001F3F' 
  },
  catChipText: { 
    fontSize: 13, 
    fontWeight: '700', 
    color: '#64748B' 
  },
  catChipTextActive: { 
    color: '#FFF' 
  },

  featuredSection: { 
    marginTop: 10, 
    marginBottom: 30 
  },
  sectionHeader: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 8, 
    paddingHorizontal: 20, 
    marginBottom: 15 
  },
  sectionTitle: { 
    fontSize: 20, 
    fontWeight: '900', 
    color: '#1A1A1A' 
  },
  featuredList: { 
    paddingHorizontal: 20, 
    gap: 15 
  },
  featuredCard: { 
    width: width * 0.75, 
    height: 200, 
    borderRadius: 28, 
    overflow: 'hidden' 
  },
  featuredImage: { 
    width: '100%', 
    height: '100%' 
  },
  featuredGradient: { 
    position: 'absolute', 
    bottom: 0, 
    left: 0, 
    right: 0, 
    height: '80%', 
    justifyContent: 'flex-end', 
    padding: 20 
  },
  newBadge: { 
    backgroundColor: '#D2042D', 
    alignSelf: 'flex-start', 
    paddingHorizontal: 6, 
    paddingVertical: 2, 
    borderRadius: 4, 
    marginBottom: 6 
  },
  newBadgeText: { 
    color: '#FFF', 
    fontSize: 9, 
    fontWeight: '900' 
  },
  featuredText: { 
    color: '#FFF', 
    fontSize: 18, 
    fontWeight: '900' 
  },
  featuredSubText: { 
    color: 'rgba(255,255,255,0.8)', 
    fontSize: 13 
  },

  galleryWrapper: { 
    paddingHorizontal: 20 
  },
  galleryHeader: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 8, 
    marginBottom: 18 
  },
  galleryTitle: { 
    fontSize: 22, 
    fontWeight: '900', 
    color: '#001F3F' 
  },
  gridContainer: { 
    gap: 15 
  },
  emptyCard: { 
    padding: 40, 
    alignItems: 'center' 
  },
  emptyText: { 
    color: '#94A3B8', 
    fontWeight: '600' 
  }
});