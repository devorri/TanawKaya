import * as FileSystem from 'expo-file-system/legacy';
import { saveArtOffline } from './sqlite';

// Export the interface so [id].tsx can use it if needed
export interface Artwork {
  id: string;
  title: string;
  artist: string;
  description: string;
  image_urls?: string[];
  image_url?: string;
  audio_url?: string;
  video_url?: string;
  category: string;
}

export const downloadArtworkForOffline = async (artwork: Artwork): Promise<boolean> => {
  try {
    const docDir = FileSystem.documentDirectory;
    if (!docDir) return false;

    const folder = `${docDir}museum_cache/${artwork.id}/`;
    await FileSystem.makeDirectoryAsync(folder, { intermediates: true });

    const remoteImageUrl = artwork.image_urls?.[0] || artwork.image_url;
    if (!remoteImageUrl) return false;

    // Download assets
    const localImg = `${folder}image.jpg`;
    await FileSystem.downloadAsync(remoteImageUrl, localImg);

    let localAudio = '';
    if (artwork.audio_url) {
      localAudio = `${folder}audio.mp3`;
      await FileSystem.downloadAsync(artwork.audio_url, localAudio);
    }

    let localVideo = '';
    if (artwork.video_url) {
      localVideo = `${folder}sign_language.mp4`;
      await FileSystem.downloadAsync(artwork.video_url, localVideo);
    }

    // Save to SQLite
    await saveArtOffline({
      ...artwork,
      image_url: localImg,
      audio_url: localAudio,
      video_url: localVideo,
    });

    return true;
  } catch (error) {
    console.error("Sync Error:", error);
    return false;
  }
};