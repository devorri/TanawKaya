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
const NAVY = "#001F3F";
const RED = "#D2042D";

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
    router.setParams({ id: '' });
  };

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
      const { data, error } = await supabase.from('artworks').select('*').eq('id', id).single();
      if (error) throw error;
      if (data) {
        setTitle(data.title);
        setArtist(data.artist);
        setYear(data.date_text || '');
        setCategory(data.category || 'Paintings');
        const plainText = data.description_blocks?.map((b: any) => b.content).join('\n\n') || '';
        setDescription(plainText);
        setImageUri(data.image_urls?.[0] || null);
        setAudioUri(data.audio_url || null);
        setVideoUri(data.video_url || null);
      }
    } catch (e: any) {
      Alert.alert("Error", "Could not load artwork data.");
    } finally {
      setLoading(false);
    }
  };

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
        router.replace('/admin/gallery-manager'); 
      } else {
        const { data, error } = await supabase.from('artworks').insert([{ 
            ...payload, 
            qr_code_data: `tanaw-${Date.now()}` 
        }]).select().single();
        if (error) throw error;
        const qrUrl = `https://quickchart.io/qr?text=${data.qr_code_data}&size=300&dark=001F3F`;
        setGeneratedQr(qrUrl);
      }
    } catch (e: any) {
      Alert.alert("Operation Failed", e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{flex: 1, backgroundColor: '#FAFAFB'}}>
      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        
        {generatedQr ? (
          <View style={styles.qrCard}>
             <View style={styles.qrWrapper}>
               <Image source={{ uri: generatedQr }} style={styles.qrImage} />
             </View>
             <Text style={styles.qrTitle}>{title}</Text>
             <Text style={styles.qrSub}>CURATED SUCCESSFULLY</Text>
             <TouchableOpacity style={styles.resetBtn} onPress={handleCancelEdit}>
               <Text style={styles.resetBtnText}>Curate Another Artwork</Text>
             </TouchableOpacity>
          </View>
        ) : (
          <>
            <View style={styles.headerRow}>
               <View>
                 <Text style={styles.headerTitle}>{isEditing ? "Edit" : "Curate"}</Text>
                 <Text style={styles.headerSubtitle}>MASTERPIECE REGISTRY</Text>
               </View>
               <TouchableOpacity onPress={isEditing ? handleCancelEdit : clearForm} style={styles.iconCircle}>
                  {isEditing ? <XCircle color={RED} size={24} /> : <RefreshCcw color={NAVY} size={20} />}
               </TouchableOpacity>
            </View>

            {isEditing && (
              <TouchableOpacity style={styles.cancelEditBanner} onPress={handleCancelEdit}>
                <Text style={styles.cancelEditText}>EDIT MODE ACTIVE • DISCARD CHANGES</Text>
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
                  <UploadCloud color={NAVY} size={42} strokeWidth={1} />
                  <Text style={styles.uploadText}>Upload Visual Content</Text>
                </View>
              )}
            </TouchableOpacity>

            <View style={styles.inputSection}>
              <View style={[styles.inputGroup, isEditing && styles.editInputGroup]}>
                <Palette size={18} color={NAVY} />
                <TextInput 
                  placeholder="Artwork Title" 
                  placeholderTextColor="#94A3B8"
                  style={styles.input} 
                  value={title} 
                  onChangeText={setTitle} 
                />
              </View>
              
              <View style={[styles.inputGroup, isEditing && styles.editInputGroup]}>
                <User size={18} color={NAVY} />
                <TextInput 
                  placeholder="Lead Artist" 
                  placeholderTextColor="#94A3B8"
                  style={styles.input} 
                  value={artist} 
                  onChangeText={setArtist} 
                />
              </View>

              <View style={[styles.inputGroup, isEditing && styles.editInputGroup]}>
                <Calendar size={18} color={NAVY} />
                <TextInput 
                  placeholder="Creation Year / Era" 
                  placeholderTextColor="#94A3B8"
                  style={styles.input} 
                  value={year} 
                  onChangeText={setYear} 
                  keyboardType="numeric" 
                />
              </View>

              <Text style={styles.sectionLabel}>Classification</Text>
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

              <TextInput 
                placeholder="The story behind the piece..." 
                placeholderTextColor="#94A3B8"
                style={styles.textArea} 
                multiline 
                value={description} 
                onChangeText={setDescription} 
              />
            </View>

            <Text style={styles.sectionLabel}>Accessibility Channels</Text>
            
            <TouchableOpacity style={[styles.fileRow, audioUri && styles.fileRowActive]} onPress={audioUri ? () => setAudioUri(null) : pickAudio}>
              <View style={[styles.fileIcon, { backgroundColor: '#F1F5F9' }]}>
                {audioUri ? <Trash2 color={RED} size={18} /> : <FileAudio color={NAVY} size={18} />}
              </View>
              <Text style={[styles.fileLabel, audioUri && { color: RED }]}>Audio Guide (Narration)</Text>
              {audioUri && !loading && !audioUri.startsWith('http') && <CheckCircle2 color="#10B981" size={18} />}
            </TouchableOpacity>

            <TouchableOpacity style={[styles.fileRow, videoUri && styles.fileRowActive]} onPress={videoUri ? () => setVideoUri(null) : pickVideo}>
              <View style={[styles.fileIcon, { backgroundColor: '#F1F5F9' }]}>
                {videoUri ? <Trash2 color={RED} size={18} /> : <Video color={NAVY} size={18} />}
              </View>
              <Text style={[styles.fileLabel, videoUri && { color: RED }]}>Sign Language Video</Text>
              {videoUri && !loading && !videoUri.startsWith('http') && <CheckCircle2 color="#10B981" size={18} />}
            </TouchableOpacity>

            <TouchableOpacity style={[styles.saveBtn, loading && { opacity: 0.7 }]} onPress={handleSave} disabled={loading}>
              {loading ? <ActivityIndicator color="#FFF" /> : (
                <>
                  <QrCode color="#FFF" size={20} strokeWidth={2.5} />
                  <Text style={styles.saveText}>{isEditing ? "SAVE UPDATES" : "PUBLISH TO EXHIBIT"}</Text>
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
  scrollContainer: { paddingHorizontal: 25, paddingTop: 60, paddingBottom: 100 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 35 },
  headerTitle: { fontSize: 36, fontWeight: '900', color: NAVY, letterSpacing: -1.5 },
  headerSubtitle: { fontSize: 10, fontWeight: '800', color: '#94A3B8', letterSpacing: 2, marginTop: -4 },
  iconCircle: { width: 44, height: 44, borderRadius: 15, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#F1F5F9' },
  cancelEditBanner: { backgroundColor: '#FEF2F2', padding: 14, borderRadius: 16, marginBottom: 25, borderWidth: 1, borderColor: '#FEE2E2', alignItems: 'center' },
  cancelEditText: { color: RED, fontWeight: '900', fontSize: 11, letterSpacing: 1 },
  imageUpload: { height: 220, backgroundColor: '#FFF', borderRadius: 32, borderStyle: 'dashed', borderWidth: 2, borderColor: '#E2E8F0', justifyContent: 'center', alignItems: 'center', marginBottom: 30, overflow: 'hidden' },
  imageActive: { borderStyle: 'solid', borderColor: NAVY },
  previewImage: { width: '100%', height: '100%' },
  uploadPlaceholder: { alignItems: 'center' },
  uploadText: { marginTop: 12, fontSize: 13, fontWeight: '800', color: NAVY },
  inputSection: { marginBottom: 20 },
  inputGroup: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', paddingHorizontal: 16, borderRadius: 20, marginBottom: 14, height: 60, gap: 12, borderWidth: 1, borderColor: '#F1F5F9' },
  editInputGroup: { borderColor: '#E2E8F0', borderLeftWidth: 5, borderLeftColor: NAVY },
  input: { flex: 1, fontSize: 16, color: NAVY, fontWeight: '700' },
  categoryContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 22 },
  catPill: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 14, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#F1F5F9' },
  catPillActive: { backgroundColor: NAVY, borderColor: NAVY },
  catText: { fontSize: 13, fontWeight: '700', color: '#94A3B8' },
  catTextActive: { color: '#FFF' },
  textArea: { backgroundColor: '#FFF', borderRadius: 24, padding: 20, fontSize: 16, height: 160, textAlignVertical: 'top', color: NAVY, fontWeight: '600', borderWidth: 1, borderColor: '#F1F5F9' },
  sectionLabel: { fontSize: 11, fontWeight: '900', color: '#94A3B8', marginBottom: 14, marginTop: 10, textTransform: 'uppercase', letterSpacing: 2 },
  fileRow: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: '#FFF', borderRadius: 22, marginBottom: 12, borderWidth: 1, borderColor: '#F1F5F9', gap: 14 },
  fileRowActive: { borderColor: RED, backgroundColor: '#FEF2F2' },
  fileIcon: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  fileLabel: { flex: 1, fontSize: 14, color: NAVY, fontWeight: '800' },
  saveBtn: { backgroundColor: RED, height: 65, borderRadius: 24, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 12, marginTop: 30, shadowColor: RED, shadowOpacity: 0.2, shadowRadius: 15, elevation: 5 },
  saveText: { color: '#FFF', fontSize: 16, fontWeight: '900', letterSpacing: 1 },
  qrCard: { alignItems: 'center', paddingTop: 40 },
  qrWrapper: { padding: 25, backgroundColor: '#FFF', borderRadius: 40, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 20, elevation: 10 },
  qrImage: { width: 220, height: 220 },
  qrTitle: { marginTop: 30, fontSize: 26, fontWeight: '900', color: NAVY, textAlign: 'center' },
  qrSub: { color: '#10B981', fontWeight: '900', marginTop: 8, letterSpacing: 2, fontSize: 12 },
  resetBtn: { marginTop: 40, backgroundColor: NAVY, paddingHorizontal: 24, paddingVertical: 16, borderRadius: 20 },
  resetBtnText: { color: '#FFF', fontWeight: '800' }
});