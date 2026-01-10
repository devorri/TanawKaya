import { useRouter } from 'expo-router';
import {
    ChevronLeft,
    Globe,
    Heart,
    Mail,
    Phone,
    Sparkles
} from 'lucide-react-native';
import React from 'react';
import {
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
import { COLORS } from '@/constants/Colors';

export default function AboutAppScreen() {
    const router = useRouter();

    const openEmail = () => {
        Linking.openURL('mailto:inclusiview@gmail.com');
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <StatusBar barStyle="dark-content" />
            
            {/* --- CUSTOM HEADER --- */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ChevronLeft color={COLORS.primary.navy} size={24} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>About the App</Text>
                <View style={{ width: 40 }} /> 
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                
                {/* --- HERO SECTION --- */}
                <View style={styles.heroSection}>
                    <View style={styles.logoCircle}>
                        <Sparkles color={COLORS.primary.yellow} size={48} fill={COLORS.primary.yellow} />
                    </View>
                    
                    {/* brandContainer fixes the clipping issue */}
                    <View style={styles.brandContainer}>
                        <ThemedText style={styles.brandName}>
                            tanaw<ThemedText style={{color: COLORS.primary.yellow}}>. </ThemedText>kaya
                        </ThemedText>
                    </View>
                    
                    <Text style={styles.versionTag}>Version 1.0.0 (Beta)</Text>
                </View>

                {/* --- MISSION SECTION --- */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Our Vision</Text>
                    <Text style={styles.cardText}>
                        <Text style={{fontWeight: '800', color: COLORS.primary.navy}}>Tanaw Kaya</Text> is an 
                        interactive museum companion designed to make art accessible to everyone. 
                        Inspired by the Filipino words for "Vision" and "Capability," we aim to 
                        bridge the gap between the observer and the masterpiece.
                    </Text>
                </View>

                {/* --- FEATURES GRID --- */}
                <View style={styles.featuresContainer}>
                    <View style={styles.featureItem}>
                        <View style={[styles.iconBox, {backgroundColor: '#F0F9FF'}]}>
                            <Globe color="#0369A1" size={20} />
                        </View>
                        <Text style={styles.featureTitle}>Inclusive</Text>
                        <Text style={styles.featureSub}>Tailored accessibility for all visitors.</Text>
                    </View>

                    <View style={styles.featureItem}>
                        <View style={[styles.iconBox, {backgroundColor: '#F0FDF4'}]}>
                            <Heart color="#16A34A" size={20} />
                        </View>
                        <Text style={styles.featureTitle}>Curated</Text>
                        <Text style={styles.featureSub}>Personalized itineraries for your journey.</Text>
                    </View>
                </View>

                {/* --- CONTACT SECTION --- */}
                <View style={styles.contactSection}>
                    <Text style={styles.sectionLabel}>Get in Touch</Text>
                    
                    <TouchableOpacity style={styles.contactRow} onPress={openEmail}>
                        <View style={styles.contactIcon}>
                            <Mail color={COLORS.primary.navy} size={18} />
                        </View>
                        <Text style={styles.contactText}>tanawkaya@gmail.com</Text>
                    </TouchableOpacity>

                    <View style={styles.contactRow}>
                        <View style={styles.contactIcon}>
                            <Phone color={COLORS.primary.navy} size={18} />
                        </View>
                        <View>
                            <Text style={styles.contactText}>+63 917 123 4567</Text>
                            <Text style={[styles.contactText, {marginTop: 2}]}>+63 908 888 1234</Text>
                        </View>
                    </View>
                </View>

                <View style={styles.footer}>
                    <Text style={styles.footerText}>Developed with ❤️ by the Tanaw Kaya Team</Text>
                    <Text style={styles.footerCopyright}>© 2026 Tanaw Kaya. All rights reserved.</Text>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: { 
        flex: 1, 
        backgroundColor: '#FFFFFF' 
    },
    header: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'space-between', 
        paddingHorizontal: 15, 
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9'
    },
    backBtn: { 
        padding: 8, 
        borderRadius: 12, 
        backgroundColor: '#F8FAFC' 
    },
    headerTitle: { 
        fontSize: 16, 
        fontWeight: '800', 
        color: COLORS.primary.navy 
    },
    scrollContent: { 
        paddingBottom: 40 
    },
    heroSection: { 
        alignItems: 'center', 
        paddingVertical: 40 
    },
    logoCircle: { 
        width: 100, 
        height: 100, 
        borderRadius: 35, 
        backgroundColor: COLORS.primary.navy, 
        justifyContent: 'center', 
        alignItems: 'center',
        shadowColor: COLORS.primary.navy,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.2,
        shadowRadius: 15,
        elevation: 10,
        marginBottom: 20
    },
    brandContainer: {
        paddingTop: 10, // Gives room for font ascenders
        paddingBottom: 5,
        overflow: 'visible',
    },
    brandName: { 
        fontSize: 34, 
        fontWeight: '900', 
        color: COLORS.primary.navy,
        lineHeight: 40, // Ensures vertical space for the text
        textAlignVertical: 'center',
        includeFontPadding: false,
    },
    versionTag: { 
        fontSize: 14, 
        color: '#94A3B8', 
        fontWeight: '600', 
        marginTop: 5 
    },
    card: { 
        marginHorizontal: 20, 
        padding: 24, 
        backgroundColor: '#F8FAFC', 
        borderRadius: 24, 
        borderWidth: 1, 
        borderColor: '#F1F5F9' 
    },
    cardTitle: { 
        fontSize: 18, 
        fontWeight: '800', 
        color: COLORS.primary.navy, 
        marginBottom: 10 
    },
    cardText: { 
        fontSize: 15, 
        color: '#475569', 
        lineHeight: 24, 
        fontWeight: '500' 
    },
    featuresContainer: { 
        flexDirection: 'row', 
        paddingHorizontal: 20, 
        marginTop: 20, 
        gap: 15 
    },
    featureItem: { 
        flex: 1, 
        padding: 20, 
        backgroundColor: '#FFFFFF', 
        borderRadius: 24, 
        borderWidth: 1, 
        borderColor: '#F1F5F9' 
    },
    iconBox: { 
        width: 40, 
        height: 40, 
        borderRadius: 12, 
        justifyContent: 'center', 
        alignItems: 'center', 
        marginBottom: 12 
    },
    featureTitle: { 
        fontSize: 15, 
        fontWeight: '800', 
        color: COLORS.primary.navy, 
        marginBottom: 4 
    },
    featureSub: { 
        fontSize: 12, 
        color: '#64748B', 
        lineHeight: 18, 
        fontWeight: '500' 
    },
    contactSection: { 
        marginTop: 35, 
        paddingHorizontal: 25 
    },
    sectionLabel: { 
        fontSize: 12, 
        fontWeight: '900', 
        color: '#94A3B8', 
        textTransform: 'uppercase', 
        letterSpacing: 1, 
        marginBottom: 15 
    },
    contactRow: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        gap: 15, 
        marginBottom: 18 
    },
    contactIcon: { 
        width: 36, 
        height: 36, 
        borderRadius: 10, 
        backgroundColor: '#F1F5F9', 
        justifyContent: 'center', 
        alignItems: 'center' 
    },
    contactText: { 
        fontSize: 15, 
        fontWeight: '600', 
        color: '#334155' 
    },
    footer: { 
        marginTop: 50, 
        alignItems: 'center' 
    },
    footerText: { 
        fontSize: 14, 
        fontWeight: '700', 
        color: COLORS.primary.navy 
    },
    footerCopyright: { 
        fontSize: 12, 
        color: '#CBD5E1', 
        marginTop: 4 
    },
});