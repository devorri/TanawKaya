import { COLORS } from '@/constants/Colors';
import { supabase } from '@/lib/supabase';
import { decode } from 'base64-arraybuffer';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import {
  CheckCircle2,
  FileAudio,
  Palette,
  QrCode,
  Trash2,
  UploadCloud,
  User,
  Video
} from 'lucide-react-native';
import React, { useState } from 'react';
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

export default function CreateArt() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [generatedQr, setGeneratedQr] = useState<string | null>(null);

    // Form State
    const [title, setTitle] = useState('');
    const [artist, setArtist] = useState('');
    const [description, setDescription] = useState('');
    const [imageUri, setImageUri] = useState<string | null>(null);
    const [audioUri, setAudioUri] = useState<string | null>(null);
    const [videoUri, setVideoUri] = useState<string | null>(null);

    // --- PICKERS ---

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

    // --- UPLOAD LOGIC ---

    const uploadToStorage = async (uri: string, bucket: string) => {
        try {
            const ext = uri.split('.').pop();
            const fileName = `${Date.now()}.${ext}`;
            
            // Using legacy to bypass FS warnings
            const base64 = await FileSystem.readAsStringAsync(uri, { encoding: 'base64' });
            
            const { data, error } = await supabase.storage
                .from(bucket)
                .upload(fileName, decode(base64), { 
                    contentType: bucket === 'art-images' ? 'image/jpeg' : 'application/octet-stream',
                    upsert: true 
                });
            
            if (error) throw error;

            const { data: { publicUrl } } = supabase.storage.from(bucket).getPublicUrl(fileName);
            return publicUrl;
        } catch (err: any) {
            throw new Error(`Upload to bucket "${bucket}" failed: ${err.message}`);
        }
    };

    const handleSave = async () => {
        if (!title || !imageUri) {
            Alert.alert("Missing Info", "Artwork title and photo are mandatory.");
            return;
        }

        setLoading(true);
        try {
            // Uploading to your specific buckets
            const imageUrl = await uploadToStorage(imageUri, 'art-images');
            const audioUrl = audioUri ? await uploadToStorage(audioUri, 'art-audio') : '';
            const videoUrl = videoUri ? await uploadToStorage(videoUri, 'art-video') : '';

            // Insert into Database
            const { data, error } = await supabase.from('artworks').insert([{
                title, 
                artist, 
                description_blocks: [{ type: 'text', content: description }], 
                image_urls: [imageUrl], // Ensure this matches your DB column (array vs string)
                audio_url: audioUrl,
                video_url: videoUrl,
                qr_code_data: `tanaw-${Date.now()}`
            }]).select().single();

            if (error) throw error;

            const qrUrl = `https://quickchart.io/qr?text=${data.qr_code_data}&size=300&dark=1C2B48`;
            setGeneratedQr(qrUrl);
            Alert.alert("Success", "The artwork has been published!");
        } catch (e: any) {
            Alert.alert("Upload Failed", e.message);
        } finally {
            setLoading(false);
        }
    };

    // --- UI RENDER ---

    return (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{flex: 1, backgroundColor: '#FFF'}}>
            <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
                
                {generatedQr ? (
                    <View style={styles.qrCard}>
                        <View style={styles.qrWrapper}>
                            <Image source={{ uri: generatedQr }} style={styles.qrImage} />
                        </View>
                        <Text style={styles.qrTitle}>{title}</Text>
                        <Text style={styles.qrSub}>QR Code Published Successfully</Text>
                        
                        <TouchableOpacity style={styles.resetBtn} onPress={() => {
                            setGeneratedQr(null); setTitle(''); setArtist(''); setDescription(''); setImageUri(null); setAudioUri(null); setVideoUri(null);
                        }}>
                            <Text style={styles.resetBtnText}>Add Another Masterpiece</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <>
                        <Text style={styles.headerTitle}>New Collection</Text>
                        
                        {/* Artwork Photo Selection */}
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
                                    <Text style={styles.uploadText}>Upload Artwork Photo</Text>
                                    <Text style={styles.uploadSubtext}>Select from Gallery</Text>
                                </View>
                            )}
                        </TouchableOpacity>

                        {/* Text Fields */}
                        <View style={styles.inputSection}>
                            <View style={styles.inputGroup}>
                                <Palette size={20} color={COLORS.primary.navy} />
                                <TextInput 
                                    placeholder="Title of Artwork" 
                                    style={styles.input} 
                                    value={title} 
                                    onChangeText={setTitle} 
                                />
                            </View>
                            
                            <View style={styles.inputGroup}>
                                <User size={20} color={COLORS.primary.navy} />
                                <TextInput 
                                    placeholder="Artist / Creator" 
                                    style={styles.input} 
                                    value={artist} 
                                    onChangeText={setArtist} 
                                />
                            </View>

                            <TextInput 
                                placeholder="Curatorial Description..." 
                                style={styles.textArea} 
                                multiline 
                                value={description} 
                                onChangeText={setDescription} 
                            />
                        </View>

                        {/* Accessibility Options */}
                        <Text style={styles.sectionLabel}>Accessibility Resources</Text>
                        
                        {/* Audio Picker (Files) */}
                        <TouchableOpacity 
                            style={[styles.fileRow, audioUri && styles.fileRowActive]} 
                            onPress={audioUri ? () => setAudioUri(null) : pickAudio}
                        >
                            <View style={[styles.fileIcon, { backgroundColor: '#E0E7FF' }]}>
                                {audioUri ? <Trash2 color="#EF4444" size={18} /> : <FileAudio color="#4F46E5" size={18} />}
                            </View>
                            <Text style={[styles.fileLabel, audioUri && { color: '#EF4444' }]}>
                                {audioUri ? "Remove Audio Guide" : "Select Audio Guide (Files)"}
                            </Text>
                            {audioUri && !loading && <CheckCircle2 color="#10B981" size={18} />}
                        </TouchableOpacity>

                        {/* Video Picker (Gallery) */}
                        <TouchableOpacity 
                            style={[styles.fileRow, videoUri && styles.fileRowActive]} 
                            onPress={videoUri ? () => setVideoUri(null) : pickVideo}
                        >
                            <View style={[styles.fileIcon, { backgroundColor: '#FDF2F8' }]}>
                                {videoUri ? <Trash2 color="#EF4444" size={18} /> : <Video color="#DB2777" size={18} />}
                            </View>
                            <Text style={[styles.fileLabel, videoUri && { color: '#EF4444' }]}>
                                {videoUri ? "Remove Sign Language" : "Select Sign Language (Gallery)"}
                            </Text>
                            {videoUri && !loading && <CheckCircle2 color="#10B981" size={18} />}
                        </TouchableOpacity>

                        {/* Save Button */}
                        <TouchableOpacity 
                            style={[styles.saveBtn, loading && { opacity: 0.7 }]} 
                            onPress={handleSave} 
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color={COLORS.primary.navy} />
                            ) : (
                                <>
                                    <QrCode color={COLORS.primary.navy} size={22} strokeWidth={2.5} />
                                    <Text style={styles.saveText}>Publish Artwork</Text>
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
    headerTitle: { fontSize: 32, fontWeight: '900', color: COLORS.primary.navy, marginBottom: 25, letterSpacing: -1 },
    imageUpload: { 
        height: 220, 
        backgroundColor: '#F8FAFC', 
        borderRadius: 30, 
        borderStyle: 'dashed', 
        borderWidth: 2, 
        borderColor: '#CBD5E1', 
        justifyContent: 'center', 
        alignItems: 'center', 
        marginBottom: 30, 
        overflow: 'hidden' 
    },
    imageActive: { borderStyle: 'solid', borderColor: COLORS.primary.navy, borderWidth: 3 },
    previewImage: { width: '100%', height: '100%' },
    uploadPlaceholder: { alignItems: 'center' },
    uploadText: { marginTop: 12, fontSize: 16, fontWeight: '800', color: COLORS.primary.navy },
    uploadSubtext: { fontSize: 13, color: '#94A3B8', fontWeight: '600', marginTop: 4 },
    inputSection: { marginBottom: 25 },
    inputGroup: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        backgroundColor: '#F1F5F9', 
        paddingHorizontal: 18, 
        borderRadius: 20, 
        marginBottom: 15, 
        height: 60, 
        gap: 12 
    },
    input: { flex: 1, fontSize: 16, color: COLORS.primary.navy, fontWeight: '700' },
    textArea: { 
        backgroundColor: '#F1F5F9', 
        borderRadius: 20, 
        padding: 20, 
        fontSize: 16, 
        height: 140, 
        textAlignVertical: 'top', 
        color: COLORS.primary.navy, 
        fontWeight: '600' 
    },
    sectionLabel: { 
        fontSize: 12, 
        fontWeight: '900', 
        color: '#94A3B8', 
        marginBottom: 15, 
        textTransform: 'uppercase', 
        letterSpacing: 1.5,
        marginLeft: 5
    },
    fileRow: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        padding: 15, 
        backgroundColor: '#FFF', 
        borderRadius: 20, 
        marginBottom: 12, 
        borderWidth: 1.5, 
        borderColor: '#F1F5F9', 
        gap: 15 
    },
    fileRowActive: { borderColor: '#EF4444', backgroundColor: '#FEF2F2' },
    fileIcon: { 
        width: 44, 
        height: 44, 
        borderRadius: 12, 
        justifyContent: 'center', 
        alignItems: 'center' 
    },
    fileLabel: { flex: 1, fontSize: 14, color: COLORS.primary.navy, fontWeight: '800' },
    saveBtn: { 
        backgroundColor: COLORS.primary.yellow, 
        height: 65, 
        borderRadius: 22, 
        flexDirection: 'row', 
        justifyContent: 'center', 
        alignItems: 'center', 
        gap: 12, 
        marginTop: 25,
        shadowColor: COLORS.primary.yellow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 5
    },
    saveText: { color: COLORS.primary.navy, fontSize: 18, fontWeight: '900' },
    qrCard: { alignItems: 'center', paddingTop: 30 },
    qrWrapper: { 
        padding: 25, 
        backgroundColor: '#FFF', 
        borderRadius: 35, 
        shadowColor: '#000', 
        shadowOpacity: 0.1, 
        shadowRadius: 20,
        elevation: 10
    },
    qrImage: { width: 220, height: 220 },
    qrTitle: { marginTop: 25, fontSize: 24, fontWeight: '900', color: COLORS.primary.navy },
    qrSub: { color: '#10B981', fontWeight: '800', marginTop: 6, fontSize: 15 },
    resetBtn: { marginTop: 40, backgroundColor: '#F1F5F9', paddingHorizontal: 25, paddingVertical: 15, borderRadius: 15 },
    resetBtnText: { color: COLORS.primary.navy, fontWeight: '800' }
});