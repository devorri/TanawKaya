import * as FileSystem from 'expo-file-system';
import { saveArtOffline } from './sqlite';

interface Artwork {
  id: string;
  title: string;
  artist: string;
  description: string;
  image_url: string;
  audio_url?: string;
  video_url?: string;
  category: string;
}

export const downloadArtworkForOffline = async (artwork: Artwork) => {
  try {
    const docDir = (FileSystem as any).documentDirectory;
    
    if (!docDir) {
      throw new Error("Local storage is not available on this device");
    }

    const folder = `${docDir}museum_cache/${artwork.id}/`;
    
    // 1. Create directory for this specific artwork
    await FileSystem.makeDirectoryAsync(folder, { intermediates: true });

    // 2. Download Main Image
    const localImg = `${folder}image.jpg`;
    await FileSystem.downloadAsync(artwork.image_url, localImg);

    // 3. Download Audio Guide (For Visual Impairment)
    let localAudio = '';
    if (artwork.audio_url) {
      localAudio = `${folder}audio.mp3`;
      await FileSystem.downloadAsync(artwork.audio_url, localAudio);
    }

    // 4. Download Sign Language Video (For Deaf Access)
    // ADDED THIS: Crucial for your project requirements
    let localVideo = '';
    if (artwork.video_url) {
      localVideo = `${folder}sign_language.mp4`;
      await FileSystem.downloadAsync(artwork.video_url, localVideo);
    }

    // 5. Save the local paths into SQLite
    const offlineData = {
      ...artwork,
      image_url: localImg,
      audio_url: localAudio,
      video_url: localVideo, // Store the local path to the video
    };
    
    await saveArtOffline(offlineData);
    
    console.log(`✅ ${artwork.title} is now available offline!`);
    return true;
  } catch (error) {
    console.error("❌ Sync Error:", error);
    return false;
  }
};