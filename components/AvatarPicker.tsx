import * as ImagePicker from 'expo-image-picker';
import { Camera, User } from 'lucide-react-native';
import React from 'react';
import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';

interface Props {
  image: string | null;
  onImagePicked: (uri: string) => void;
}

export default function AvatarPicker({ image, onImagePicked }: Props) {
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      onImagePicked(result.assets[0].uri);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.avatarWrapper}>
        {image ? (
          <Image source={{ uri: image }} style={styles.image} />
        ) : (
          <View style={styles.placeholder}>
            <User size={50} color="#CCC" />
          </View>
        )}
        <TouchableOpacity style={styles.cameraBtn} onPress={pickImage} activeOpacity={0.8}>
          <Camera size={20} color="white" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', marginVertical: 20 },
  avatarWrapper: { 
    width: 120, 
    height: 120, 
    borderRadius: 60, 
    backgroundColor: '#F0F0F0', 
    position: 'relative' 
  },
  image: { width: '100%', height: '100%', borderRadius: 60 },
  placeholder: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  cameraBtn: { 
    position: 'absolute', 
    bottom: 0, 
    right: 0, 
    backgroundColor: '#5D3FD3', 
    padding: 10, 
    borderRadius: 20, 
    borderWidth: 3, // FIXED: Changed from borderLineWidth to borderWidth
    borderColor: 'white' 
  },
});