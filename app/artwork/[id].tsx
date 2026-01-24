import { supabase } from '@/lib/supabase';
import { Audio, ResizeMode, Video } from 'expo-av';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
    BookOpen,
    CheckCircle2,
    ChevronDown,
    ChevronLeft,
    ChevronUp,
    Headphones,
    Info,
    Play,
    Sparkles
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator, Alert,
    Dimensions,
    Image, ScrollView,
    StatusBar, StyleSheet, Text, TouchableOpacity, View
} from 'react-native';

import { COLORS } from '@/constants/Colors';
import { downloadArtworkForOffline } from '../../lib/offlineLogic';
import { getOfflineArt, isArtSaved, removeArtOffline } from '../../lib/sqlite';

const { width } = Dimensions.get('window');

export default function ArtworkDetail() {
    const { id } = useLocalSearchParams(); 
    const router = useRouter();
    
    const [artwork, setArtwork] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [sound, setSound] = useState<Audio.Sound | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    
    const [isSaved, setIsSaved] = useState(false);
    const [isInQueue, setIsInQueue] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false); 
    
    const [syncing, setSyncing] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);

    useEffect(() => {
        loadInitialData();
        return () => { if (sound) sound.unloadAsync(); };
    }, [id]);

    async function loadInitialData() {
        const routeParam = String(id);
        
        if (!routeParam || routeParam === "undefined") {
            setLoading(false);
            return;
        }

        setLoading(true);
        try {
            // 1. Check SQLite for Offline version
            const savedStatus = isArtSaved(routeParam);
            setIsSaved(savedStatus);

            let displayData;
            if (savedStatus) {
                const allOffline = getOfflineArt();
                // Check if offline record matches ID (BigInt) or QR Code (Text)
                displayData = allOffline.find((a: any) => 
                    String(a.id) === routeParam || a.qr_code_data === routeParam
                );
            }

            // 2. Fetch from Supabase if not found/offline
            if (!displayData) {
                let query = supabase.from('artworks').select('*');

                // Check if the param is a number (Database ID) or string (QR Data)
                const isNumeric = /^\d+$/.test(routeParam);

                if (isNumeric) {
                    // Try matching primary key ID OR the QR code text
                    query = query.or(`id.eq.${routeParam},qr_code_data.eq.${routeParam}`);
                } else {
                    // It's definitely a QR string
                    query = query.eq('qr_code_data', routeParam);
                }

                const { data, error } = await query.maybeSingle();
                if (error) throw error;
                displayData = data;
            }
            
            if (!displayData) {
                setLoading(false);
                Alert.alert(
                    "Not Found", 
                    "This artwork is not in our records yet.",
                    [{ text: "Back", onPress: () => router.back() }]
                );
                return;
            }
            
            setArtwork(displayData);
            
            // 3. Check if user has this in their "View Later" queue
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const { data: queueCheck } = await supabase
                    .from('queue')
                    .select('id')
                    .eq('user_id', user.id)
                    .eq('artwork_id', displayData.id) 
                    .maybeSingle();
                setIsInQueue(!!queueCheck);
            }
        } catch (e) {
            console.error("Load Error:", e);
            Alert.alert("Error", "Could not load details.");
        } finally {
            setLoading(false);
        }
    }

    async function toggleQueue() {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return Alert.alert("Join us!", "Sign in to save for later.");
        
        setActionLoading(true);
        try {
            if (isInQueue) {
                await supabase.from('queue').delete().eq('user_id', user.id).eq('artwork_id', artwork.id);
                setIsInQueue(false);
            } else {
                await supabase.from('queue').insert({ user_id: user.id, artwork_id: artwork.id });
                setIsInQueue(true);
            }
        } catch (err) { 
            Alert.alert("Error", "Action failed."); 
        } finally { 
            setActionLoading(false); 
        }
    }

    async function handleOfflineSync() {
        if (isSaved) {
            removeArtOffline(String(id));
            setIsSaved(false);
            Alert.alert("Removed", "Removed from offline collection.");
        } else {
            setSyncing(true);
            const success = await downloadArtworkForOffline(artwork);
            if (success) {
                setIsSaved(true);
                Alert.alert("Success", "Saved for offline viewing!");
            }
            setSyncing(false);
        }
    }

    async function toggleAudio() {
        try {
            if (sound) {
                isPlaying ? await sound.pauseAsync() : await sound.playAsync();
                setIsPlaying(!isPlaying);
            } else if (artwork?.audio_url) {
                const { sound: newSound } = await Audio.Sound.createAsync(
                    { uri: artwork.audio_url }, 
                    { shouldPlay: true }
                );
                setSound(newSound);
                setIsPlaying(true);
                newSound.setOnPlaybackStatusUpdate((s: any) => { 
                    if (s.didJustFinish) setIsPlaying(false); 
                });
            }
        } catch (err) { 
            Alert.alert("Audio Error", "Audio guide unavailable."); 
        }
    }

    if (loading) return (
        <View style={styles.centered}>
            <ActivityIndicator size="large" color={COLORS.primary.navy} />
        </View>
    );

    const blocks = artwork?.description_blocks || [];
    const visibleBlocks = isExpanded ? blocks : blocks.slice(0, 1);

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" />
            
            <TouchableOpacity 
                onPress={() => router.back()} 
                style={styles.backButton}
            >
                <ChevronLeft color={COLORS.primary.navy} size={24} />
            </TouchableOpacity>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                
                <View style={styles.imageCardContainer}>
                    <View style={styles.artworkShadowBox}>
                        <Image source={{ uri: artwork?.image_urls?.[0] }} style={styles.artworkImage} />
                    </View>
                </View>

                <View style={styles.actionRow}>
                    <TouchableOpacity 
                        style={[styles.actionTab, isInQueue && styles.tabActive]} 
                        onPress={toggleQueue}
                        disabled={actionLoading}
                    >
                        <BookOpen size={20} color={isInQueue ? "#FFF" : "#64748B"} />
                        <Text style={[styles.tabText, isInQueue && styles.tabTextActive]}>
                            {isInQueue ? "In View Later" : "Add to View Later"}
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.actionTab} onPress={handleOfflineSync}>
                        {syncing ? <ActivityIndicator size="small" color={COLORS.primary.navy} /> : (
                            <Sparkles 
                                size={20} 
                                color={isSaved ? COLORS.primary.yellow : "#64748B"} 
                                fill={isSaved ? COLORS.primary.yellow : "transparent"} 
                            />
                        )}
                        <Text style={styles.tabText}>{isSaved ? "Saved" : "Save Offline"}</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.infoCard}>
                    <View style={styles.badgeRow}>
                        <Text style={styles.categoryBadge}>{artwork?.category || 'Exhibit'}</Text>
                        <Text style={styles.dot}>•</Text>
                        <Text style={styles.yearText}>{artwork?.date_text || 'Contemporary'}</Text>
                        {isSaved && (
                            <View style={styles.offlineReady}>
                                <CheckCircle2 size={10} color="#166534" />
                                <Text style={styles.offlineReadyText}>OFFLINE</Text>
                            </View>
                        )}
                    </View>

                    <View style={styles.brandContainer}>
                        <Text style={styles.mainTitle} numberOfLines={2}>
                            {artwork?.title}
                        </Text>
                    </View>
                    
                    <Text style={styles.artistName}>{artwork?.artist}</Text>

                    {artwork?.audio_url && (
                        <TouchableOpacity 
                            activeOpacity={0.9} 
                            style={[styles.audioPill, isPlaying && styles.audioPillActive]} 
                            onPress={toggleAudio}
                        >
                            <View style={[styles.audioIconCircle, isPlaying && { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                                {isPlaying ? <Headphones color="#FFF" size={16} /> : <Play color="#FFF" size={16} fill="white" />}
                            </View>
                            <Text style={styles.audioPillText}>{isPlaying ? "Guide Playing..." : "Play Audio Guide"}</Text>
                        </TouchableOpacity>
                    )}
                </View>

                <View style={styles.descriptionCard}>
                    <View style={styles.cardHeader}>
                        <Info size={18} color={COLORS.primary.navy} />
                        <Text style={styles.cardHeaderTitle}>The Narrative</Text>
                    </View>
                    
                    {visibleBlocks.map((block: any, index: number) => (
                        <Text key={index} style={styles.bodyText}>{block.content}</Text>
                    ))}

                    {blocks.length > 1 && (
                        <TouchableOpacity 
                            style={styles.viewMoreButton} 
                            onPress={() => setIsExpanded(!isExpanded)}
                        >
                            <Text style={styles.viewMoreText}>
                                {isExpanded ? "Show Less" : "Read Full Narrative"}
                            </Text>
                            {isExpanded ? <ChevronUp size={16} color="#8B7355" /> : <ChevronDown size={16} color="#8B7355" />}
                        </TouchableOpacity>
                    )}
                </View>

                {artwork?.video_url && (
                    <View style={styles.videoCard}>
                        <Text style={styles.videoCardLabel}>Sign Language Interpretation</Text>
                        <View style={styles.videoPlayerWrapper}>
                            <Video 
                                source={{ uri: artwork.video_url }} 
                                style={styles.videoPlayer} 
                                useNativeControls 
                                resizeMode={ResizeMode.COVER} 
                            />
                        </View>
                    </View>
                )}

                <View style={{ height: 100 }} />
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F5F5F2' },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    scrollContent: { paddingTop: 80, paddingHorizontal: 20 },
    backButton: { 
        position: 'absolute', top: 55, left: 20, zIndex: 50, 
        backgroundColor: '#FFF', width: 45, height: 45, borderRadius: 15, 
        justifyContent: 'center', alignItems: 'center', elevation: 5
    },
    imageCardContainer: { marginBottom: 20 },
    artworkShadowBox: { 
        width: '100%', height: 400, borderRadius: 24, backgroundColor: '#FFF', 
        overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 20, elevation: 12
    },
    artworkImage: { width: '100%', height: '100%', resizeMode: 'cover' },
    actionRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
    actionTab: { 
        flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', 
        backgroundColor: '#FFF', paddingVertical: 14, borderRadius: 15, gap: 8,
        borderWidth: 1, borderColor: '#EDEDED'
    },
    tabActive: { backgroundColor: COLORS.primary.navy, borderColor: COLORS.primary.navy },
    tabText: { fontSize: 13, fontWeight: '700', color: '#64748B' },
    tabTextActive: { color: '#FFF' },
    infoCard: { 
        backgroundColor: '#FFF', borderRadius: 24, padding: 25, marginBottom: 15,
        borderWidth: 1, borderColor: '#EDEDED'
    },
    badgeRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
    categoryBadge: { fontSize: 10, fontWeight: '800', color: '#8B7355', textTransform: 'uppercase' },
    dot: { marginHorizontal: 8, color: '#CBD5E1' },
    yearText: { fontSize: 13, color: '#94A3B8', fontWeight: '600' },
    offlineReady: { flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 'auto', backgroundColor: '#DCFCE7', paddingHorizontal: 8, borderRadius: 6 },
    offlineReadyText: { fontSize: 9, fontWeight: '900', color: '#166534' },
    brandContainer: { paddingTop: 8, paddingBottom: 4, overflow: 'visible' },
    mainTitle: { fontSize: 26, fontWeight: '900', color: COLORS.primary.navy, marginBottom: 4, lineHeight: 34 },
    artistName: { fontSize: 16, color: '#64748B', fontWeight: '500', marginBottom: 25 },
    audioPill: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.primary.navy, padding: 8, paddingRight: 20, borderRadius: 100, alignSelf: 'flex-start' },
    audioPillActive: { backgroundColor: '#8B7355' }, 
    audioIconCircle: { width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.1)', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
    audioPillText: { color: '#FFF', fontSize: 13, fontWeight: '700' },
    descriptionCard: { backgroundColor: '#FFF', borderRadius: 24, padding: 25, marginBottom: 15, borderWidth: 1, borderColor: '#EDEDED' },
    cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 15 },
    cardHeaderTitle: { fontSize: 12, fontWeight: '900', color: COLORS.primary.navy, textTransform: 'uppercase' },
    bodyText: { fontSize: 16, lineHeight: 26, color: '#444', marginBottom: 10 },
    viewMoreButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#F5F5F2', gap: 5 },
    viewMoreText: { color: '#8B7355', fontWeight: '700', fontSize: 14 },
    videoCard: { backgroundColor: '#FFF', borderRadius: 24, padding: 10, paddingBottom: 15, borderWidth: 1, borderColor: '#EDEDED' },
    videoCardLabel: { fontSize: 11, fontWeight: '800', color: '#94A3B8', textAlign: 'center', marginVertical: 12, textTransform: 'uppercase' },
    videoPlayerWrapper: { borderRadius: 18, overflow: 'hidden', backgroundColor: '#000' },
    videoPlayer: { width: '100%', height: 210 }
});