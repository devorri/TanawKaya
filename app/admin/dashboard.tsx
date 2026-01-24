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
            const { count: artCount } = await supabase
                .from('artworks')
                .select('*', { count: 'exact', head: true });
            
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
            <View style={[styles.iconContainer, { backgroundColor: color + '10' }]}>
                <Icon color={color} size={20} />
            </View>
            <View style={styles.cardText}>
                <Text style={styles.cardTitle}>{title}</Text>
                <Text style={styles.cardSubtitle}>{subtitle}</Text>
            </View>
            <View style={styles.cardRight}>
                <Text style={[styles.cardValue, { color: color }]}>{value}</Text>
                <ChevronRight color="#CBD5E1" size={16} />
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.safeArea}>
            <StatusBar barStyle="dark-content" />
            <ScrollView 
                contentContainerStyle={styles.container}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl 
                        refreshing={refreshing} 
                        onRefresh={fetchStats} 
                        tintColor="#D2042D" 
                    />
                }
            >
                
                {/* --- 1. CLEAN HEADER --- */}
                <View style={styles.header}>
                    <Text style={styles.dateText}>
                        {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                    </Text>
                    <Text style={styles.welcomeText}>
                        Admin <Text style={{color: '#D2042D'}}>Console</Text>
                    </Text>
                </View>

                {/* --- 2. PULSE CARD (NAVY DOMINANT) --- */}
                <View style={styles.pulseCard}>
                    <View style={styles.pulseHeader}>
                        <Activity size={14} color="#D2042D" />
                        <Text style={styles.pulseTitle}>MUSEUM PULSE</Text>
                    </View>
                    <View style={styles.statsRow}>
                        <View style={styles.statItem}>
                            <Text style={styles.statNumber}>{stats.artworks}</Text>
                            <Text style={styles.statLabel}>Collection</Text>
                        </View>
                        
                        <View style={styles.statDivider} />
                        
                        <View style={styles.statItem}>
                            <Text style={styles.statNumber}>{stats.users}</Text>
                            <Text style={styles.statLabel}>Users</Text>
                        </View>
                        
                        <View style={styles.statDivider} />
                        
                        <View style={styles.statItem}>
                            <TrendingUp size={24} color="#D2042D" />
                            <Text style={styles.statLabel}>Growth</Text>
                        </View>
                    </View>
                </View>

                {/* --- 3. PRIMARY ACTION (RED ACCENT) --- */}
                <TouchableOpacity 
                    style={styles.mainAction} 
                    onPress={() => router.push('/admin/create-art')}
                >
                    <View style={styles.plusCircle}>
                        <Plus color="#FFF" size={24} strokeWidth={3} />
                    </View>
                    <View>
                        <Text style={styles.mainActionTitle}>Curate New Piece</Text>
                        <Text style={styles.mainActionSub}>Add masterpieces to the registry</Text>
                    </View>
                </TouchableOpacity>

                {/* --- 4. OPERATIONS LIST --- */}
                <Text style={styles.sectionTitle}>Registry Operations</Text>
                
                <View style={styles.menuGrid}>
                    <AdminCard 
                        title="Gallery Manager" 
                        subtitle="Edit or remove artwork data"
                        value="Open" 
                        icon={ImageIcon} 
                        color="#001F3F" // Navy
                        onPress={() => router.push('/admin/gallery-manager')} 
                    />
                    <AdminCard 
                        title="QR Code Center" 
                        subtitle="Generate & print physical labels"
                        value="Manage" 
                        icon={QrCode} 
                        color="#D2042D" // Red
                        onPress={() => router.push('/admin/qr-manager')} 
                    />
                    <AdminCard 
                        title="User Insights" 
                        subtitle="View accessibility preferences"
                        value="Stats" 
                        icon={Users} 
                        color="#001F3F" // Navy
                        onPress={() => router.push('/admin/visitor-insights')} 
                    />
                </View>

                {/* --- 5. SYSTEM STATUS --- */}
                <View style={styles.footerInfo}>
                    <Database size={12} color="#94A3B8" />
                    <Text style={styles.footerText}>Secure Cloud Sync Active</Text>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: { 
        flex: 1, 
        backgroundColor: '#FAFAFB',
        paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 
    },
    container: { 
        paddingHorizontal: 20, 
        paddingTop: 20,
        paddingBottom: 40 
    },
    header: { 
        marginBottom: 30 
    },
    dateText: { 
        fontSize: 12, 
        fontWeight: '800', 
        color: '#94A3B8', 
        textTransform: 'uppercase', 
        letterSpacing: 1.5 
    },
    welcomeText: { 
        fontSize: 34, 
        fontWeight: '900', 
        color: '#001F3F', 
        marginTop: 4,
        letterSpacing: -1
    },
    pulseCard: {
        backgroundColor: '#000000',
        borderRadius: 32,
        padding: 24,
        marginBottom: 20,
        shadowColor: '#001F3F',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.15,
        shadowRadius: 20,
        elevation: 10,
    },
    pulseHeader: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        gap: 8, 
        marginBottom: 24 
    },
    pulseTitle: { 
        color: 'rgba(255,255,255,0.5)', 
        fontSize: 10, 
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
        fontSize: 11, 
        color: 'rgba(255,255,255,0.4)', 
        fontWeight: '700', 
        marginTop: 4,
        textTransform: 'uppercase'
    },
    statDivider: { 
        width: 1, 
        height: 35, 
        backgroundColor: 'rgba(255,255,255,0.1)' 
    },
    mainAction: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF',
        padding: 20,
        borderRadius: 28,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        marginBottom: 35,
        gap: 16,
        shadowColor: '#000',
        shadowOpacity: 0.03,
        shadowRadius: 15,
        elevation: 2
    },
    plusCircle: {
        width: 48,
        height: 48,
        borderRadius: 16,
        backgroundColor: '#D2042D', // Red Interactive Element
        justifyContent: 'center',
        alignItems: 'center'
    },
    mainActionTitle: { 
        fontSize: 18, 
        fontWeight: '900', 
        color: '#001F3F' 
    },
    mainActionSub: { 
        fontSize: 13, 
        color: '#64748B', 
        fontWeight: '500', 
        marginTop: 2 
    },
    sectionTitle: { 
        fontSize: 11, 
        fontWeight: '900', 
        color: '#94A3B8', 
        textTransform: 'uppercase', 
        letterSpacing: 2,
        marginBottom: 16,
        marginLeft: 4
    },
    menuGrid: { 
        gap: 12 
    },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        padding: 18,
        borderRadius: 24,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    iconContainer: {
        width: 44,
        height: 44,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16
    },
    cardText: { 
        flex: 1 
    },
    cardTitle: { 
        fontSize: 16, 
        fontWeight: '800', 
        color: '#000000' 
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
        fontSize: 11, 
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
        fontSize: 10, 
        color: '#CBD5E1', 
        fontWeight: '800', 
        textTransform: 'uppercase', 
        letterSpacing: 1 
    }
});