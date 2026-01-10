import { COLORS } from '@/constants/Colors';
import { supabase } from '@/lib/supabase';
import { decode } from 'base64-arraybuffer';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import {
  Calendar,
  CheckCircle2,
  FileAudio,
  Palette,
  QrCode,
  RefreshCcw,
  Trash2,
  UploadCloud,
  User,
  Video,
  XCircle
} from 'lucide-react-native';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

const CATEGORIES = ['Paintings', 'Sculptures', 'Historical', 'Digital'];
const PLACEHOLDER_COLOR = "#64748B"; // Dark gray for visibility

export default function CreateArt() {
  const router = useRouter();
  const navigation = useNavigation();
  const { id } = useLocalSearchParams();
  const isEditing = !!id;

  const [loading, setLoading] = useState(false);
  const [generatedQr, setGeneratedQr] = useState<string | null>(null);

  // --- FORM STATE ---
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [year, setYear] = useState('');
  const [category, setCategory] = useState('Paintings');
  const [description, setDescription] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [audioUri, setAudioUri] = useState<string | null>(null);
  const [videoUri, setVideoUri] = useState<string | null>(null);

  // --- RESET LOGIC ---
  const clearForm = useCallback(() => {
    setTitle('');
    setArtist('');
    setYear('');
    setCategory('Paintings');
    setDescription('');
    setImageUri(null);
    setAudioUri(null);
    setVideoUri(null);
    setGeneratedQr(null);
  }, []);

  const handleCancelEdit = () => {
    clearForm();
    router.setParams({ id: '' }); // Properly clear the ID from the route
  };

  // --- DATA LOADING ---
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      if (id) {
        loadArtworkForEdit();
      } else {
        clearForm();
      }
    });
    return unsubscribe;
  }, [navigation, id, clearForm]);

  const loadArtworkForEdit = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('artworks')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;

      if (data) {
        setTitle(data.title);
        setArtist(data.artist);
        setYear(data.date_text || '');
        setCategory(data.category || 'Paintings');
        const plainText = data.description_blocks?.map((b: any) => b.content).join('\n\n') || '';
        setDescription(plainText);
        setImageUri(data.image_urls?.[0] || null);
        setAudio_url: setAudioUri(data.audio_url || null);
        setVideoUri(data.video_url || null);
      }
    } catch (e: any) {
      Alert.alert("Error", "Could not load artwork data.");
    } finally {
      setLoading(false);
    }
  };

  // --- MEDIA PICKING ---
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') return Alert.alert("Error", "Permission needed.");
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
    });
    if (!result.canceled) setImageUri(result.assets[0].uri);
  };

  const pickVideo = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') return Alert.alert("Error", "Permission needed.");
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled) setVideoUri(result.assets[0].uri);
  };

  const pickAudio = async () => {
    const result = await DocumentPicker.getDocumentAsync({ type: 'audio/*' });
    if (!result.canceled) setAudioUri(result.assets[0].uri);
  };

  // --- STORAGE UPLOAD ---
  const uploadToStorage = async (uri: string, bucket: string) => {
    if (uri.startsWith('http')) return uri;
    try {
      const ext = uri.split('.').pop();
      const fileName = `${Date.now()}.${ext}`;
      const base64 = await FileSystem.readAsStringAsync(uri, { encoding: 'base64' });
      const { error } = await supabase.storage.from(bucket).upload(fileName, decode(base64), { 
          contentType: bucket === 'art-images' ? 'image/jpeg' : 'application/octet-stream',
          upsert: true 
      });
      if (error) throw error;
      const { data: { publicUrl } } = supabase.storage.from(bucket).getPublicUrl(fileName);
      return publicUrl;
    } catch (err: any) {
      throw new Error(`Upload to "${bucket}" failed: ${err.message}`);
    }
  };

  // --- SAVE ACTION ---
  const handleSave = async () => {
    if (!title || !imageUri || !artist) {
      Alert.alert("Missing Info", "Title, Artist, and Photo are mandatory.");
      return;
    }

    setLoading(true);
    try {
      const imageUrl = await uploadToStorage(imageUri, 'art-images');
      const audioUrl = audioUri ? await uploadToStorage(audioUri, 'art-audio') : '';
      const videoUrl = videoUri ? await uploadToStorage(videoUri, 'art-video') : '';

      const descriptionBlocks = description
        .split(/\n+/)
        .filter(para => para.trim().length > 0)
        .map(para => ({ type: 'text', content: para.trim() }));

      const payload = {
        title, 
        artist, 
        date_text: year,
        category,
        description_blocks: descriptionBlocks, 
        image_urls: [imageUrl], 
        audio_url: audioUrl,
        video_url: videoUrl,
      };

      if (isEditing) {
        const { error } = await supabase.from('artworks').update(payload).eq('id', id);
        if (error) throw error;
        Alert.alert("Success", "Masterpiece updated!");
        router.replace('/admin/qr-manager'); 
      } else {
        const { data, error } = await supabase.from('artworks').insert([{ 
            ...payload, 
            qr_code_data: `tanaw-${Date.now()}` 
        }]).select().single();
        if (error) throw error;
        const qrUrl = `https://quickchart.io/qr?text=${data.qr_code_data}&size=300&dark=1C2B48`;
        setGeneratedQr(qrUrl);
      }
    } catch (e: any) {
      Alert.alert("Operation Failed", e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{flex: 1, backgroundColor: '#FFF'}}>
      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        
        {generatedQr ? (
          <View style={styles.qrCard}>
             <View style={styles.qrWrapper}>
               <Image source={{ uri: generatedQr }} style={styles.qrImage} />
             </View>
             <Text style={styles.qrTitle}>{title}</Text>
             <Text style={styles.qrSub}>Published Successfully</Text>
             <TouchableOpacity style={styles.resetBtn} onPress={handleCancelEdit}>
               <Text style={styles.resetBtnText}>Add Another Artwork</Text>
             </TouchableOpacity>
          </View>
        ) : (
          <>
            <View style={styles.headerRow}>
               <Text style={styles.headerTitle}>{isEditing ? "Edit Artwork" : "Curate Masterpiece"}</Text>
               <TouchableOpacity onPress={isEditing ? handleCancelEdit : clearForm} style={styles.iconCircle}>
                  {isEditing ? <XCircle color="#EF4444" size={24} /> : <RefreshCcw color={COLORS.primary.navy} size={20} />}
               </TouchableOpacity>
            </View>

            {isEditing && (
              <TouchableOpacity style={styles.cancelEditBanner} onPress={handleCancelEdit}>
                <Text style={styles.cancelEditText}>Editing Mode Active • Tap to Cancel</Text>
              </TouchableOpacity>
            )}
            
            <TouchableOpacity 
              style={[styles.imageUpload, imageUri && styles.imageActive]} 
              onPress={pickImage}
              activeOpacity={0.7}
            >
              {imageUri ? (
                <Image source={{ uri: imageUri }} style={styles.previewImage} />
              ) : (
                <View style={styles.uploadPlaceholder}>
                  <UploadCloud color={COLORS.primary.navy} size={40} strokeWidth={1.5} />
                  <Text style={styles.uploadText}>Artwork Main Photo</Text>
                </View>
              )}
            </TouchableOpacity>

            <View style={styles.inputSection}>
              {/* Title Input */}
              <View style={[styles.inputGroup, isEditing && styles.editInputGroup]}>
                <Palette size={20} color={isEditing ? '#0EA5E9' : COLORS.primary.navy} />
                <TextInput 
                  placeholder="Title" 
                  placeholderTextColor={PLACEHOLDER_COLOR}
                  style={styles.input} 
                  value={title} 
                  onChangeText={setTitle} 
                />
              </View>
              
              {/* Artist Input */}
              <View style={[styles.inputGroup, isEditing && styles.editInputGroup]}>
                <User size={20} color={isEditing ? '#0EA5E9' : COLORS.primary.navy} />
                <TextInput 
                  placeholder="Artist" 
                  placeholderTextColor={PLACEHOLDER_COLOR}
                  style={styles.input} 
                  value={artist} 
                  onChangeText={setArtist} 
                />
              </View>

              {/* Year Input */}
              <View style={[styles.inputGroup, isEditing && styles.editInputGroup]}>
                <Calendar size={20} color={isEditing ? '#0EA5E9' : COLORS.primary.navy} />
                <TextInput 
                  placeholder="Year / Era" 
                  placeholderTextColor={PLACEHOLDER_COLOR}
                  style={styles.input} 
                  value={year} 
                  onChangeText={setYear} 
                  keyboardType="numeric" 
                />
              </View>

              <Text style={styles.sectionLabel}>Category</Text>
              <View style={styles.categoryContainer}>
                {CATEGORIES.map((cat) => (
                  <TouchableOpacity 
                    key={cat} 
                    onPress={() => setCategory(cat)}
                    style={[styles.catPill, category === cat && styles.catPillActive]}
                  >
                    <Text style={[styles.catText, category === cat && styles.catTextActive]}>{cat}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Description Input */}
              <TextInput 
                placeholder="Write the narrative here..." 
                placeholderTextColor={PLACEHOLDER_COLOR}
                style={styles.textArea} 
                multiline 
                value={description} 
                onChangeText={setDescription} 
              />
            </View>

            <Text style={styles.sectionLabel}>Accessibility Resources</Text>
            
            <TouchableOpacity style={[styles.fileRow, audioUri && styles.fileRowActive]} onPress={audioUri ? () => setAudioUri(null) : pickAudio}>
              <View style={[styles.fileIcon, { backgroundColor: '#E0E7FF' }]}>
                {audioUri ? <Trash2 color="#EF4444" size={18} /> : <FileAudio color="#4F46E5" size={18} />}
              </View>
              <Text style={[styles.fileLabel, audioUri && { color: '#EF4444' }]}>Audio Guide</Text>
              {audioUri && !loading && !audioUri.startsWith('http') && <CheckCircle2 color="#10B981" size={18} />}
            </TouchableOpacity>

            <TouchableOpacity style={[styles.fileRow, videoUri && styles.fileRowActive]} onPress={videoUri ? () => setVideoUri(null) : pickVideo}>
              <View style={[styles.fileIcon, { backgroundColor: '#FDF2F8' }]}>
                {videoUri ? <Trash2 color="#EF4444" size={18} /> : <Video color="#DB2777" size={18} />}
              </View>
              <Text style={[styles.fileLabel, videoUri && { color: '#EF4444' }]}>Sign Language Video</Text>
              {videoUri && !loading && !videoUri.startsWith('http') && <CheckCircle2 color="#10B981" size={18} />}
            </TouchableOpacity>

            <TouchableOpacity style={[styles.saveBtn, loading && { opacity: 0.7 }]} onPress={handleSave} disabled={loading}>
              {loading ? <ActivityIndicator color={COLORS.primary.navy} /> : (
                <>
                  <QrCode color={COLORS.primary.navy} size={22} strokeWidth={2.5} />
                  <Text style={styles.saveText}>{isEditing ? "Save Changes" : "Publish Masterpiece"}</Text>
                </>
              )}
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: { padding: 25, paddingTop: 50, paddingBottom: 100 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 },
  headerTitle: { fontSize: 30, fontWeight: '900', color: COLORS.primary.navy },
  iconCircle: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center' },
  cancelEditBanner: { backgroundColor: '#FEF2F2', padding: 12, borderRadius: 12, marginBottom: 20, borderWidth: 1, borderColor: '#FEE2E2', alignItems: 'center' },
  cancelEditText: { color: '#EF4444', fontWeight: '800', fontSize: 13 },
  imageUpload: { height: 200, backgroundColor: '#F8FAFC', borderRadius: 25, borderStyle: 'dashed', borderWidth: 2, borderColor: '#CBD5E1', justifyContent: 'center', alignItems: 'center', marginBottom: 25, overflow: 'hidden' },
  imageActive: { borderStyle: 'solid', borderColor: COLORS.primary.navy },
  previewImage: { width: '100%', height: '100%' },
  uploadPlaceholder: { alignItems: 'center' },
  uploadText: { marginTop: 10, fontSize: 14, fontWeight: '800', color: COLORS.primary.navy },
  inputSection: { marginBottom: 20 },
  inputGroup: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F1F5F9', paddingHorizontal: 15, borderRadius: 18, marginBottom: 12, height: 55, gap: 10 },
  editInputGroup: { backgroundColor: '#F0F9FF', borderLeftWidth: 4, borderLeftColor: '#0EA5E9' },
  input: { flex: 1, fontSize: 15, color: COLORS.primary.navy, fontWeight: '700' },
  categoryContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  catPill: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10, backgroundColor: '#F1F5F9' },
  catPillActive: { backgroundColor: COLORS.primary.navy },
  catText: { fontSize: 13, fontWeight: '700', color: '#64748B' },
  catTextActive: { color: '#FFF' },
  textArea: { backgroundColor: '#F1F5F9', borderRadius: 18, padding: 15, fontSize: 15, height: 120, textAlignVertical: 'top', color: COLORS.primary.navy, fontWeight: '600' },
  sectionLabel: { fontSize: 11, fontWeight: '900', color: '#94A3B8', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1 },
  fileRow: { flexDirection: 'row', alignItems: 'center', padding: 12, backgroundColor: '#FFF', borderRadius: 18, marginBottom: 10, borderWidth: 1.5, borderColor: '#F1F5F9', gap: 12 },
  fileRowActive: { borderColor: '#EF4444', backgroundColor: '#FEF2F2' },
  fileIcon: { width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  fileLabel: { flex: 1, fontSize: 14, color: COLORS.primary.navy, fontWeight: '800' },
  saveBtn: { backgroundColor: COLORS.primary.yellow, height: 60, borderRadius: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, marginTop: 20 },
  saveText: { color: COLORS.primary.navy, fontSize: 17, fontWeight: '900' },
  qrCard: { alignItems: 'center', paddingTop: 20 },
  qrWrapper: { padding: 20, backgroundColor: '#FFF', borderRadius: 30, elevation: 10, shadowOpacity: 0.1 },
  qrImage: { width: 200, height: 200 },
  qrTitle: { marginTop: 20, fontSize: 22, fontWeight: '900', color: COLORS.primary.navy },
  qrSub: { color: '#10B981', fontWeight: '800', marginTop: 5 },
  resetBtn: { marginTop: 30, backgroundColor: '#F1F5F9', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12 },
  resetBtnText: { color: COLORS.primary.navy, fontWeight: '800' }
});