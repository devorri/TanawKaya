import { signUpUser } from '@/lib/auth'; // Import our logic
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { Accessibility, ArrowRight, BadgeCheck, Camera, Ear, EyeOff, Lock, User } from 'lucide-react-native';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    ScrollView,
    StyleSheet,
    Text, TextInput, TouchableOpacity,
    View
} from 'react-native';

export default function Register() {
  const router = useRouter();
  
  // Form State
  const [loading, setLoading] = useState(false);
  const [avatar, setAvatar] = useState<string | null>(null);
  const [nickname, setNickname] = useState('');
  const [username, setUsername] = useState(''); // We'll use this as email for now (e.g. username@tanawkaya.com)
  const [password, setPassword] = useState('');
  const [selectedDisabilities, setSelectedDisabilities] = useState<string[]>([]);

  // Image Picker Logic
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      setAvatar(result.assets[0].uri);
    }
  };

  const toggleDisability = (id: string) => {
    setSelectedDisabilities(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleRegister = async () => {
    // 1. Basic Validation
    if (!username || !password || !nickname) {
      Alert.alert("Error", "Please fill in all required fields.");
      return;
    }

    setLoading(true);
    try {
      // Create a dummy email for Supabase Auth since we are using usernames
      const email = `${username.trim().toLowerCase()}@tanawkaya.com`;
      
      await signUpUser(email, password, {
        username: username.trim(),
        nickname: nickname.trim(),
        avatarUri: avatar,
        disabilities: selectedDisabilities
      });

      Alert.alert("Success", "Welcome to TanawKaya!", [
        { text: "Let's Go", onPress: () => router.replace('/(tabs)') }
      ]);
    } catch (error: any) {
      Alert.alert("Registration Failed", error.message);
    } finally {
      setLoading(false);
    }
  };

  const disabilityOptions = [
    { id: 'deaf', label: 'Deaf / Hard of Hearing', Icon: Ear },
    { id: 'blind', label: 'Low Vision / Blind', Icon: EyeOff },
    { id: 'motor', label: 'Motor Disability', Icon: Accessibility }
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>Join TanawKaya for an accessible art experience.</Text>
      </View>

      {/* Avatar Section */}
      <View style={styles.avatarSection}>
        <TouchableOpacity style={styles.avatarCircle} onPress={pickImage} disabled={loading}>
          {avatar ? (
            <Image source={{ uri: avatar }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Camera color="#5D3FD3" size={30} />
              <Text style={styles.avatarText}>Upload Photo</Text>
            </View>
          )}
          <View style={styles.editBadge}>
            <Text style={{ color: 'white', fontSize: 10 }}>+</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Inputs */}
      <View style={styles.form}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>What should we call you?</Text>
          <View style={styles.inputWrapper}>
            <BadgeCheck color="#666" size={20} />
            <TextInput 
              placeholder="Nickname (e.g. Juan)" 
              style={styles.input}
              value={nickname}
              onChangeText={setNickname}
              editable={!loading}
            />
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Account Credentials</Text>
          <View style={styles.inputWrapper}>
            <User color="#666" size={20} />
            <TextInput 
              placeholder="Username" 
              style={styles.input} 
              autoCapitalize="none"
              value={username}
              onChangeText={setUsername}
              editable={!loading}
            />
          </View>
          <View style={[styles.inputWrapper, { marginTop: 10 }]}>
            <Lock color="#666" size={20} />
            <TextInput 
              placeholder="Password" 
              style={styles.input} 
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              editable={!loading}
            />
          </View>
        </View>

        {/* Accessibility Selection */}
        <Text style={styles.label}>Personalize Accessibility</Text>
        <Text style={styles.subLabel}>This helps us show you the right guides.</Text>
        
        <View style={styles.grid}>
          {disabilityOptions.map((item) => {
            const isSelected = selectedDisabilities.includes(item.id);
            return (
              <TouchableOpacity 
                key={item.id}
                onPress={() => toggleDisability(item.id)}
                disabled={loading}
                style={[styles.optionCard, isSelected && styles.selectedCard]}
              >
                <View style={[styles.iconCircle, isSelected && styles.selectedIconCircle]}>
                  <item.Icon size={22} color={isSelected ? '#FFF' : '#5D3FD3'} />
                </View>
                <Text style={[styles.optionLabel, isSelected && styles.selectedLabel]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity 
          style={[styles.mainButton, loading && { opacity: 0.7 }]} 
          onPress={handleRegister}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <>
              <Text style={styles.mainButtonText}>Complete Registration</Text>
              <ArrowRight color="#FFF" size={20} />
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 20, alignSelf: 'center' }}>
          <Text style={{ color: '#666' }}>Already have an account? <Text style={{ color: '#5D3FD3', fontWeight: 'bold' }}>Login</Text></Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FE' },
  content: { padding: 30, paddingTop: 60, paddingBottom: 50 },
  header: { marginBottom: 30 },
  title: { fontSize: 32, fontWeight: '800', color: '#1A1A1A' },
  subtitle: { fontSize: 16, color: '#666', marginTop: 10 },
  avatarSection: { alignItems: 'center', marginBottom: 30 },
  avatarCircle: { width: 110, height: 110, borderRadius: 55, backgroundColor: '#FFF', elevation: 4, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#5D3FD3', borderStyle: 'dashed' },
  avatarImage: { width: 110, height: 110, borderRadius: 55 },
  avatarPlaceholder: { alignItems: 'center' },
  avatarText: { fontSize: 10, color: '#5D3FD3', fontWeight: 'bold', marginTop: 5 },
  editBadge: { position: 'absolute', bottom: 5, right: 5, backgroundColor: '#5D3FD3', width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#FFF' },
  form: {},
  inputGroup: { marginBottom: 25 },
  label: { fontSize: 16, fontWeight: '700', color: '#333', marginBottom: 10 },
  subLabel: { fontSize: 13, color: '#888', marginBottom: 15, marginTop: -8 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', paddingHorizontal: 15, height: 55, borderRadius: 16, elevation: 2, shadowColor: '#000', shadowOpacity: 0.05 },
  input: { flex: 1, marginLeft: 10, fontSize: 15 },
  grid: { gap: 10, marginBottom: 30 },
  optionCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', padding: 15, borderRadius: 16, borderWidth: 2, borderColor: 'transparent' },
  selectedCard: { borderColor: '#5D3FD3', backgroundColor: '#F0EFFF' },
  iconCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#F0EFFF', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  selectedIconCircle: { backgroundColor: '#5D3FD3' },
  optionLabel: { fontSize: 14, fontWeight: '600', color: '#666' },
  selectedLabel: { color: '#5D3FD3' },
  mainButton: { backgroundColor: '#5D3FD3', height: 60, borderRadius: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, elevation: 5 },
  mainButtonText: { color: '#FFF', fontSize: 18, fontWeight: '700' }
});