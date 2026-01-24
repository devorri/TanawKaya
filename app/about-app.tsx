import { useRouter } from 'expo-router';
import {
    ChevronLeft,
    Eye,
    Globe,
    Heart,
    Mail,
    Phone
} from 'lucide-react-native';
import React from 'react';
import {
    Image,
    Linking,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

import { ThemedText } from '@/components/themed-text';

export default function AboutAppScreen() {
    const router = useRouter();

    const openEmail = () => {
        Linking.openURL('mailto:inclusiview@gmail.com');
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <StatusBar barStyle="dark-content" />
            
            {/* --- HEADER --- */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ChevronLeft color="#1A1A1A" size={24} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>About the App</Text>
                <View style={{ width: 40 }} /> 
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                
                {/* --- HERO SECTION --- */}
                <View style={styles.heroSection}>
                    <View style={styles.logoCircle}>
                        <Image 
                            source={require('@/assets/images/logo.png')} 
                            style={styles.heroLogo}
                            resizeMode="contain"
                        />
                    </View>
                    
                    {/* FIXED: brandContainer with padding and overflow visible to prevent clipping */}
                    <View style={styles.brandContainer}>
                        <ThemedText style={styles.brandName} adjustsFontSizeToFit numberOfLines={1}>
                            Inclu<ThemedText style={{color: '#D2042D'}}></ThemedText>siview
                        </ThemedText>
                    </View>
                    
                    <View style={styles.versionBadge}>
                        <Text style={styles.versionTag}>Version 1.0.0 • Production Ready</Text>
                    </View>
                </View>

                {/* --- MISSION SECTION --- */}
                <View style={styles.card}>
                    <View style={styles.cardHeader}>
                        <Eye color="#D2042D" size={20} strokeWidth={2.5} />
                        <Text style={styles.cardTitle}>Our Vision</Text>
                    </View>
                    <Text style={styles.cardText}>
                        <Text style={{fontWeight: '800', color: '#001F3F'}}>IncluSiview</Text> is an 
                        interactive museum companion designed to redefine accessibility in the art world. 
                        We believe that culture should be seen, felt, and understood by everyone, 
                        bridging the sensory gap between the observer and the masterpiece.
                    </Text>
                </View>

                {/* --- FEATURES GRID --- */}
                <View style={styles.featuresContainer}>
                    <View style={styles.featureItem}>
                        <View style={[styles.iconBox, {backgroundColor: '#FFF1F1'}]}>
                            <Globe color="#D2042D" size={20} />
                        </View>
                        <Text style={styles.featureTitle}>Universal</Text>
                        <Text style={styles.featureSub}>Breaking barriers for every visitor.</Text>
                    </View>

                    <View style={styles.featureItem}>
                        <View style={[styles.iconBox, {backgroundColor: '#F8FAFC'}]}>
                            <Heart color="#1A1A1A" size={20} />
                        </View>
                        <Text style={styles.featureTitle}>Empathetic</Text>
                        <Text style={styles.featureSub}>Designed for cultural care.</Text>
                    </View>
                </View>

                {/* --- CONTACT SECTION --- */}
                <View style={styles.contactSection}>
                    <Text style={styles.sectionLabel}>Inquiries & Support</Text>
                    
                    <TouchableOpacity style={styles.contactItem} onPress={openEmail}>
                        <View style={styles.contactIcon}>
                            <Mail color="#1A1A1A" size={18} />
                        </View>
                        <View>
                            <Text style={styles.contactLabel}>Email Us</Text>
                            <Text style={styles.contactValue}>inclusiview@gmail.com</Text>
                        </View>
                    </TouchableOpacity>

                    <View style={styles.contactItem}>
                        <View style={styles.contactIcon}>
                            <Phone color="#1A1A1A" size={18} />
                        </View>
                        <View>
                            <Text style={styles.contactLabel}>Hotline</Text>
                            <Text style={styles.contactValue}>+63 917 123 4567</Text>
                        </View>
                    </View>
                </View>

                {/* --- FOOTER --- */}
                <View style={styles.footer}>
                    <View style={styles.divider} />
                    <Text style={styles.footerText}>Developed with ❤️ for the Arts</Text>
                    <Text style={styles.footerCopyright}>© 2026 IncluSiview. All rights reserved.</Text>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#FFFFFF' },
    header: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'space-between', 
        paddingHorizontal: 15, 
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#F8F8F8'
    },
    backBtn: { padding: 8, borderRadius: 12, backgroundColor: '#F8FAFC' },
    headerTitle: { fontSize: 16, fontWeight: '800', color: '#1A1A1A', letterSpacing: -0.5 },
    scrollContent: { paddingBottom: 60 },
    
    heroSection: { alignItems: 'center', paddingVertical: 40 },
    logoCircle: { 
        width: 100, height: 100, borderRadius: 38, backgroundColor: '#FFFFFF', 
        justifyContent: 'center', alignItems: 'center',
        borderWidth: 1, borderColor: '#F0F0F0',
        elevation: 10, shadowColor: '#000', shadowOpacity: 0.08, 
        shadowRadius: 15, shadowOffset: { width: 0, height: 8 }
    },
    heroLogo: { width: '60%', height: '60%' },
    
    // --- BRAND TITLE FIXES ---
    brandContainer: { 
        marginTop: 20,
        paddingVertical: 12, // Added padding so high letters don't hit the box edge
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'visible',
    },
    brandName: { 
        fontSize: 36, 
        fontWeight: '900', 
        color: '#D2042D', 
        letterSpacing: -1,
        lineHeight: 46, // Set higher than fontSize to prevent vertical clipping
        textAlign: 'center',
        includeFontPadding: false, // Prevents Android-specific text shifting
    },
    // -----------------------

    versionBadge: { 
        marginTop: 5, backgroundColor: '#F8FAFC', 
        paddingHorizontal: 12, paddingVertical: 4, borderRadius: 10,
        borderWidth: 1, borderColor: '#F1F5F9'
    },
    versionTag: { fontSize: 11, color: '#94A3B8', fontWeight: '800' },
    
    card: { 
        marginHorizontal: 20, padding: 24, backgroundColor: '#FFFFFF', 
        borderRadius: 28, borderWidth: 1, borderColor: '#F1F5F9',
        shadowColor: '#000', shadowOpacity: 0.02, shadowRadius: 10
    },
    cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
    cardTitle: { fontSize: 18, fontWeight: '800', color: '#1A1A1A' },
    cardText: { fontSize: 15, color: '#475569', lineHeight: 24, fontWeight: '500' },
    
    featuresContainer: { flexDirection: 'row', paddingHorizontal: 20, marginTop: 15, gap: 15 },
    featureItem: { 
        flex: 1, padding: 18, backgroundColor: '#F8FAFC', 
        borderRadius: 28, borderWidth: 1, borderColor: '#F1F5F9' 
    },
    iconBox: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
    featureTitle: { fontSize: 15, fontWeight: '800', color: '#1A1A1A', marginBottom: 4 },
    featureSub: { fontSize: 12, color: '#64748B', lineHeight: 18, fontWeight: '600' },
    
    contactSection: { marginTop: 40, paddingHorizontal: 25 },
    sectionLabel: { 
        fontSize: 11, fontWeight: '900', color: '#94A3B8', 
        textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 20 
    },
    contactItem: { flexDirection: 'row', alignItems: 'center', gap: 18, marginBottom: 22 },
    contactIcon: { 
        width: 44, height: 44, borderRadius: 15, backgroundColor: '#F8FAFC', 
        justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#F1F5F9'
    },
    contactLabel: { fontSize: 11, fontWeight: '700', color: '#94A3B8', marginBottom: 2 },
    contactValue: { fontSize: 15, fontWeight: '700', color: '#1A1A1A' },
    
    footer: { marginTop: 30, alignItems: 'center', paddingHorizontal: 40 },
    divider: { height: 1, width: '100%', backgroundColor: '#F1F5F9', marginBottom: 25 },
    footerText: { fontSize: 14, fontWeight: '800', color: '#1A1A1A' },
    footerCopyright: { fontSize: 12, color: '#CBD5E1', marginTop: 6, fontWeight: '600' },
});