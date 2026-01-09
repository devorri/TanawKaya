import { supabase } from '@/lib/supabase';
import { decode } from 'base64-arraybuffer';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import {
    ChevronLeft,
    FileAudio,
    Palette,
    QrCode,
    UploadCloud,
    User,
    Video
} from 'lucide-react-native';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

export default function CreateArt() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [generatedQr, setGeneratedQr] = useState<string | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Painting');

  // Media State
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [audioUri, setAudioUri] = useState<string | null>(null);
  const [videoUri, setVideoUri] = useState<string | null>(null);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
    });
    if (!result.canceled) setImageUri(result.assets[0].uri);
  };

  const pickFile = async (type: 'audio/*' | 'video/*') => {
    const result = await DocumentPicker.getDocumentAsync({ type });
    if (!result.canceled) {
      if (type === 'audio/*') setAudioUri(result.assets[0].uri);
      else setVideoUri(result.assets[0].uri);
    }
  };

  const uploadToStorage = async (uri: string, bucket: string, folder: string) => {
    // Generate a unique filename
    const ext = uri.split('.').pop();
    const fileName = `${folder}/${Date.now()}.${ext}`;
    
    // Read file as base64
    const base64 = await FileSystem.readAsStringAsync(uri, { encoding: 'base64' });
    
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(fileName, decode(base64), { 
        contentType: bucket === 'images' ? 'image/jpeg' : 'application/octet-stream',
        upsert: true 
      });
    
    if (error) throw error;
    
    const { data: { publicUrl } } = supabase.storage.from(bucket).getPublicUrl(fileName);
    return publicUrl;
  };

  const handleSave = async () => {
    if (!title || !imageUri) {
      Alert.alert("Error", "Title and Image are required!");
      return;
    }

    setLoading(true);
    try {
      // 1. Upload media files to Supabase Storage
      const imageUrl = await uploadToStorage(imageUri, 'artworks', 'images');
      const audioUrl = audioUri ? await uploadToStorage(audioUri, 'artworks', 'audio') : '';
      const videoUrl = videoUri ? await uploadToStorage(videoUri, 'artworks', 'video') : '';

      // 2. Insert into Database
      const { data, error } = await supabase.from('artworks').insert([{
        title, 
        artist, 
        description, 
        category,
        image_url: imageUrl,
        audio_url: audioUrl,
        video_url: videoUrl
      }]).select().single();

      if (error) throw error;

      // 3. Generate QR Code URL using the new Artwork ID
      // We use a public QR API for simplicity: https://quickchart.io/qr?text=ID
      const qrUrl = `https://quickchart.io/qr?text=${data.id}&size=300&caption=${encodeURIComponent(title)}`;
      
      // Update the record with the QR URL
      await supabase.from('artworks').update({ qr_code_url: qrUrl }).eq('id', data.id);
      
      setGeneratedQr(qrUrl);
      Alert.alert("Success", "Artwork published and QR code generated!");
      
    } catch (e: any) {
      Alert.alert("Upload Failed", e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 50 }}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <ChevronLeft color="#1A1A1A" size={28} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Create New Art</Text>
      </View>

      <View style={styles.form}>
        {/* Preview or Upload */}
        {generatedQr ? (
          <View style={styles.qrContainer}>
            <Image source={{ uri: generatedQr }} style={styles.qrImage} />
            <Text style={styles.qrText}>Generated QR Code</Text>
            <TouchableOpacity style={styles.resetBtn} onPress={() => setGeneratedQr(null)}>
              <Text style={{ color: '#5D3FD3', fontWeight: 'bold' }}>Create Another</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <TouchableOpacity style={styles.imageUpload} onPress={pickImage}>
              {imageUri ? (
                <Image source={{ uri: imageUri }} style={styles.previewImage} />
              ) : (
                <View style={styles.uploadPlaceholder}>
                  <UploadCloud color="#5D3FD3" size={40} />
                  <Text style={styles.uploadText}>Upload Artwork Photo</Text>
                </View>
              )}
            </TouchableOpacity>

            <View style={styles.inputGroup}>
              <Palette size={20} color="#666" />
              <TextInput placeholder="Artwork Title" style={styles.input} value={title} onChangeText={setTitle} />
            </View>

            <View style={styles.inputGroup}>
              <User size={20} color="#666" />
              <TextInput placeholder="Artist Name" style={styles.input} value={artist} onChangeText={setArtist} />
            </View>

            <TextInput 
              placeholder="Description (Text for Audio description)..." 
              style={styles.textArea} 
              multiline value={description} onChangeText={setDescription}
            />

            <Text style={styles.sectionLabel}>PWD Accessibility Files</Text>
            
            <TouchableOpacity style={styles.fileRow} onPress={() => pickFile('audio/*')}>
              <View style={[styles.fileIcon, { backgroundColor: '#E3F2FD' }]}>
                <FileAudio color="#1565C0" size={20} />
              </View>
              <Text style={styles.fileLabel}>{audioUri ? "Audio Guide Added" : "Add Audio Guide (MP3)"}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.fileRow} onPress={() => pickFile('video/*')}>
              <View style={[styles.fileIcon, { backgroundColor: '#F3E5F5' }]}>
                <Video color="#7B1FA2" size={20} />
              </View>
              <Text style={styles.fileLabel}>{videoUri ? "Sign Language Added" : "Add Sign Language Video (MP4)"}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={loading}>
              {loading ? <ActivityIndicator color="white" /> : (
                <>
                  <QrCode color="white" size={20} />
                  <Text style={styles.saveText}>Generate Art & QR</Text>
                </>
              )}
            </TouchableOpacity>
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20, paddingTop: 60, gap: 15 },
  headerTitle: { fontSize: 22, fontWeight: '800' },
  form: { padding: 20 },
  imageUpload: { height: 220, backgroundColor: '#F8F9FE', borderRadius: 25, borderStyle: 'dashed', borderWidth: 2, borderColor: '#D0C6FF', overflow: 'hidden', marginBottom: 20 },
  previewImage: { width: '100%', height: '100%' },
  uploadPlaceholder: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  uploadText: { color: '#5D3FD3', fontWeight: 'bold', marginTop: 10 },
  inputGroup: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8F9FE', paddingHorizontal: 15, borderRadius: 15, marginBottom: 15, height: 55 },
  input: { flex: 1, marginLeft: 10, fontSize: 16 },
  textArea: { backgroundColor: '#F8F9FE', borderRadius: 15, padding: 15, fontSize: 16, height: 100, marginBottom: 20, textAlignVertical: 'top' },
  sectionLabel: { fontSize: 14, fontWeight: 'bold', color: '#888', marginBottom: 12, textTransform: 'uppercase' },
  fileRow: { flexDirection: 'row', alignItems: 'center', padding: 15, backgroundColor: '#F8F9FE', borderRadius: 15, marginBottom: 10 },
  fileIcon: { width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  fileLabel: { fontSize: 14, color: '#444', fontWeight: '600' },
  saveBtn: { backgroundColor: '#5D3FD3', height: 65, borderRadius: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, marginTop: 20 },
  saveText: { color: 'white', fontSize: 18, fontWeight: '700' },
  qrContainer: { alignItems: 'center', padding: 20 },
  qrImage: { width: 250, height: 250, borderRadius: 20 },
  qrText: { marginTop: 15, fontSize: 18, fontWeight: 'bold', color: '#333' },
  resetBtn: { marginTop: 20, padding: 10 }
});