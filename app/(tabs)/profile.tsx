import { useRouter } from 'expo-router';
import {
    Accessibility,
    ChevronRight,
    Info,
    LogOut,
    Settings,
    ShieldCheck,
    Sparkles,
    User
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Image,
    Platform,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { COLORS } from '@/constants/Colors';
import { supabase } from '@/lib/supabase';

export default function ProfileScreen() {
  const router = useRouter();
  const [profile, setProfile] = useState<{
    nickname: string;
    username: string;
    avatar_url: string | null;
    role: string;
  } | null>(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  async function fetchProfile() {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();
      setProfile(data);
    }
  }

  const handleLogout = async () => {
    Alert.alert("Sign Out", "Are you sure you want to leave?", [
      { text: "Stay", style: "cancel" },
      { 
        text: "Sign Out", 
        style: "destructive", 
        onPress: async () => {
          await supabase.auth.signOut();
          router.replace('/login');
        } 
      }
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* --- BRANDING & HEADER --- */}
        <View style={styles.topNav}>
          <View style={styles.brandRow}>
            <Sparkles color={COLORS.primary.yellow} size={18} fill={COLORS.primary.yellow} />
            <ThemedText style={styles.brandName}>
              tanaw<ThemedText style={{color: COLORS.primary.yellow}}>. </ThemedText>kaya
            </ThemedText>
          </View>
          <TouchableOpacity style={styles.settingsBtn}>
            <Settings color={COLORS.primary.navy} size={20} />
          </TouchableOpacity>
        </View>

        {/* --- PROFILE INFO --- */}
        <View style={styles.profileHero}>
          <View style={styles.avatarWrapper}>
            {profile?.avatar_url ? (
              <Image source={{ uri: profile.avatar_url }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <User color={COLORS.primary.navy} size={36} />
              </View>
            )}
            <View style={styles.badgeIndicator} />
          </View>
          <Text style={styles.nameText}>{profile?.nickname || 'Guest User'}</Text>
          <Text style={styles.usernameText}>@{profile?.username || 'member'}</Text>
        </View>

        {/* --- MENU SECTION --- */}
        <View style={styles.menuContainer}>
          <Text style={styles.sectionLabel}>Account Management</Text>
          
          <TouchableOpacity style={styles.menuItem}>
            <View style={[styles.iconBox, { backgroundColor: '#F0F9FF' }]}>
              <Accessibility color="#0369A1" size={20} />
            </View>
            <Text style={styles.menuText}>Accessibility Profile</Text>
            <ChevronRight color="#D1D5DB" size={20} />
          </TouchableOpacity>

          {/* FIX: Changed path from '/admin' to '/admin/dashboard' */}
          {profile?.role === 'admin' && (
            <TouchableOpacity 
              style={styles.menuItem}
              onPress={() => router.push('/admin/dashboard')}
            >
              <View style={[styles.iconBox, { backgroundColor: '#FFF7ED' }]}>
                <ShieldCheck color="#C2410C" size={20} />
              </View>
              <Text style={styles.menuText}>Admin Dashboard</Text>
              <ChevronRight color="#D1D5DB" size={20} />
            </TouchableOpacity>
          )}

          <TouchableOpacity style={styles.menuItem}>
            <View style={[styles.iconBox, { backgroundColor: '#F5F3FF' }]}>
              <Info color="#6D28D9" size={20} />
            </View>
            <Text style={styles.menuText}>About Tanaw Kaya</Text>
            <ChevronRight color="#D1D5DB" size={20} />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity style={styles.logoutItem} onPress={handleLogout}>
            <View style={[styles.iconBox, { backgroundColor: '#FEF2F2' }]}>
              <LogOut color="#DC2626" size={20} />
            </View>
            <Text style={styles.logoutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.versionText}>Version 1.0.0 (Beta)</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { 
    flex: 1, 
    backgroundColor: '#FFFFFF' 
  },
  scrollContent: {
    paddingBottom: 40,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  topNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandName: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.primary.navy,
  },
  settingsBtn: {
    padding: 8,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
  },
  profileHero: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 30,
  },
  avatarWrapper: {
    width: 110,
    height: 110,
    borderRadius: 35, 
    backgroundColor: '#F1F5F9',
    padding: 4,
    marginBottom: 16,
    position: 'relative',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  avatar: { 
    width: '100%', 
    height: '100%', 
    borderRadius: 32 
  },
  avatarPlaceholder: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  badgeIndicator: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#22C55E', 
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  nameText: { 
    fontSize: 24, 
    fontWeight: '800', 
    color: COLORS.primary.navy 
  },
  usernameText: { 
    fontSize: 15, 
    color: '#64748B', 
    marginTop: 4,
    fontWeight: '500' 
  },
  menuContainer: { 
    paddingHorizontal: 20, 
    marginTop: 10 
  },
  sectionLabel: { 
    fontSize: 11, 
    fontWeight: '900', 
    color: '#94A3B8', 
    textTransform: 'uppercase', 
    letterSpacing: 1.2,
    marginBottom: 16,
    marginLeft: 4 
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  iconBox: { 
    width: 42, 
    height: 42, 
    borderRadius: 12, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginRight: 15 
  },
  menuText: { 
    flex: 1, 
    fontSize: 16, 
    fontWeight: '700', 
    color: '#334155' 
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 15,
  },
  logoutItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#FEF2F2', 
  },
  logoutText: { 
    flex: 1, 
    fontSize: 16, 
    fontWeight: '700', 
    color: '#DC2626' 
  },
  versionText: { 
    textAlign: 'center', 
    color: '#CBD5E1', 
    fontSize: 12, 
    marginTop: 40 
  },
});