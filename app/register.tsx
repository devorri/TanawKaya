import { signUpUser } from '@/lib/auth';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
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
  const [avatar, setAvatar] = useState<string | null>(null);
  const [nickname, setNickname] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [birthdayText, setBirthdayText] = useState('');
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const placeholderColor = "rgba(210, 4, 45, 0.45)"; 

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });
    if (!result.canceled) setAvatar(result.assets[0].uri);
  };

  const onChangeDate = (event: any, selectedDate?: Date) => {
    setShowPicker(Platform.OS === 'ios');
    if (selectedDate) {
      setDate(selectedDate);
      setBirthdayText(selectedDate.toISOString().split('T')[0]);
    }
  };

  const handleRegister = async () => {
    if (!acceptedTerms) {
      Alert.alert("Terms Required", "Please accept the Terms & Conditions to continue.");
      return;
    }
    
    if (!username || !password || !nickname || !email || !birthdayText) {
      Alert.alert("Missing Fields", "Please fill in all details.");
      return;
    }
    
    setLoading(true);
    try {
      await signUpUser(email.trim(), password, {
        username: username.trim(),
        nickname: nickname.trim(),
        avatarUri: avatar,
        disabilities: [],
        birthday: birthdayText,
      });
      router.replace('/(tabs)');
    } catch (error: any) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptTerms = () => {
    setAcceptedTerms(true);
    setShowTermsModal(false);
  };

  const TermsModal = () => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={showTermsModal}
      onRequestClose={() => setShowTermsModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Terms & Conditions</Text>
            <TouchableOpacity onPress={() => setShowTermsModal(false)}>
              <Ionicons name="close" size={24} color="#D2042D" />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.termsContent} showsVerticalScrollIndicator={true}>
            <Text style={styles.termsSectionTitle}>Data Privacy Act Compliance</Text>
            <Text style={styles.termsText}>
              In compliance with Republic Act No. 10173, also known as the Data Privacy Act of 2012, Inclusiview Museum Platform hereby informs you of our data collection and usage practices.
            </Text>
            
            <Text style={styles.termsSectionTitle}>1. Data Collection</Text>
            <Text style={styles.termsText}>
              We collect the following personal information: nickname, username, email address, password, profile photo, and date of birth. This information is collected solely for the purpose of creating and managing your account on the Inclusiview platform.
            </Text>
            
            <Text style={styles.termsSectionTitle}>2. Data Security</Text>
            <Text style={styles.termsText}>
              Your personal data is stored securely using industry-standard encryption and security measures. We implement appropriate technical and organizational measures to protect your data against unauthorized access, alteration, disclosure, or destruction.
            </Text>
            
            <Text style={styles.termsSectionTitle}>3. Data Usage</Text>
            <Text style={styles.termsText}>
              Your personal information will be used exclusively for:
              • Account creation and authentication
              • Personalizing your museum experience
              • Improving our services and user interface
              • Communication regarding account-related matters
              
              We will not use your data for any other purposes without your explicit consent. Your data will not be sold, rented, or shared with third parties for marketing purposes.
            </Text>
            
            <Text style={styles.termsSectionTitle}>4. Data Retention</Text>
            <Text style={styles.termsText}>
              We retain your personal data only for as long as necessary to fulfill the purposes for which it was collected, or as required by law. You may request deletion of your account and associated data at any time through the app settings.
            </Text>
            
            <Text style={styles.termsSectionTitle}>5. Your Rights</Text>
            <Text style={styles.termsText}>
              Under the Data Privacy Act, you have the right to:
              • Access your personal data
              • Correct inaccurate data
              • Request deletion of your data
              • Object to data processing
              • Data portability
              
              To exercise these rights, please contact our Data Protection Officer at privacy@inclusiview.ph
            </Text>
            
            <Text style={styles.termsSectionTitle}>6. Age Requirement</Text>
            <Text style={styles.termsText}>
              By registering, you confirm that you are at least 13 years old. If you are under 18, you confirm that you have obtained parental consent to use this platform.
            </Text>
            
            <Text style={styles.termsSectionTitle}>7. Consent</Text>
            <Text style={styles.termsText}>
              By accepting these terms, you provide explicit consent for Inclusiview to collect, process, and store your personal data in accordance with the Data Privacy Act of 2012 and these Terms & Conditions.
            </Text>
            
            <Text style={styles.termsSectionTitle}>8. Updates to Terms</Text>
            <Text style={styles.termsText}>
              We may update these Terms & Conditions periodically. Continued use of the platform after changes constitutes acceptance of the updated terms.
            </Text>
            
            <Text style={styles.contactInfo}>
              For questions or concerns about data privacy, contact:
              Data Protection Officer
              Inclusiview Museum Platform
              privacy@inclusiview.ph
              +63 (2) 1234-5678
            </Text>
          </ScrollView>
          
          <View style={styles.modalFooter}>
            <TouchableOpacity 
              style={styles.termsButton}
              onPress={() => setShowTermsModal(false)}
            >
              <Text style={styles.termsButtonText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.termsButton, styles.acceptButton]}
              onPress={handleAcceptTerms}
            >
              <Text style={[styles.termsButtonText, { color: '#FFF' }]}>Accept & Continue</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  return (
    <LinearGradient 
      colors={['#FFFFFF', '#FFFFFF', '#D2042D']} 
      locations={[0, 0.5, 1.0]} 
      style={{ flex: 1 }}
    >
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <StatusBar barStyle="dark-content" />
        
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#D2042D" />
        </TouchableOpacity>

        <View style={styles.header}>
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
          <Text style={styles.subtitle}>MUSEUM FOR ALL</Text>
        </View>

        <View style={styles.avatarSection}>
          <TouchableOpacity style={styles.avatarCircle} onPress={pickImage}>
            {avatar ? (
              <Image source={{ uri: avatar }} style={styles.avatarImage} />
            ) : (
              <View style={{ alignItems: 'center' }}>
                <Ionicons name="camera" color="#D2042D" size={32} />
                <Text style={{ fontSize: 10, color: '#D2042D', fontWeight: '700' }}>PHOTO</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.form}>
          <View style={styles.inputWrapper}>
            <Ionicons name="happy-outline" size={20} color="#D2042D" style={styles.icon} />
            <TextInput 
              placeholder="Nickname" 
              placeholderTextColor={placeholderColor}
              style={styles.input} 
              value={nickname} 
              onChangeText={setNickname} 
            />
          </View>

          <View style={styles.inputWrapper}>
            <Ionicons name="person-outline" size={20} color="#D2042D" style={styles.icon} />
            <TextInput 
              placeholder="Username" 
              placeholderTextColor={placeholderColor}
              style={styles.input} 
              value={username} 
              onChangeText={setUsername} 
              autoCapitalize="none" 
            />
          </View>

          <View style={styles.inputWrapper}>
            <Ionicons name="mail-outline" size={20} color="#D2042D" style={styles.icon} />
            <TextInput 
              placeholder="Email" 
              placeholderTextColor={placeholderColor}
              style={styles.input} 
              value={email} 
              onChangeText={setEmail} 
              autoCapitalize="none" 
              keyboardType="email-address"
            />
          </View>

          <View style={styles.inputWrapper}>
            <Ionicons name="lock-closed-outline" size={20} color="#D2042D" style={styles.icon} />
            <TextInput 
              placeholder="Password" 
              placeholderTextColor={placeholderColor}
              style={styles.input} 
              secureTextEntry 
              value={password} 
              onChangeText={setPassword} 
            />
          </View>
          
          <TouchableOpacity style={styles.inputWrapper} onPress={() => setShowPicker(true)}>
            <Ionicons name="calendar-outline" size={20} color="#D2042D" style={styles.icon} />
            <Text style={[styles.input, !birthdayText && { color: placeholderColor }]}>
              {birthdayText || "Birthday (YYYY-MM-DD)"}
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

          {/* Terms & Conditions Checkbox */}
          <View style={styles.termsContainer}>
            <TouchableOpacity 
              style={styles.checkbox} 
              onPress={() => setAcceptedTerms(!acceptedTerms)}
            >
              {acceptedTerms ? (
                <Ionicons name="checkbox" size={24} color="#D2042D" />
              ) : (
                <Ionicons name="square-outline" size={24} color="#D2042D" />
              )}
            </TouchableOpacity>
            <View style={styles.termsTextContainer}>
              <Text style={styles.termsLabel}>
                I agree to the{' '}
                <Text 
                  style={styles.termsLink}
                  onPress={() => setShowTermsModal(true)}
                >
                  Terms & Conditions
                </Text>
                {' '}including the Data Privacy Act provisions
              </Text>
            </View>
          </View>

          <TouchableOpacity 
            style={[styles.mainButton, (!acceptedTerms || loading) && { opacity: 0.5 }]} 
            onPress={handleRegister} 
            disabled={!acceptedTerms || loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.mainButtonText}>Create Account</Text>
            )}
          </TouchableOpacity>
        </View>

        <TermsModal />
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 32, paddingTop: 60, paddingBottom: 60 },
  backButton: { 
    width: 45, 
    height: 45, 
    borderRadius: 15, 
    backgroundColor: '#FFF', 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginBottom: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10
  },
  header: { alignItems: 'center', marginBottom: 30 },
  logoBadge: {
    width: 90, 
    height: 90, 
    borderRadius: 25, 
    backgroundColor: '#ffffff',
    justifyContent: 'center', 
    alignItems: 'center', 
    elevation: 8, 
    shadowColor: '#000', 
    shadowOpacity: 0.1, 
    shadowRadius: 10,
    borderWidth: 1, 
    borderColor: '#f0f0f0',
  },
  logoImage: { width: '80%', height: '80%' },
  brandName: { fontSize: 28, fontWeight: '900', color: '#D2042D', marginTop: 15 },
  subtitle: { fontSize: 11, color: '#888', fontWeight: '800', letterSpacing: 2, marginTop: 4, textTransform: 'uppercase' },
  avatarSection: { alignItems: 'center', marginBottom: 25 },
  avatarCircle: { 
    width: 90, 
    height: 90, 
    borderRadius: 45, 
    backgroundColor: '#FFF', 
    justifyContent: 'center', 
    alignItems: 'center', 
    borderWidth: 1, 
    borderColor: '#EEE',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  avatarImage: { width: 90, height: 90, borderRadius: 45 },
  form: { width: '100%' },
  inputWrapper: { 
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF', 
    borderRadius: 16, 
    marginBottom: 12, 
    paddingHorizontal: 18, 
    height: 60, 
    borderWidth: 1, 
    borderColor: '#EEE',
  },
  icon: { marginRight: 10 },
  input: { 
    flex: 1,
    fontSize: 16, 
    color: '#D2042D',
    fontWeight: '600'
  },
  mainButton: { 
    backgroundColor: '#D2042D', 
    height: 60, 
    borderRadius: 16, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginTop: 10,
    elevation: 4,
  },
  mainButtonText: { color: '#FFF', fontSize: 18, fontWeight: '800' },
  // Terms & Conditions Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    width: '100%',
    maxHeight: '80%',
    overflow: 'hidden',
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
    backgroundColor: '#F9F9F9',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#D2042D',
  },
  termsContent: {
    padding: 20,
    maxHeight: '70%',
  },
  termsSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#D2042D',
    marginTop: 15,
    marginBottom: 8,
  },
  termsText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#555',
    marginBottom: 12,
  },
  contactInfo: {
    fontSize: 12,
    color: '#777',
    fontStyle: 'italic',
    marginTop: 20,
    marginBottom: 10,
    lineHeight: 18,
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#EEE',
    backgroundColor: '#F9F9F9',
  },
  termsButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D2042D',
    backgroundColor: '#FFF',
    minWidth: 120,
    alignItems: 'center',
  },
  acceptButton: {
    backgroundColor: '#D2042D',
  },
  termsButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#D2042D',
  },
  // Terms Checkbox Styles
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 20,
    marginBottom: 10,
    paddingHorizontal: 5,
  },
  checkbox: {
    marginRight: 10,
    marginTop: 2,
  },
  termsTextContainer: {
    flex: 1,
  },
  termsLabel: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
  },
  termsLink: {
    color: '#D2042D',
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
});