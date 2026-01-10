import { COLORS } from '@/constants/Colors';
import { supabase } from '@/lib/supabase';
import { decode } from 'base64-arraybuffer';
import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import {
    Bell,
    Camera,
    Check,
    ChevronRight,
    Eye,
    LogOut,
    Settings,
    ShieldCheck,
    User,
    X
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
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

export default function AdminProfile() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    
    const [profile, setProfile] = useState<any>(null);
    const [newNickname, setNewNickname] = useState('');
    const [newUsername, setNewUsername] = useState('');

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
            setNewNickname(data.nickname || '');
            setNewUsername(data.username || '');
        } catch (error: any) {
            console.error('Error fetching profile:', error.message);
        } finally {
            setLoading(false);
        }
    }

    const handlePickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.5,
        });

        if (!result.canceled) {
            uploadAvatar(result.assets[0].uri);
        }
    };

    const uploadAvatar = async (uri: string) => {
        setUpdating(true);
        try {
            const base64 = await FileSystem.readAsStringAsync(uri, { encoding: 'base64' });
            const fileName = `admin-${profile.id}-${Date.now()}.jpg`;
            
            const { error: uploadError } = await supabase.storage
                .from('avatars')
                .upload(fileName, decode(base64), { contentType: 'image/jpeg', upsert: true });

            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(fileName);

            const { error: updateError } = await supabase
                .from('profiles')
                .update({ avatar_url: publicUrl })
                .eq('id', profile.id);

            if (updateError) throw updateError;
            
            setProfile({ ...profile, avatar_url: publicUrl });
            Alert.alert("Success", "Admin avatar updated.");
        } catch (error: any) {
            Alert.alert("Error", error.message);
        } finally {
            setUpdating(false);
        }
    };

    const handleUpdateProfile = async () => {
        setUpdating(true);
        try {
            const { error } = await supabase
                .from('profiles')
                .update({ nickname: newNickname, username: newUsername })
                .eq('id', profile.id);

            if (error) throw error;
            
            setProfile({ ...profile, nickname: newNickname, username: newUsername });
            setIsEditing(false);
            Alert.alert("Updated", "System credentials updated successfully.");
        } catch (error: any) {
            Alert.alert("Update Failed", error.message);
        } finally {
            setUpdating(false);
        }
    };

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
                    <TouchableOpacity onPress={handlePickImage} disabled={updating}>
                        <View style={styles.avatarContainer}>
                            {profile?.avatar_url ? (
                                <Image source={{ uri: profile.avatar_url }} style={styles.avatar} />
                            ) : (
                                <View style={styles.avatarPlaceholder}>
                                    <User size={40} color={COLORS.primary.navy} />
                                </View>
                            )}
                            {updating && <ActivityIndicator style={styles.absLoader} color="#FFF" />}
                            <View style={styles.badge}>
                                <Camera size={12} color="white" />
                            </View>
                        </View>
                    </TouchableOpacity>
                    
                    {isEditing ? (
                        <View style={styles.editBox}>
                            <TextInput 
                                style={styles.adminInput} 
                                value={newNickname} 
                                onChangeText={setNewNickname}
                                placeholder="Nickname"
                            />
                            <TextInput 
                                style={styles.adminInput} 
                                value={newUsername} 
                                onChangeText={setNewUsername}
                                placeholder="Username"
                            />
                            <View style={styles.editActions}>
                                <TouchableOpacity style={styles.cancelBtn} onPress={() => setIsEditing(false)}>
                                    <X color="#EF4444" size={20} />
                                </TouchableOpacity>
                                <TouchableOpacity style={styles.saveBtn} onPress={handleUpdateProfile}>
                                    <Check color="#FFF" size={20} />
                                </TouchableOpacity>
                            </View>
                        </View>
                    ) : (
                        <>
                            <Text style={styles.name}>{profile?.nickname || profile?.username}</Text>
                            <TouchableOpacity onPress={() => setIsEditing(true)}>
                                <Text style={styles.editLabel}>Edit Admin Profile</Text>
                            </TouchableOpacity>
                            <View style={styles.roleTag}>
                                <ShieldCheck size={12} color={COLORS.primary.yellow} style={{marginRight: 5}} />
                                <Text style={styles.roleText}>SYSTEM ADMINISTRATOR</Text>
                            </View>
                        </>
                    )}
                </View>

                {/* --- MENU SECTION --- */}
                <View style={styles.menuContainer}>
                    <Text style={styles.sectionTitle}>System Controls</Text>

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
    avatarContainer: { position: 'relative', marginBottom: 15 },
    avatar: { width: 100, height: 100, borderRadius: 35 },
    avatarPlaceholder: { width: 100, height: 100, borderRadius: 35, backgroundColor: '#E2E8F0', justifyContent: 'center', alignItems: 'center' },
    absLoader: { position: 'absolute', top: 35, left: 35, zIndex: 10 },
    badge: { position: 'absolute', bottom: -2, right: -2, backgroundColor: COLORS.primary.navy, padding: 6, borderRadius: 12, borderWidth: 3, borderColor: '#F8FAFC' },
    name: { fontSize: 22, fontWeight: '900', color: COLORS.primary.navy },
    editLabel: { fontSize: 13, color: '#64748B', fontWeight: '600', marginTop: 4, textDecorationLine: 'underline' },
    roleTag: { marginTop: 12, backgroundColor: COLORS.primary.navy, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, flexDirection: 'row', alignItems: 'center' },
    roleText: { color: COLORS.primary.yellow, fontSize: 10, fontWeight: '900', letterSpacing: 1 },
    
    // Edit Form Styles
    editBox: { width: '80%', marginTop: 10 },
    adminInput: { backgroundColor: '#FFF', padding: 10, borderRadius: 10, marginBottom: 8, borderWidth: 1, borderColor: '#E2E8F0', fontSize: 14, fontWeight: '600', color: COLORS.primary.navy, textAlign: 'center' },
    editActions: { flexDirection: 'row', justifyContent: 'center', gap: 15, marginTop: 5 },
    cancelBtn: { padding: 10, backgroundColor: '#FEE2E2', borderRadius: 10 },
    saveBtn: { padding: 10, backgroundColor: '#22C55E', borderRadius: 10 },

    menuContainer: { padding: 25 },
    sectionTitle: { fontSize: 12, fontWeight: '800', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 15 },
    menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
    highlightItem: { backgroundColor: '#F8FAFC', paddingHorizontal: 12, borderRadius: 16, marginHorizontal: -12, borderBottomWidth: 0, marginBottom: 10 },
    iconBox: { width: 42, height: 42, borderRadius: 12, backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
    menuTextContainer: { flex: 1 },
    menuText: { fontSize: 16, fontWeight: '700', color: COLORS.primary.navy },
    menuSubtext: { fontSize: 12, color: '#64748B', fontWeight: '500' },
    divider: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 20 },
    signOutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingVertical: 15, backgroundColor: '#FEF2F2', borderRadius: 16 },
    signOutText: { color: '#EF4444', fontSize: 16, fontWeight: '800' },
    versionText: { textAlign: 'center', color: '#CBD5E1', fontSize: 12, marginTop: 20, fontWeight: '600' }
});