import { COLORS } from '@/constants/Colors';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'expo-router';
import {
    Accessibility,
    ChevronLeft,
    TrendingUp,
    Users
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

export default function VisitorInsights() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalVisitors: 0,
        ageGroups: { kids: 0, teens: 0, adults: 0, seniors: 0 },
        disabilityStats: {} as Record<string, number>,
        topArt: [] as any[],
        engagement: { favorites: 0, queue: 0 }
    });

    useEffect(() => {
        fetchComprehensiveStats();
    }, []);

    const calculateAge = (birthday: string) => {
        if (!birthday) return null;
        const today = new Date();
        const birthDate = new Date(birthday);
        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
        return age;
    };

    const fetchComprehensiveStats = async () => {
        setLoading(true);
        try {
            // 1. Fetch Profiles for Age & Disability stats
            const { data: profiles } = await supabase.from('profiles').select('birthday, disability_type');
            
            // 2. Fetch Engagement Data
            const { data: faves } = await supabase.from('favorites').select('artwork_id');
            const { data: queue } = await supabase.from('queue').select('artwork_id');
            const { data: artworks } = await supabase.from('artworks').select('id, title');

            // --- PROCESS AGE GROUPS ---
            const ages = { kids: 0, teens: 0, adults: 0, seniors: 0 };
            const disabilities: Record<string, number> = {};

            profiles?.forEach(p => {
                const age = calculateAge(p.birthday);
                if (age !== null) {
                    if (age < 13) ages.kids++;
                    else if (age < 20) ages.teens++;
                    else if (age < 60) ages.adults++;
                    else ages.seniors++;
                }
                
                p.disability_type?.forEach((type: string) => {
                    disabilities[type] = (disabilities[type] || 0) + 1;
                });
            });

            // --- PROCESS TOP ART ---
            const artCounts: Record<number, number> = {};
            faves?.forEach(f => artCounts[f.artwork_id] = (artCounts[f.artwork_id] || 0) + 2); // Faves weight more
            queue?.forEach(q => artCounts[q.artwork_id] = (artCounts[q.artwork_id] || 0) + 1);

            const sortedArt = artworks?.map(art => ({
                ...art,
                popularity: artCounts[art.id] || 0
            })).sort((a, b) => b.popularity - a.popularity).slice(0, 5);

            setStats({
                totalVisitors: profiles?.length || 0,
                ageGroups: ages,
                disabilityStats: disabilities,
                topArt: sortedArt || [],
                engagement: { favorites: faves?.length || 0, queue: queue?.length || 0 }
            });
        } catch (error) {
            console.error("Insights Error:", error);
        } finally {
            setLoading(false);
        }
    };

    const AgeBar = ({ label, count, total, color }: any) => (
        <View style={styles.ageRow}>
            <Text style={styles.ageLabel}>{label}</Text>
            <View style={styles.barContainer}>
                <View style={[styles.barFill, { width: `${(count / (total || 1)) * 100}%`, backgroundColor: color }]} />
            </View>
            <Text style={styles.ageCount}>{count}</Text>
        </View>
    );

    if (loading) return <View style={styles.centered}><ActivityIndicator size="large" color={COLORS.primary.navy} /></View>;

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ChevronLeft color={COLORS.primary.navy} size={24} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>System Insights</Text>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* --- VISITOR DEMOGRAPHICS --- */}
                <View style={styles.sectionCard}>
                    <View style={styles.sectionHeader}>
                        <Users size={20} color={COLORS.primary.navy} />
                        <Text style={styles.sectionTitle}>Visitor Demographics</Text>
                    </View>
                    <Text style={styles.totalText}>{stats.totalVisitors} <Text style={styles.subTotal}>Total Registered Users</Text></Text>
                    
                    <View style={styles.ageBox}>
                        <AgeBar label="0-12" count={stats.ageGroups.kids} total={stats.totalVisitors} color="#F87171" />
                        <AgeBar label="13-19" count={stats.ageGroups.teens} total={stats.totalVisitors} color="#FB923C" />
                        <AgeBar label="20-59" count={stats.ageGroups.adults} total={stats.totalVisitors} color="#60A5FA" />
                        <AgeBar label="60+" count={stats.ageGroups.seniors} total={stats.totalVisitors} color="#34D399" />
                    </View>
                </View>

                {/* --- ACCESSIBILITY PULSE --- */}
                <View style={styles.sectionCard}>
                    <View style={styles.sectionHeader}>
                        <Accessibility size={20} color="#8B5CF6" />
                        <Text style={styles.sectionTitle}>Accessibility Needs</Text>
                    </View>
                    <View style={styles.disabilityGrid}>
                        {Object.entries(stats.disabilityStats).map(([type, count]) => (
                            <View key={type} style={styles.disabilityBadge}>
                                <Text style={styles.disabilityType}>{type}</Text>
                                <Text style={styles.disabilityCount}>{count}</Text>
                            </View>
                        ))}
                    </View>
                </View>

                {/* --- POPULARITY RANKING --- */}
                <View style={styles.sectionCard}>
                    <View style={styles.sectionHeader}>
                        <TrendingUp size={20} color={COLORS.primary.yellow} />
                        <Text style={styles.sectionTitle}>Top Exhibit Engagement</Text>
                    </View>
                    {stats.topArt.map((art, i) => (
                        <View key={art.id} style={styles.artRank}>
                            <Text style={styles.rankIdx}>#{i+1}</Text>
                            <View style={{flex: 1}}>
                                <Text style={styles.artTitle} numberOfLines={1}>{art.title}</Text>
                                <Text style={styles.artScore}>{art.popularity} Engagement Points</Text>
                            </View>
                        </View>
                    ))}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F1F5F9' },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    header: { flexDirection: 'row', alignItems: 'center', padding: 20, backgroundColor: '#FFF' },
    backBtn: { padding: 4 },
    headerTitle: { fontSize: 22, fontWeight: '900', color: COLORS.primary.navy, marginLeft: 10 },
    scrollContent: { padding: 16, gap: 16 },
    sectionCard: { backgroundColor: '#FFF', borderRadius: 24, padding: 20, elevation: 3, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10 },
    sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 15 },
    sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.primary.navy, textTransform: 'uppercase', letterSpacing: 0.5 },
    totalText: { fontSize: 28, fontWeight: '900', color: COLORS.primary.navy, marginBottom: 20 },
    subTotal: { fontSize: 14, color: '#94A3B8', fontWeight: '500' },
    ageBox: { gap: 12 },
    ageRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    ageLabel: { width: 45, fontSize: 12, fontWeight: '700', color: '#64748B' },
    barContainer: { flex: 1, height: 8, backgroundColor: '#F1F5F9', borderRadius: 4, overflow: 'hidden' },
    barFill: { height: '100%', borderRadius: 4 },
    ageCount: { width: 30, fontSize: 12, fontWeight: '900', color: COLORS.primary.navy, textAlign: 'right' },
    disabilityGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    disabilityBadge: { backgroundColor: '#F5F3FF', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, borderLeftWidth: 3, borderLeftColor: '#8B5CF6' },
    disabilityType: { fontSize: 11, fontWeight: '700', color: '#6D28D9', textTransform: 'capitalize' },
    disabilityCount: { fontSize: 16, fontWeight: '900', color: '#4C1D95' },
    artRank: { flexDirection: 'row', alignItems: 'center', gap: 15, marginBottom: 15, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
    rankIdx: { fontSize: 18, fontWeight: '900', color: COLORS.primary.yellow },
    artTitle: { fontSize: 15, fontWeight: '700', color: COLORS.primary.navy },
    artScore: { fontSize: 12, color: '#94A3B8', fontWeight: '600' }
});