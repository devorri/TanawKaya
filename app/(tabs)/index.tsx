import { useRouter } from 'expo-router';
import { Bell, LayoutGrid, Search, Sparkles } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import Card from '@/components/ui/Card';
import { COLORS } from '@/constants/Colors';
import { supabase } from '@/lib/supabase';

const CATEGORIES = ['All', 'Paintings', 'Sculptures', 'Historical', 'Digital'];

export default function HomeScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [nickname, setNickname] = useState('');
  const [artworks, setArtworks] = useState<any[]>([]);
  const [filteredArtworks, setFilteredArtworks] = useState<any[]>([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchProfile();
    fetchArtworks();
  }, [activeCategory]);

  // Handle local searching
  useEffect(() => {
    const filtered = artworks.filter(art => 
      art.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      art.artist.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredArtworks(filtered);
  }, [searchQuery, artworks]);

  async function fetchProfile() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data, error } = await supabase
          .from('profiles')
          .select('nickname, username')
          .eq('id', user.id)
          .single();

        if (error) throw error;

        if (data) {
          // Priority: Nickname > Username > Fallback
          const displayName = data.nickname || data.username || 'Art Lover';
          setNickname(displayName);
        }
      }
    } catch (error) {
      console.error("Profile Fetch Error:", error);
      setNickname('Explorer');
    }
  }

  async function fetchArtworks() {
    setLoading(true);
    try {
      let query = supabase.from('artworks').select('*').order('created_at', { ascending: false });
      
      if (activeCategory !== 'All') {
        query = query.eq('category', activeCategory);
      }
      
      const { data, error } = await query;
      if (error) throw error;

      setArtworks(data || []);
      setFilteredArtworks(data || []);
    } catch (error: any) {
      console.log("Fetch Error:", error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.mainContainer}>
      <StatusBar barStyle="dark-content" />
      
      {/* --- 1. HEADER --- */}
      <View style={styles.topHeader}>
        <View style={styles.brandWrapper}>
          <View style={styles.brandIconBg}>
            <Sparkles color={COLORS.primary.yellow} size={18} fill={COLORS.primary.yellow} />
          </View>
          <ThemedText style={styles.brandName}>
            tanaw<ThemedText style={{color: COLORS.primary.yellow}}>. </ThemedText>
            <ThemedText style={{color: COLORS.primary.navy}}>kaya</ThemedText>
          </ThemedText>
        </View>
        <TouchableOpacity style={styles.notifCircle}>
          <Bell color={COLORS.primary.navy} size={20} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollPadding}>
        
        {/* --- 2. GREETING & SEARCH --- */}
        <View style={styles.welcomeBox}>
          <ThemedText style={styles.greetingTitle}>
            {nickname ? `Mabuhay, ${nickname}!` : "Mabuhay!"}
          </ThemedText>
          <ThemedText style={styles.greetingSub}>Discover the soul of Philippine art.</ThemedText>
          
          <View style={styles.searchBar}>
            <Search color={COLORS.primary.navy} size={18} style={styles.searchIcon} />
            <TextInput 
              placeholder="Search for art or artists..." 
              style={styles.searchInput}
              placeholderTextColor="#A0A0A0"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        {/* --- 3. CATEGORIES --- */}
        <View style={styles.categoryOuter}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryInner}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity 
                key={cat} 
                onPress={() => setActiveCategory(cat)}
                style={[styles.catTab, activeCategory === cat && styles.catTabActive]}
              >
                <ThemedText style={[styles.catTabText, activeCategory === cat && styles.catTabTextActive]}>
                  {cat}
                </ThemedText>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* --- 4. GALLERY FEED --- */}
        <View style={styles.galleryWrapper}>
          <View style={styles.galleryHeader}>
            <LayoutGrid color={COLORS.primary.navy} size={18} />
            <ThemedText style={styles.galleryTitle}>Recent Artworks</ThemedText>
          </View>

          {loading ? (
            <ActivityIndicator color={COLORS.primary.navy} style={{ marginTop: 40 }} />
          ) : filteredArtworks.length > 0 ? (
            filteredArtworks.map((item) => (
              <Card
                key={item.id}
                title={item.title}
                artist={item.artist}
                // Using image_urls array from your schema
                imageUrl={item.image_urls?.[0] || item.image_url} 
                category={item.category || 'Exhibit'}
                onPress={() => router.push(`/artwork/${item.id}`)}
              />
            ))
          ) : (
            <View style={styles.emptyCard}>
              <ThemedText style={styles.emptyText}>
                {searchQuery ? `No results for "${searchQuery}"` : `No artworks found in ${activeCategory}.`}
              </ThemedText>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  brandWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandIconBg: {
    backgroundColor: COLORS.primary.navy,
    padding: 6,
    borderRadius: 10,
  },
  brandName: {
    fontSize: 22,
    fontWeight: '900',
    color: '#000',
    letterSpacing: -0.5,
  },
  notifCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0F0F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollPadding: {
    paddingBottom: 40,
  },
  welcomeBox: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 25,
  },
  greetingTitle: {
   
    paddingTop: 24,
    paddingBottom: 25,
    fontSize: 26,
    fontWeight: '800',
    color: '#1A1A1A',
  },
  greetingSub: {
    fontSize: 15,
    color: '#707070',
    marginTop: 4,
    marginBottom: 20,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F6FA',
    borderRadius: 15,
    paddingHorizontal: 16,
    height: 52,
    borderWidth: 1,
    borderColor: '#EFEFEF',
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#000',
    fontWeight: '500',
  },
  categoryOuter: {
    marginBottom: 25,
  },
  categoryInner: {
    paddingHorizontal: 20,
    gap: 28,
  },
  catTab: {
    paddingVertical: 6,
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  catTabActive: {
    borderBottomColor: COLORS.primary.navy,
  },
  catTabText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#AAAAAA',
  },
  catTabTextActive: {
    color: COLORS.primary.navy,
    fontWeight: '800',
  },
  galleryWrapper: {
    paddingHorizontal: 20,
  },
  galleryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 18,
  },
  galleryTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1A1A1A',
  },
  emptyCard: {
    padding: 40,
    alignItems: 'center',
    backgroundColor: '#F9F9FB',
    borderRadius: 20,
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: '#DDD',
  },
  emptyText: {
    color: '#999',
    fontWeight: '600',
    textAlign: 'center'
  }
});