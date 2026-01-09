import { COLORS } from '@/constants/Colors';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'expo-router';
import {
  Activity,
  ChevronRight,
  Database,
  Image as ImageIcon,
  Plus,
  QrCode,
  Users
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState({ artworks: 0, users: 0 });

  useEffect(() => {
    fetchStats();
  }, []);

  async function fetchStats() {
    const { count: artCount } = await supabase.from('artworks').select('*', { count: 'exact', head: true });
    const { count: userCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
    setStats({ artworks: artCount || 0, users: userCount || 0 });
  }

  const AdminCard = ({ title, value, icon: Icon, onPress, color }: any) => (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={[styles.iconContainer, { backgroundColor: color + '15' }]}>
        <Icon color={color} size={24} />
      </View>
      <View style={styles.cardText}>
        <Text style={styles.cardValue}>{value}</Text>
        <Text style={styles.cardTitle}>{title}</Text>
      </View>
      <ChevronRight color="#CBD5E1" size={18} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#FFF' }}>
      <ScrollView contentContainerStyle={styles.container}>
        
        {/* --- STATS SECTION --- */}
        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{stats.artworks}</Text>
            <Text style={styles.statLabel}>Total Artworks</Text>
          </View>
          <View style={[styles.statBox, { borderLeftWidth: 1, borderColor: '#F1F5F9' }]}>
            <Text style={styles.statNumber}>{stats.users}</Text>
            <Text style={styles.statLabel}>Visitors</Text>
          </View>
        </View>

        {/* --- QUICK ACTIONS --- */}
        <Text style={styles.sectionTitle}>Management</Text>
        
        <TouchableOpacity 
          style={styles.mainAction} 
          onPress={() => router.push('/admin/create-art')}
        >
          <View style={styles.plusCircle}>
            <Plus color={COLORS.primary.navy} size={28} strokeWidth={3} />
          </View>
          <View>
            <Text style={styles.mainActionTitle}>Add New Artwork</Text>
            <Text style={styles.mainActionSub}>Upload photos & curatorial notes</Text>
          </View>
        </TouchableOpacity>

        <View style={styles.menuGrid}>
          <AdminCard 
            title="Edit Gallery" 
            value="Collection" 
            icon={ImageIcon} 
            color="#6366F1"
            onPress={() => {}} 
          />
          <AdminCard 
            title="User Roles" 
            value="Access" 
            icon={Users} 
            color="#F59E0B"
            onPress={() => {}} 
          />
          <AdminCard 
            title="Analytics" 
            value="Insights" 
            icon={Activity} 
            color="#10B981"
            onPress={() => {}} 
          />
          <AdminCard 
            title="Generate QR" 
            value="Codes" 
            icon={QrCode} 
            color={COLORS.primary.navy}
            onPress={() => {}} 
          />
        </View>

        <View style={styles.footerInfo}>
          <Database size={16} color="#94A3B8" />
          <Text style={styles.footerText}>Connected to Tanaw.Kaya Production Database</Text>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  statsGrid: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary.navy,
    borderRadius: 24,
    paddingVertical: 25,
    marginBottom: 30,
  },
  statBox: { flex: 1, alignItems: 'center' },
  statNumber: { fontSize: 24, fontWeight: '900', color: COLORS.primary.yellow },
  statLabel: { fontSize: 12, color: 'rgba(255,255,255,0.6)', fontWeight: '700', textTransform: 'uppercase', marginTop: 4 },
  
  sectionTitle: { 
    fontSize: 14, 
    fontWeight: '900', 
    color: '#94A3B8', 
    textTransform: 'uppercase', 
    letterSpacing: 1.5,
    marginBottom: 15,
    marginLeft: 5
  },
  mainAction: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary.yellow + '15',
    padding: 20,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: COLORS.primary.yellow,
    marginBottom: 20,
    gap: 15
  },
  plusCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.primary.yellow,
    justifyContent: 'center',
    alignItems: 'center'
  },
  mainActionTitle: { fontSize: 18, fontWeight: '800', color: COLORS.primary.navy },
  mainActionSub: { fontSize: 13, color: COLORS.primary.navy, opacity: 0.7 },

  menuGrid: { gap: 12 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15
  },
  cardText: { flex: 1 },
  cardValue: { fontSize: 13, fontWeight: '800', color: '#94A3B8', textTransform: 'uppercase' },
  cardTitle: { fontSize: 16, fontWeight: '700', color: COLORS.primary.navy },
  
  footerInfo: { 
    flexDirection: 'row', 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginTop: 40, 
    gap: 8 
  },
  footerText: { fontSize: 12, color: '#94A3B8', fontWeight: '600' }
});