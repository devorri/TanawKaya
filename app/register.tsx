import { COLORS } from '@/constants/Colors';
import { signUpUser } from '@/lib/auth';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

export default function Register() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  
  // --- Form State ---
  const [avatar, setAvatar] = useState<string | null>(null);
  const [nickname, setNickname] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedDisabilities, setSelectedDisabilities] = useState<string[]>([]);
  
  // --- Date Picker State ---
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [birthdayText, setBirthdayText] = useState(''); // Formatted for DB (YYYY-MM-DD)

  // Function to pick avatar image
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });
    if (!result.canceled) setAvatar(result.assets[0].uri);
  };

  // Function to handle Date change
  const onChangeDate = (event: any, selectedDate?: Date) => {
    setShowPicker(Platform.OS === 'ios'); // iOS stays open, Android closes
    if (selectedDate) {
      setDate(selectedDate);
      // Formats date to YYYY-MM-DD
      const year = selectedDate.getFullYear();
      const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
      const day = String(selectedDate.getDate()).padStart(2, '0');
      setBirthdayText(`${year}-${month}-${day}`);
    }
  };

  const toggleDisability = (id: string) => {
    setSelectedDisabilities(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleRegister = async () => {
    // Validation
    if (!username || !password || !nickname || !email || !birthdayText) {
      Alert.alert("Missing Fields", "Please fill in all details, including your birthday.");
      return;
    }

    setLoading(true);
    try {
      await signUpUser(email.trim(), password, {
        username: username.trim(),
        nickname: nickname.trim(),
        avatarUri: avatar,
        disabilities: selectedDisabilities,
        birthday: birthdayText, // Sent as YYYY-MM-DD string
      });

      Alert.alert("Welcome!", "Account created successfully.", [
        { text: "Let's Explore", onPress: () => router.replace('/(tabs)') }
      ]);
    } catch (error: any) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  const disabilityOptions = [
    { id: 'blind', label: 'Low Vision / Blind', icon: 'eye-off-outline' },
    { id: 'deaf', label: 'Deaf / Hard of Hearing', icon: 'ear-outline' },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <StatusBar barStyle="light-content" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.primary.white} />
        </TouchableOpacity>
        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>Join the inclusive museum experience</Text>
      </View>

      {/* Avatar Section */}
      <View style={styles.avatarSection}>
        <TouchableOpacity style={styles.avatarCircle} onPress={pickImage} disabled={loading}>
          {avatar ? (
            <Image source={{ uri: avatar }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Ionicons name="camera" color={COLORS.primary.navy} size={32} />
              <Text style={styles.avatarText}>ADD PHOTO</Text>
            </View>
          )}
          <View style={styles.editBadge}>
            <Ionicons name="add" size={16} color={COLORS.primary.white} />
          </View>
        </TouchableOpacity>
      </View>

      {/* Form Section */}
      <View style={styles.form}>
        <Text style={styles.label}>Nickname</Text>
        <View style={styles.inputWrapper}>
          <Ionicons name="happy-outline" color={COLORS.primary.navy} size={20} />
          <TextInput 
            placeholder="What should we call you?" 
            placeholderTextColor={COLORS.text.tertiary}
            style={styles.input}
            value={nickname}
            onChangeText={setNickname}
          />
        </View>

        <Text style={styles.label}>Account Details</Text>
        <View style={styles.inputWrapper}>
          <Ionicons name="person-outline" color={COLORS.primary.navy} size={20} />
          <TextInput 
            placeholder="Username" 
            placeholderTextColor={COLORS.text.tertiary}
            style={styles.input} 
            autoCapitalize="none"
            value={username}
            onChangeText={setUsername}
          />
        </View>

        <View style={styles.inputWrapper}>
          <Ionicons name="mail-outline" color={COLORS.primary.navy} size={20} />
          <TextInput 
            placeholder="Email Address" 
            placeholderTextColor={COLORS.text.tertiary}
            style={styles.input} 
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
        </View>

        <View style={styles.inputWrapper}>
          <Ionicons name="lock-closed-outline" color={COLORS.primary.navy} size={20} />
          <TextInput 
            placeholder="Password" 
            placeholderTextColor={COLORS.text.tertiary}
            style={styles.input} 
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
        </View>

        {/* Birthday Picker Button */}
        <Text style={styles.label}>Personal Info</Text>
        <TouchableOpacity 
          style={styles.inputWrapper} 
          onPress={() => setShowPicker(true)}
        >
          <Ionicons name="calendar-outline" color={COLORS.primary.navy} size={20} />
          <Text style={[styles.input, !birthdayText && { color: COLORS.text.tertiary }]}>
            {birthdayText || "Select Birthday"}
          </Text>
        </TouchableOpacity>

        {showPicker && (
          <DateTimePicker
            value={date}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={onChangeDate}
            maximumDate={new Date()}
          />
        )}

        <Text style={styles.label}>Personalize Experience</Text>
        <View style={styles.grid}>
          {disabilityOptions.map((item) => {
            const isSelected = selectedDisabilities.includes(item.id);
            return (
              <TouchableOpacity 
                key={item.id}
                onPress={() => toggleDisability(item.id)}
                style={[styles.optionCard, isSelected && styles.selectedCard]}
              >
                <View style={[styles.iconCircle, isSelected && styles.selectedIconCircle]}>
                  <Ionicons 
                    name={item.icon as any} 
                    size={22} 
                    color={isSelected ? COLORS.primary.white : COLORS.primary.navy} 
                  />
                </View>
                <Text style={[styles.optionLabel, isSelected && styles.selectedLabel]}>{item.label}</Text>
                {isSelected && <Ionicons name="checkmark-circle" size={20} color={COLORS.primary.yellow} />}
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
            <ActivityIndicator color={COLORS.primary.navy} />
          ) : (
            <Text style={styles.mainButtonText}>Complete Registration</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.primary.navy },
  content: { padding: 24, paddingTop: 60, paddingBottom: 60 },
  header: { marginBottom: 32 },
  backButton: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.1)', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 32, fontWeight: '900', color: COLORS.primary.white, letterSpacing: -1 },
  subtitle: { fontSize: 16, color: 'rgba(255,255,255,0.6)', marginTop: 6, fontWeight: '500' },
  avatarSection: { alignItems: 'center', marginBottom: 32 },
  avatarCircle: { width: 110, height: 110, borderRadius: 35, backgroundColor: COLORS.primary.white, justifyContent: 'center', alignItems: 'center', elevation: 5, transform: [{ rotate: '-5deg' }] },
  avatarImage: { width: 110, height: 110, borderRadius: 35 },
  avatarPlaceholder: { alignItems: 'center' },
  avatarText: { fontSize: 10, color: COLORS.primary.navy, fontWeight: '900', marginTop: 4 },
  editBadge: { position: 'absolute', bottom: -5, right: -5, backgroundColor: COLORS.primary.yellow, width: 28, height: 28, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: COLORS.primary.navy },
  form: {},
  label: { fontSize: 12, fontWeight: '800', color: 'rgba(255,255,255,0.7)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1, marginLeft: 4 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.primary.white, paddingHorizontal: 20, height: 60, borderRadius: 18, marginBottom: 16 },
  input: { flex: 1, marginLeft: 12, fontSize: 16, color: COLORS.primary.navy, fontWeight: '600', textAlignVertical: 'center' },
  grid: { gap: 12, marginBottom: 32 },
  optionCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)', padding: 16, borderRadius: 18, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.1)' },
  selectedCard: { borderColor: COLORS.primary.yellow, backgroundColor: 'rgba(255,223,0,0.05)' },
  iconCircle: { width: 44, height: 44, borderRadius: 14, backgroundColor: COLORS.primary.white, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  selectedIconCircle: { backgroundColor: COLORS.primary.navy, borderWidth: 1, borderColor: COLORS.primary.yellow },
  optionLabel: { flex: 1, fontSize: 15, fontWeight: '700', color: 'rgba(255,255,255,0.7)' },
  selectedLabel: { color: COLORS.primary.yellow },
  mainButton: { backgroundColor: COLORS.primary.yellow, height: 64, borderRadius: 20, justifyContent: 'center', alignItems: 'center', elevation: 8 },
  mainButtonText: { color: COLORS.primary.navy, fontSize: 18, fontWeight: '900' }
});