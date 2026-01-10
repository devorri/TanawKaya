import { COLORS } from '@/constants/Colors';
import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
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
            // 1. Authenticate via Supabase Auth
            const { data: { user }, error: authError } = await supabase.auth.signInWithPassword({
                email: email.trim().toLowerCase(),
                password: password,
            });

            if (authError) throw authError;

            if (user) {
                // 2. Fetch the user's role from the public.profiles table
                const { data: profile, error: profileError } = await supabase
                    .from('profiles')
                    .select('role')
                    .eq('id', user.id)
                    .single();

                if (profileError) {
                    console.error("Profile fetch error:", profileError);
                    // Fallback to tabs if profile fetch fails
                    router.replace('/(tabs)');
                    return;
                }

                // 3. Conditional Routing based on Database Role
                if (profile?.role === 'admin') {
                    // Route to Admin Dashboard
                    router.replace('/admin/dashboard');
                } else {
                    // Route to Visitor Tabs
                    router.replace('/(tabs)');
                }
            }
        } catch (error: any) {
            Alert.alert("Access Denied", error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <StatusBar barStyle="light-content" />

            {/* Visual Dot Grid Background */}
            <View style={styles.dotGrid} />

            <View style={styles.inner}>
                {/* Header Section */}
                <View style={styles.header}>
                    <View style={styles.logoBadge}>
                        <Text style={styles.logoEmoji}>🤟</Text>
                    </View>
                    <Text style={styles.brandName}>
                        Inclu<Text style={{ color: COLORS.primary.yellow }}>.Siview</Text>
                    </Text>
                    <Text style={styles.brandTagline}>MUSEUM FOR ALL</Text>
                </View>

                {/* Login Form */}
                <View style={styles.form}>
                    <Text style={styles.inputLabel}>Email Address</Text>
                    <View style={styles.inputWrapper}>
                        <Ionicons name="mail-outline" color={COLORS.primary.navy} size={20} style={styles.inputIcon} />
                        <TextInput
                            placeholder="Enter your email"
                            placeholderTextColor="rgba(28, 43, 72, 0.4)"
                            style={styles.input}
                            value={email}
                            onChangeText={setEmail}
                            autoCapitalize="none"
                            keyboardType="email-address"
                            editable={!loading}
                        />
                    </View>

                    <Text style={styles.inputLabel}>Password</Text>
                    <View style={styles.inputWrapper}>
                        <Ionicons name="lock-closed-outline" color={COLORS.primary.navy} size={20} style={styles.inputIcon} />
                        <TextInput
                            placeholder="••••••••"
                            placeholderTextColor="rgba(28, 43, 72, 0.4)"
                            style={styles.input}
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                            editable={!loading}
                        />
                    </View>

                    <TouchableOpacity
                        style={[styles.loginButton, loading && { opacity: 0.8 }]}
                        onPress={handleLogin}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color={COLORS.primary.navy} />
                        ) : (
                            <Text style={styles.loginButtonText}>Sign In</Text>
                        )}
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
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.primary.navy
    },
    dotGrid: {
        ...StyleSheet.absoluteFillObject,
        opacity: 0.05,
    },
    inner: {
        flex: 1,
        justifyContent: 'center',
        paddingHorizontal: 32
    },
    header: {
        alignItems: 'center',
        marginBottom: 48
    },
    logoBadge: {
        width: 90,
        height: 90,
        borderRadius: 28,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
        transform: [{ rotate: '-10deg' }],
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 15,
        elevation: 8,
    },
    logoEmoji: {
        fontSize: 40,
    },
    brandName: {
        fontSize: 36,
        fontWeight: '900',
        color: '#FFFFFF',
        marginTop: 24,
        letterSpacing: -1.5
    },
    brandTagline: {
        fontSize: 12,
        color: COLORS.primary.yellow,
        marginTop: 6,
        fontWeight: '800',
        letterSpacing: 2,
        textTransform: 'uppercase'
    },
    form: {
        width: '100%'
    },
    inputLabel: {
        fontSize: 11,
        fontWeight: '800',
        color: 'rgba(255,255,255,0.6)',
        marginBottom: 8,
        textTransform: 'uppercase',
        letterSpacing: 1
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 18,
        marginBottom: 20,
        paddingHorizontal: 20,
        height: 64,
    },
    inputIcon: {
        marginRight: 12
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: COLORS.primary.navy,
        fontWeight: '700'
    },
    loginButton: {
        backgroundColor: COLORS.primary.yellow,
        height: 64,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
        elevation: 5,
        shadowColor: COLORS.primary.yellow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    loginButtonText: {
        color: COLORS.primary.navy,
        fontSize: 18,
        fontWeight: '900'
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 32
    },
    footerText: {
        color: 'rgba(255,255,255,0.5)',
        fontSize: 15,
        fontWeight: '600'
    },
    linkText: {
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: '800',
        textDecorationLine: 'underline'
    },
});