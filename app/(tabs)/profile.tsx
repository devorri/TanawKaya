import { ThemedText } from '@/components/themed-text';
import { supabase } from '@/lib/supabase';
import { decode } from 'base64-arraybuffer';
import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import {
    BadgeCheck,
    Camera,
    Check,
    ChevronRight,
    Eye,
    EyeOff,
    Info,
    KeyRound,
    Lock,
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
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

export default function ProfileScreen() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    
    const [profile, setProfile] = useState<{
        id: string;
        nickname: string;
        username: string;
        avatar_url: string | null;
        role: string;
    } | null>(null);

    const [newNickname, setNewNickname] = useState('');
    const [newUsername, setNewUsername] = useState('');
    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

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
            if (data) {
                setProfile(data);
                setNewNickname(data.nickname || '');
                setNewUsername(data.username || '');
            }
        }
    }

    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.5,
        });
        if (!result.canceled && profile) uploadAvatar(result.assets[0].uri);
    };

    const uploadAvatar = async (uri: string) => {
        setLoading(true);
        try {
            const base64 = await FileSystem.readAsStringAsync(uri, { encoding: 'base64' });
            const fileName = `${profile?.id}-${Date.now()}.jpg`;
            const { error: uploadError } = await supabase.storage
                .from('avatars')
                .upload(fileName, decode(base64), { contentType: 'image/jpeg', upsert: true });
            if (uploadError) throw uploadError;
            const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(fileName);
            const { error: updateError } = await supabase
                .from('profiles')
                .update({ avatar_url: publicUrl })
                .eq('id', profile?.id);
            if (updateError) throw updateError;
            setProfile(prev => prev ? { ...prev, avatar_url: publicUrl } : null);
            Alert.alert("Success", "Avatar updated!");
        } catch (error: any) {
            Alert.alert("Upload Error", error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateProfile = async () => {
        setLoading(true);
        try {
            const { error } = await supabase
                .from('profiles')
                .update({ nickname: newNickname, username: newUsername })
                .eq('id', profile?.id);
            if (error) throw error;
            setProfile(prev => prev ? { ...prev, nickname: newNickname, username: newUsername } : null);
            setIsEditing(false);
            Alert.alert("Success", "Profile updated!");
        } catch (error: any) {
            Alert.alert("Error", error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleChangePassword = async () => {
        if (newPassword !== confirmPassword) {
            Alert.alert("Error", "Passwords do not match!");
            return;
        }
        setLoading(true);
        try {
            const { error } = await supabase.auth.updateUser({ password: newPassword });
            if (error) throw error;
            Alert.alert("Success", "Password updated!");
            setIsChangingPassword(false);
            setNewPassword('');
            setConfirmPassword('');
        } catch (error: any) {
            Alert.alert("Update Failed", error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        Alert.alert("Sign Out", "Are you sure you want to leave?", [
            { text: "Stay", style: "cancel" },
            { 
                text: "Sign Out", 
                style: "destructive", 
                onPress: async () => {
                    await supabase.auth.signOut();
                    router.replace('/login');
                } 
            }
        ]);
    };

    return (
        <View style={styles.mainContainer}>
            <StatusBar barStyle="dark-content" />
            
            {/* --- 1. ENLARGED BRAND HEADER (MATCHES INDEX.TSX) --- */}
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.topHeader}>
                    <View style={styles.brandWrapper}>
                        <View style={styles.brandLogoContainer}>
                            <Image 
                                source={require('@/assets/images/logo.png')} 
                                style={styles.headerLogo} 
                                resizeMode="contain" 
                            />
                        </View>
                        <View style={styles.clippingFixContainer}>
                            <ThemedText style={styles.brandName}>
                                Inclu<ThemedText style={{color: '#D2042D'}}>siview</ThemedText>
                            </ThemedText>
                            <ThemedText style={styles.brandTag}>MEMBER PROFILE</ThemedText>
                        </View>
                    </View>
                    <TouchableOpacity 
                        style={[styles.settingsBtn, isEditing && {backgroundColor: '#FFF1F1'}]}
                        onPress={() => setIsEditing(!isEditing)}
                    >
                        {isEditing ? <X color="#D2042D" size={20} /> : <Settings color="#001F3F" size={20} />}
                    </TouchableOpacity>
                </View>
            </SafeAreaView>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollPadding}>
                
                {/* --- PROFILE HERO --- */}
                <View style={styles.profileHero}>
                    <TouchableOpacity onPress={pickImage} disabled={loading} style={styles.avatarContainer}>
                        <View style={styles.avatarWrapper}>
                            {profile?.avatar_url ? (
                                <Image source={{ uri: profile.avatar_url }} style={styles.avatar} />
                            ) : (
                                <View style={styles.avatarPlaceholder}>
                                    <User color="#CBD5E1" size={40} />
                                </View>
                            )}
                        </View>
                        <View style={styles.cameraBadge}>
                            <Camera color="#FFF" size={14} />
                        </View>
                        {loading && <ActivityIndicator style={styles.loader} color="#D2042D" />}
                    </TouchableOpacity>

                    {isEditing ? (
                        <View style={styles.editForm}>
                            <TextInput 
                                style={styles.input} 
                                value={newNickname} 
                                onChangeText={setNewNickname} 
                                placeholder="Display Name"
                                placeholderTextColor="#94A3B8"
                            />
                            <TextInput 
                                style={styles.input} 
                                value={newUsername} 
                                onChangeText={setNewUsername} 
                                placeholder="Username"
                                placeholderTextColor="#94A3B8"
                            />
                            <TouchableOpacity style={styles.saveBtn} onPress={handleUpdateProfile}>
                                <Check color="#FFF" size={18} strokeWidth={3} />
                                <Text style={styles.saveBtnText}>Save Profile</Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <View style={styles.infoCenter}>
                            <View style={styles.nameRow}>
                                <Text style={styles.nameText}>{profile?.nickname || 'Guest User'}</Text>
                                {profile?.role === 'admin' && <BadgeCheck color="#D2042D" size={22} fill="#FFF" />}
                            </View>
                            <Text style={styles.usernameText}>@{profile?.username || 'member'}</Text>
                        </View>
                    )}
                </View>

                {/* --- MENU SECTION --- */}
                <View style={styles.menuContainer}>
                    <Text style={styles.sectionLabel}>Account Management</Text>
                    
                    {!isChangingPassword ? (
                        <TouchableOpacity style={styles.menuItem} onPress={() => setIsChangingPassword(true)}>
                            <View style={[styles.iconBox, { backgroundColor: '#F8FAFC' }]}>
                                <Lock color="#001F3F" size={20} />
                            </View>
                            <Text style={styles.menuText}>Security & Password</Text>
                            <ChevronRight color="#CBD5E1" size={20} />
                        </TouchableOpacity>
                    ) : (
                        <View style={styles.passwordSection}>
                            <View style={styles.passwordHeader}>
                                <KeyRound color="#001F3F" size={18} />
                                <Text style={styles.passwordTitle}>Security Update</Text>
                                <TouchableOpacity onPress={() => setIsChangingPassword(false)}>
                                    <Text style={styles.cancelText}>Cancel</Text>
                                </TouchableOpacity>
                            </View>

                            <View style={styles.inputWrapper}>
                                <TextInput 
                                    style={styles.passwordInput}
                                    placeholder="New password"
                                    secureTextEntry={!showPassword}
                                    value={newPassword}
                                    onChangeText={setNewPassword}
                                    placeholderTextColor="#94A3B8"
                                />
                                <TouchableOpacity style={styles.eyeIcon} onPress={() => setShowPassword(!showPassword)}>
                                    {showPassword ? <EyeOff size={18} color="#94A3B8" /> : <Eye size={18} color="#94A3B8" />}
                                </TouchableOpacity>
                            </View>

                            <TextInput 
                                style={[styles.passwordInput, {marginTop: 10}]}
                                placeholder="Confirm password"
                                secureTextEntry={!showPassword}
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                                placeholderTextColor="#94A3B8"
                            />

                            <TouchableOpacity style={styles.applyBtn} onPress={handleChangePassword} disabled={loading}>
                                {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.applyBtnText}>Update Password</Text>}
                            </TouchableOpacity>
                        </View>
                    )}

                    {profile?.role === 'admin' && (
                        <TouchableOpacity 
                            style={styles.menuItem}
                            onPress={() => router.push('/admin/dashboard')}
                        >
                            <View style={[styles.iconBox, { backgroundColor: '#FFF1F1' }]}>
                                <ShieldCheck color="#D2042D" size={20} />
                            </View>
                            <Text style={styles.menuText}>Admin Dashboard</Text>
                            <ChevronRight color="#CBD5E1" size={20} />
                        </TouchableOpacity>
                    )}

                    <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/about-app')}>
                        <View style={[styles.iconBox, { backgroundColor: '#F8FAFC' }]}>
                            <Info color="#001F3F" size={20} />
                        </View>
                        <Text style={styles.menuText}>About the App</Text>
                        <ChevronRight color="#CBD5E1" size={20} />
                    </TouchableOpacity>

                    <View style={styles.divider} />

                    <TouchableOpacity style={styles.logoutItem} onPress={handleLogout}>
                        <View style={styles.logoutIconBox}>
                            <LogOut color="#D2042D" size={20} />
                        </View>
                        <Text style={styles.logoutText}>Sign Out</Text>
                    </TouchableOpacity>
                </View>

                <Text style={styles.versionText}>Version 1.0.0 • Museum Edition</Text>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    mainContainer: { flex: 1, backgroundColor: '#FAFAFB' },
    safeArea: { backgroundColor: '#FFF' },
    topHeader: {
        paddingHorizontal: 20,
        paddingVertical: 16, // Increased to match index.tsx
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    brandWrapper: { flexDirection: 'row', alignItems: 'center', gap: 14 },
    brandLogoContainer: { 
        width: 46, // Increased to match index.tsx
        height: 46, // Increased to match index.tsx
        borderRadius: 14, 
        backgroundColor: '#FFF', 
        justifyContent: 'center', 
        alignItems: 'center', 
        elevation: 3, 
        shadowColor: '#000', 
        shadowOpacity: 0.1, 
        shadowRadius: 4, 
        borderWidth: 1, 
        borderColor: '#F5F5F5' 
    },
    headerLogo: { width: '75%', height: '75%' },
    clippingFixContainer: { paddingTop: 4, overflow: 'visible' },
    brandName: { 
        fontSize: 26, // Increased to match index.tsx
        fontWeight: '900', 
        color: '#001F3F', 
        letterSpacing: -1, 
        lineHeight: 32 
    },
    brandTag: { 
        fontSize: 9, 
        fontWeight: '800', 
        color: '#AAA', 
        letterSpacing: 2, 
        marginTop: -2 
    },
    
    settingsBtn: { 
        width: 44, 
        height: 44, 
        borderRadius: 14, 
        backgroundColor: '#F8FAFC', 
        justifyContent: 'center', 
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#F1F5F9'
    },
    
    scrollPadding: { paddingBottom: 40, paddingHorizontal: 20 },
    profileHero: { alignItems: 'center', marginTop: 30, marginBottom: 30 },
    avatarContainer: { position: 'relative', marginBottom: 20 },
    avatarWrapper: { 
        width: 120, height: 120, borderRadius: 45, backgroundColor: '#FFF', 
        overflow: 'hidden', borderWidth: 1, borderColor: '#F1F5F9',
        justifyContent: 'center', alignItems: 'center',
        elevation: 4, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10
    },
    avatar: { width: '100%', height: '100%' },
    avatarPlaceholder: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    cameraBadge: { 
        position: 'absolute', bottom: 5, right: 5, backgroundColor: '#D2042D', 
        width: 32, height: 32, borderRadius: 12, justifyContent: 'center', 
        alignItems: 'center', borderWidth: 3, borderColor: '#FFF' 
    },
    loader: { position: 'absolute', top: '40%', alignSelf: 'center' },
    
    infoCenter: { alignItems: 'center' },
    nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    nameText: { fontSize: 28, fontWeight: '900', color: '#001F3F' },
    usernameText: { fontSize: 14, color: '#64748B', fontWeight: '600', marginTop: 2 },
    
    editForm: { width: '100%', alignItems: 'center' },
    input: { 
        width: '100%', backgroundColor: '#FFF', padding: 16, borderRadius: 18, 
        fontSize: 16, fontWeight: '700', color: '#1A1A1A', marginBottom: 12,
        borderWidth: 1, borderColor: '#F1F5F9'
    },
    saveBtn: { 
        flexDirection: 'row', backgroundColor: '#001F3F', paddingVertical: 14, 
        paddingHorizontal: 30, borderRadius: 18, alignItems: 'center', gap: 10,
        marginTop: 10
    },
    saveBtnText: { color: '#FFF', fontWeight: '800', fontSize: 16 },
    
    menuContainer: { marginTop: 10 },
    sectionLabel: { fontSize: 10, fontWeight: '900', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 15, marginLeft: 5 },
    menuItem: { 
        flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 24, 
        backgroundColor: '#FFF', marginBottom: 12, borderWidth: 1, borderColor: '#F1F5F9' 
    },
    iconBox: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
    menuText: { flex: 1, fontSize: 15, fontWeight: '700', color: '#1A1A1A' },
    divider: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 20 },
    
    logoutItem: { flexDirection: 'row', alignItems: 'center', padding: 10 },
    logoutIconBox: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#FFF1F1', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
    logoutText: { fontSize: 16, fontWeight: '800', color: '#D2042D' },
    
    passwordSection: { backgroundColor: '#FFF', padding: 20, borderRadius: 24, marginBottom: 15, borderWidth: 1, borderColor: '#F1F5F9' },
    passwordHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, gap: 10 },
    passwordTitle: { flex: 1, fontSize: 15, fontWeight: '900', color: '#001F3F' },
    cancelText: { fontSize: 13, fontWeight: '700', color: '#D2042D' },
    inputWrapper: { position: 'relative', justifyContent: 'center' },
    passwordInput: { backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#F1F5F9', borderRadius: 16, padding: 16, fontSize: 14, color: '#1A1A1A', fontWeight: '600' },
    eyeIcon: { position: 'absolute', right: 15 },
    applyBtn: { backgroundColor: '#D2042D', height: 56, borderRadius: 18, marginTop: 20, alignItems: 'center', justifyContent: 'center' },
    applyBtnText: { color: '#FFF', fontWeight: '900', fontSize: 16 },
    versionText: { textAlign: 'center', color: '#CBD5E1', fontSize: 11, fontWeight: '700', marginTop: 40, letterSpacing: 1 },
});