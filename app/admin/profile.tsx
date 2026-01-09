import { COLORS } from '@/constants/Colors';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'expo-router';
import {
    Bell,
    ChevronRight,
    Eye,
    LogOut,
    Settings,
    ShieldCheck,
    User
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

export default function AdminProfile() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  async function fetchProfile() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error) throw error;
      setProfile(data);
    } catch (error: any) {
      console.error('Error fetching profile:', error.message);
    } finally {
      setLoading(false);
    }
  }

  const handleSignOut = async () => {
    Alert.alert("Sign Out", "Are you sure you want to log out?", [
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

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary.navy} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* --- HEADER / AVATAR --- */}
        <View style={styles.headerCard}>
          <View style={styles.avatarContainer}>
            {profile?.avatar_url ? (
              <Image source={{ uri: profile.avatar_url }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <User size={40} color={COLORS.primary.navy} />
              </View>
            )}
            <View style={styles.badge}>
              <ShieldCheck size={14} color="white" />
            </View>
          </View>
          
          <Text style={styles.name}>{profile?.nickname || profile?.username}</Text>
          <View style={styles.roleTag}>
            <Text style={styles.roleText}>SYSTEM ADMINISTRATOR</Text>
          </View>
        </View>

        {/* --- MENU SECTION --- */}
        <View style={styles.menuContainer}>
          <Text style={styles.sectionTitle}>System Controls</Text>

          {/* Switch to Visitor View */}
          <TouchableOpacity 
            style={[styles.menuItem, styles.highlightItem]} 
            onPress={() => router.replace('/(tabs)')}
          >
            <View style={[styles.iconBox, { backgroundColor: COLORS.primary.yellow }]}>
              <Eye color={COLORS.primary.navy} size={20} />
            </View>
            <View style={styles.menuTextContainer}>
              <Text style={styles.menuText}>Visitor View</Text>
              <Text style={styles.menuSubtext}>See the gallery as a guest</Text>
            </View>
            <ChevronRight color="#CBD5E1" size={20} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <View style={styles.iconBox}>
              <Settings color={COLORS.primary.navy} size={20} />
            </View>
            <Text style={styles.menuText}>System Settings</Text>
            <ChevronRight color="#CBD5E1" size={20} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <View style={styles.iconBox}>
              <Bell color={COLORS.primary.navy} size={20} />
            </View>
            <Text style={styles.menuText}>Push Notifications</Text>
            <ChevronRight color="#CBD5E1" size={20} />
          </TouchableOpacity>

          <View style={styles.divider} />

          {/* Sign Out */}
          <TouchableOpacity style={styles.signOutBtn} onPress={handleSignOut}>
            <LogOut color="#EF4444" size={20} />
            <Text style={styles.signOutText}>Log Out Account</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.versionText}>tanaw.kaya admin v1.0.4</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { paddingBottom: 40 },
  headerCard: {
    alignItems: 'center',
    paddingVertical: 30,
    backgroundColor: '#F8FAFC',
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 15,
  },
  avatar: { width: 100, height: 100, borderRadius: 35 },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 35,
    backgroundColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  badge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: '#10B981', // Admin Green
    padding: 6,
    borderRadius: 12,
    borderWidth: 3,
    borderColor: '#F8FAFC',
  },
  name: { fontSize: 22, fontWeight: '900', color: COLORS.primary.navy },
  roleTag: {
    marginTop: 8,
    backgroundColor: COLORS.primary.navy,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
  },
  roleText: { color: COLORS.primary.yellow, fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  
  menuContainer: { padding: 25 },
  sectionTitle: { 
    fontSize: 12, 
    fontWeight: '800', 
    color: '#94A3B8', 
    textTransform: 'uppercase', 
    letterSpacing: 1, 
    marginBottom: 15 
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  highlightItem: {
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 12,
    borderRadius: 16,
    marginHorizontal: -12,
    borderBottomWidth: 0,
    marginBottom: 10
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  menuTextContainer: { flex: 1 },
  menuText: { fontSize: 16, fontWeight: '700', color: COLORS.primary.navy },
  menuSubtext: { fontSize: 12, color: '#64748B', fontWeight: '500' },
  
  divider: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 20 },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 15,
    backgroundColor: '#FEF2F2',
    borderRadius: 16,
  },
  signOutText: { color: '#EF4444', fontSize: 16, fontWeight: '800' },
  versionText: { textAlign: 'center', color: '#CBD5E1', fontSize: 12, marginTop: 20, fontWeight: '600' }
});