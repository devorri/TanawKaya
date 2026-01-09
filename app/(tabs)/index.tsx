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
  const [nickname, setNickname] = useState('Guest');
  const [artworks, setArtworks] = useState<any[]>([]);
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    fetchProfile();
    fetchArtworks();
  }, [activeCategory]);

  async function fetchProfile() {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data } = await supabase.from('profiles').select('nickname').eq('id', user.id).single();
      if (data) setNickname(data.nickname);
    }
  }

  async function fetchArtworks() {
    setLoading(true);
    let query = supabase.from('artworks').select('*').order('created_at', { ascending: false });
    if (activeCategory !== 'All') {
      query = query.eq('category', activeCategory);
    }
    const { data, error } = await query;
    if (error) console.log("Fetch Error:", error.message);
    else setArtworks(data || []);
    setLoading(false);
  }

  return (
    <SafeAreaView style={styles.mainContainer}>
      <StatusBar barStyle="dark-content" />
      
      {/* --- 1. HEADER (Branding & Notification) --- */}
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
        
        {/* --- 2. GREETING (Fixed Spacing) --- */}
        <View style={styles.welcomeBox}>
          <ThemedText style={styles.greetingTitle}>Mabuhay, {nickname}!</ThemedText>
          <ThemedText style={styles.greetingSub}>Discover the soul of Philippine art.</ThemedText>
          
          {/* Modern Search Bar */}
          <View style={styles.searchBar}>
            <Search color={COLORS.primary.navy} size={18} style={styles.searchIcon} />
            <TextInput 
              placeholder="Search for art or artists..." 
              style={styles.searchInput}
              placeholderTextColor="#A0A0A0"
            />
          </View>
        </View>

        {/* --- 3. CATEGORIES (Underlined Style) --- */}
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
          ) : artworks.length > 0 ? (
            artworks.map((item) => (
              <Card
                key={item.id}
                title={item.title}
                artist={item.artist}
                imageUrl={item.image_url}
                category={item.category}
                onPress={() => router.push(`/artwork/${item.id}`)}
              />
            ))
          ) : (
            <View style={styles.emptyCard}>
              <ThemedText style={styles.emptyText}>No artworks found in {activeCategory}.</ThemedText>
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
    // Ensures padding for notches on iOS and Android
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
    paddingTop: 24, // Increased spacing to prevent text cutoff
    paddingBottom: 25,
  },
  greetingTitle: {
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
  }
});