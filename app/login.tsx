import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    KeyboardAvoidingView,
    Platform,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

export default function Login() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert("Missing Info", "Please enter your email and password.");
            return;
        }
        setLoading(true);
        try {
            const { data: { user }, error: authError } = await supabase.auth.signInWithPassword({
                email: email.trim().toLowerCase(),
                password: password,
            });
            if (authError) throw authError;
            if (user) {
                const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
                router.replace(profile?.role === 'admin' ? '/admin/dashboard' : '/(tabs)');
            }
        } catch (error: any) {
            Alert.alert("Access Denied", error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <LinearGradient 
            colors={['#FFFFFF', '#FFFFFF', '#D2042D']} 
            locations={[0, 0.5, 1.0]} 
            style={styles.container}
        >
            <KeyboardAvoidingView 
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
                style={{ flex: 1 }}
            >
                <StatusBar barStyle="dark-content" />
                <View style={styles.inner}>
                    <View style={styles.header}>
                        {/* CLEAN & CENTERED LOGO BADGE */}
                        <View style={styles.logoBadge}>
                            <Image 
                                source={require('@/assets/images/logo.png')} 
                                style={styles.logoImage}
                                resizeMode="contain"
                            />
                        </View>
                        
                        <Text style={styles.brandName}>
                            Inclu<Text style={{ color: '#D2042D' }}>siview</Text>
                        </Text>
                        <Text style={styles.brandTagline}>MUSEUM FOR ALL</Text>
                    </View>

                    <View style={styles.form}>
                        <Text style={styles.inputLabel}>Email Address</Text>
                        <View style={styles.inputWrapper}>
                            <Ionicons name="mail-outline" color="#D2042D" size={20} />
                            <TextInput
                                placeholder="Enter your email"
                                placeholderTextColor="rgba(210, 4, 45, 0.45)" 
                                style={styles.input}
                                value={email}
                                onChangeText={setEmail}
                                autoCapitalize="none"
                            />
                        </View>

                        <Text style={styles.inputLabel}>Password</Text>
                        <View style={styles.inputWrapper}>
                            <Ionicons name="lock-closed-outline" color="#D2042D" size={20} />
                            <TextInput
                                placeholder="••••••••"
                                placeholderTextColor="rgba(210, 4, 45, 0.45)"
                                style={styles.input}
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry
                            />
                        </View>

                        <TouchableOpacity style={styles.loginButton} onPress={handleLogin} disabled={loading}>
                            {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.loginButtonText}>Sign In</Text>}
                        </TouchableOpacity>

                        <View style={styles.footer}>
                            <Text style={styles.footerText}>New to the museum? </Text>
                            <TouchableOpacity onPress={() => router.push('/register')}>
                                <Text style={styles.linkText}>Create Account</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    inner: { flex: 1, justifyContent: 'center', paddingHorizontal: 32 },
    header: { alignItems: 'center', marginBottom: 40 },
    logoBadge: {
        width: 110, 
        height: 110, 
        borderRadius: 30, 
        backgroundColor: '#ffffff',
        justifyContent: 'center', 
        alignItems: 'center', 
        // No more transform/tilt!
        elevation: 10, 
        shadowColor: '#000', 
        shadowOpacity: 0.15, 
        shadowRadius: 15,
        borderWidth: 1, 
        borderColor: '#f0f0f0',
    },
    logoImage: {
        width: '85%',
        height: '85%',
    },
    brandName: { fontSize: 34, fontWeight: '900', color: '#D2042D', marginTop: 20 },
    brandTagline: { fontSize: 11, color: '#888', fontWeight: '800', letterSpacing: 2, marginTop: 4 },
    form: { width: '100%' },
    inputLabel: { fontSize: 11, fontWeight: '800', color: '#666', marginBottom: 8, textTransform: 'uppercase' },
    inputWrapper: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        backgroundColor: '#FFF', 
        borderRadius: 16, 
        marginBottom: 18, 
        paddingHorizontal: 18, 
        height: 60, 
        borderWidth: 1, 
        borderColor: '#EEE',
    },
    input: { flex: 1, fontSize: 16, color: '#D2042D', marginLeft: 10, fontWeight: '600' },
    loginButton: { 
        backgroundColor: '#D2042D', 
        height: 60, 
        borderRadius: 16, 
        justifyContent: 'center', 
        alignItems: 'center', 
        marginTop: 10,
    },
    loginButtonText: { color: '#FFF', fontSize: 18, fontWeight: '800' },
    footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
    footerText: { color: '#ffffff', fontSize: 14, fontWeight: '500' },
    linkText: { color: '#D2042D', fontSize: 14, fontWeight: '800', textDecorationLine: 'underline' },
});