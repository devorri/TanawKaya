import { ResizeMode, Video } from 'expo-av';
import React from 'react';
import { StyleSheet, View } from 'react-native';

interface Props {
  uri: string;
}

export default function VideoPlayer({ uri }: Props) {
  return (
    <View style={styles.container}>
      <Video
        source={{ uri }}
        style={styles.video}
        useNativeControls
        resizeMode={ResizeMode.CONTAIN}
        isLooping
        shouldPlay={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    width: '100%', 
    height: 220, 
    backgroundColor: '#000', 
    borderRadius: 20, 
    overflow: 'hidden' 
  },
  video: { flex: 1 },
});