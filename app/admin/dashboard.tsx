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
  TrendingUp,
  Users
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  Platform,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

export default function AdminDashboard() {
    const router = useRouter();
    const [stats, setStats] = useState({ artworks: 0, users: 0 });
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        setRefreshing(true);
        try {
            // Fetch total count of artworks
            const { count: artCount } = await supabase
                .from('artworks')
                .select('*', { count: 'exact', head: true });
            
            // Fetch total count of registered profiles
            const { count: userCount } = await supabase
                .from('profiles')
                .select('*', { count: 'exact', head: true });

            setStats({ 
                artworks: artCount || 0, 
                users: userCount || 0 
            });
        } catch (error) {
            console.error("Error fetching dashboard stats:", error);
        } finally {
            setRefreshing(false);
        }
    };

    const AdminCard = ({ title, value, icon: Icon, onPress, color, subtitle }: any) => (
        <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
            <View style={[styles.iconContainer, { backgroundColor: color + '15' }]}>
                <Icon color={color} size={22} />
            </View>
            <View style={styles.cardText}>
                <Text style={styles.cardTitle}>{title}</Text>
                <Text style={styles.cardSubtitle}>{subtitle}</Text>
            </View>
            <View style={styles.cardRight}>
                <Text style={[styles.cardValue, { color: color }]}>{value}</Text>
                <ChevronRight color="#CBD5E1" size={18} />
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.safeArea}>
            <StatusBar barStyle="dark-content" />
            <ScrollView 
                contentContainerStyle={styles.container}
                refreshControl={
                    <RefreshControl 
                        refreshing={refreshing} 
                        onRefresh={fetchStats} 
                        tintColor={COLORS.primary.navy} 
                    />
                }
            >
                
                {/* --- WELCOME HEADER --- */}
                <View style={styles.header}>
                    <Text style={styles.dateText}>
                        {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                    </Text>
                    <Text style={styles.welcomeText}>
                        System <Text style={{color: COLORS.primary.yellow}}>Overview</Text>
                    </Text>
                </View>

                {/* --- LIVE PULSE SECTION --- */}
                <View style={styles.pulseCard}>
                    <View style={styles.pulseHeader}>
                        <Activity size={16} color={COLORS.primary.yellow} />
                        <Text style={styles.pulseTitle}>MUSEUM PULSE</Text>
                    </View>
                    <View style={styles.statsRow}>
                        <View style={styles.statItem}>
                            <Text style={styles.statNumber}>{stats.artworks}</Text>
                            <Text style={styles.statLabel}>Collection</Text>
                        </View>
                        <div style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <Text style={styles.statNumber}>{stats.users}</Text>
                            <Text style={styles.statLabel}>Active Users</Text>
                        </View>
                        <div style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <TrendingUp size={24} color={COLORS.primary.yellow} />
                            <Text style={styles.statLabel}>Growth</Text>
                        </View>
                    </View>
                </View>

                {/* --- MAIN ACTION: CREATE ART --- */}
                <TouchableOpacity 
                    style={styles.mainAction} 
                    onPress={() => router.push('/admin/create-art')}
                >
                    <View style={styles.plusCircle}>
                        <Plus color={COLORS.primary.navy} size={28} strokeWidth={3} />
                    </View>
                    <View>
                        <Text style={styles.mainActionTitle}>Curate New Piece</Text>
                        <Text style={styles.mainActionSub}>Upload art & accessibility media</Text>
                    </View>
                </TouchableOpacity>

                {/* --- MANAGEMENT LIST --- */}
                <Text style={styles.sectionTitle}>Registry Operations</Text>
                
                <View style={styles.menuGrid}>
                    <AdminCard 
                        title="Gallery Manager" 
                        subtitle="Edit existing pieces"
                        value="View" 
                        icon={ImageIcon} 
                        color="#6366F1"
                        onPress={() => router.push('/admin/gallery-manager')} 
                    />
                    <AdminCard 
                        title="QR Code Center" 
                        subtitle="Print exhibit labels"
                        value="Manage" 
                        icon={QrCode} 
                        color="#EC4899"
                        onPress={() => router.push('/admin/qr-manager')} 
                    />
                    <AdminCard 
                        title="Visitor Insights" 
                        subtitle="Scan traffic & data"
                        value="Stats" 
                        icon={Activity} 
                        color="#10B981"
                        onPress={() => { /* Potential future route: /admin/analytics */ }} 
                    />
                    <AdminCard 
                        title="Access Control" 
                        subtitle="Admin & staff roles"
                        value="Config" 
                        icon={Users} 
                        color="#F59E0B"
                        onPress={() => { /* Potential future route: /admin/users */ }} 
                    />
                </View>

                {/* --- FOOTER INFO --- */}
                <View style={styles.footerInfo}>
                    <Database size={14} color="#94A3B8" />
                    <Text style={styles.footerText}>Cloud Sync Active • Production v1.0</Text>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: { 
        flex: 1, 
        backgroundColor: '#FFF',
        paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 
    },
    container: { 
        padding: 20, 
        paddingBottom: 40 
    },
    header: { 
        marginBottom: 25 
    },
    dateText: { 
        fontSize: 13, 
        fontWeight: '700', 
        color: '#94A3B8', 
        textTransform: 'uppercase', 
        letterSpacing: 1 
    },
    welcomeText: { 
        fontSize: 32, 
        fontWeight: '900', 
        color: COLORS.primary.navy, 
        marginTop: 4 
    },
    pulseCard: {
        backgroundColor: COLORS.primary.navy,
        borderRadius: 28,
        padding: 24,
        marginBottom: 25,
        shadowColor: COLORS.primary.navy,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.2,
        shadowRadius: 20,
        elevation: 8,
    },
    pulseHeader: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        gap: 8, 
        marginBottom: 20 
    },
    pulseTitle: { 
        color: 'rgba(255,255,255,0.6)', 
        fontSize: 11, 
        fontWeight: '900', 
        letterSpacing: 2 
    },
    statsRow: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'space-between' 
    },
    statItem: { 
        alignItems: 'center', 
        flex: 1 
    },
    statNumber: { 
        fontSize: 28, 
        fontWeight: '900', 
        color: '#FFF' 
    },
    statLabel: { 
        fontSize: 12, 
        color: 'rgba(255,255,255,0.5)', 
        fontWeight: '700', 
        marginTop: 4 
    },
    statDivider: { 
        width: 1, 
        height: 30, 
        backgroundColor: 'rgba(255,255,255,0.1)' 
    },
    mainAction: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF',
        padding: 20,
        borderRadius: 24,
        borderWidth: 1.5,
        borderColor: '#F1F5F9',
        marginBottom: 30,
        gap: 15,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2
    },
    plusCircle: {
        width: 52,
        height: 52,
        borderRadius: 18,
        backgroundColor: COLORS.primary.yellow,
        justifyContent: 'center',
        alignItems: 'center'
    },
    mainActionTitle: { 
        fontSize: 18, 
        fontWeight: '900', 
        color: COLORS.primary.navy 
    },
    mainActionSub: { 
        fontSize: 13, 
        color: '#64748B', 
        fontWeight: '500', 
        marginTop: 2 
    },
    sectionTitle: { 
        fontSize: 12, 
        fontWeight: '900', 
        color: '#94A3B8', 
        textTransform: 'uppercase', 
        letterSpacing: 1.5,
        marginBottom: 15,
        marginLeft: 5
    },
    menuGrid: { 
        gap: 12 
    },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        padding: 16,
        borderRadius: 22,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    iconContainer: {
        width: 46,
        height: 46,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15
    },
    cardText: { 
        flex: 1 
    },
    cardTitle: { 
        fontSize: 16, 
        fontWeight: '800', 
        color: COLORS.primary.navy 
    },
    cardSubtitle: { 
        fontSize: 12, 
        color: '#94A3B8', 
        fontWeight: '600', 
        marginTop: 2 
    },
    cardRight: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        gap: 8 
    },
    cardValue: { 
        fontSize: 12, 
        fontWeight: '900', 
        textTransform: 'uppercase' 
    },
    footerInfo: { 
        flexDirection: 'row', 
        justifyContent: 'center', 
        alignItems: 'center', 
        marginTop: 40, 
        gap: 8 
    },
    footerText: { 
        fontSize: 11, 
        color: '#CBD5E1', 
        fontWeight: '700', 
        textTransform: 'uppercase', 
        letterSpacing: 0.5 
    }
});