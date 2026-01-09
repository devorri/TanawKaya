import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'expo-router';
import {
    Accessibility,
    ChevronRight,
    Info,
    LogOut,
    ShieldCheck,
    User
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function ProfileScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];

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
    Alert.alert("Logout", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      { 
        text: "Logout", 
        style: "destructive", 
        onPress: async () => {
          await supabase.auth.signOut();
          router.replace('/login');
        } 
      }
    ]);
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header Profile Section */}
      <View style={[styles.header, { backgroundColor: theme.tint }]}>
        <View style={styles.profileInfo}>
          <View style={styles.avatarContainer}>
            {profile?.avatar_url ? (
              <Image source={{ uri: profile.avatar_url }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <User color="white" size={40} />
              </View>
            )}
          </View>
          <Text style={styles.nameText}>{profile?.nickname || 'User'}</Text>
          <Text style={styles.usernameText}>@{profile?.username || 'username'}</Text>
        </View>
      </View>

      {/* Profile Menu */}
      <View style={styles.menuSection}>
        <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>Account Settings</Text>
        
        <TouchableOpacity style={[styles.menuItem, { backgroundColor: theme.card }]}>
          <View style={[styles.iconBox, { backgroundColor: '#E8F5E9' }]}>
            <Accessibility color="#2E7D32" size={20} />
          </View>
          <Text style={[styles.menuText, { color: theme.text }]}>Accessibility Profile</Text>
          <ChevronRight color="#CCC" size={20} />
        </TouchableOpacity>

        {/* Admin Dashboard Access (Conditional) */}
        {profile?.role === 'admin' && (
          <TouchableOpacity 
            style={[styles.menuItem, { backgroundColor: theme.card }]}
            onPress={() => router.push('/admin/dashboard')}
          >
            <View style={[styles.iconBox, { backgroundColor: '#FFF3E0' }]}>
              <ShieldCheck color="#EF6C00" size={20} />
            </View>
            <Text style={[styles.menuText, { color: theme.text }]}>Admin Dashboard</Text>
            <ChevronRight color="#CCC" size={20} />
          </TouchableOpacity>
        )}

        <TouchableOpacity style={[styles.menuItem, { backgroundColor: theme.card }]}>
          <View style={[styles.iconBox, { backgroundColor: '#E3F2FD' }]}>
            <Info color="#1565C0" size={20} />
          </View>
          <Text style={[styles.menuText, { color: theme.text }]}>About TanawKaya</Text>
          <ChevronRight color="#CCC" size={20} />
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.menuItem, { backgroundColor: theme.card, marginTop: 20 }]}
          onPress={handleLogout}
        >
          <View style={[styles.iconBox, { backgroundColor: '#FFEBEE' }]}>
            <LogOut color="#C62828" size={20} />
          </View>
          <Text style={[styles.menuText, { color: '#C62828' }]}>Sign Out</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.versionText}>Version 1.0.0 (Beta)</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingTop: 80,
    paddingBottom: 40,
    alignItems: 'center',
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  profileInfo: { alignItems: 'center' },
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 5,
    marginBottom: 15,
  },
  avatar: { width: '100%', height: '100%', borderRadius: 45 },
  avatarPlaceholder: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  nameText: { fontSize: 24, fontWeight: '800', color: 'white' },
  usernameText: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  menuSection: { padding: 25, marginTop: 10 },
  sectionTitle: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase', marginBottom: 15, marginLeft: 10 },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 20,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  iconBox: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  menuText: { flex: 1, fontSize: 16, fontWeight: '600' },
  versionText: { textAlign: 'center', color: '#AAA', fontSize: 12, marginBottom: 30 },
});