import * as SQLite from 'expo-sqlite';

// Open the database
const db = SQLite.openDatabaseSync('tanawkaya.db');

export const initDatabase = () => {
  // Create tables for offline storage
  db.execSync(`
    CREATE TABLE IF NOT EXISTS offline_art (
      id TEXT PRIMARY KEY,
      title TEXT,
      artist TEXT,
      description TEXT,
      image_url TEXT,
      audio_url TEXT,
      video_url TEXT,
      category TEXT
    );
  `);
  console.log("✅ Offline Database Initialized");
};

export const saveArtOffline = (art: any) => {
  const statement = db.prepareSync(
    'INSERT OR REPLACE INTO offline_art (id, title, artist, description, image_url, audio_url, video_url, category) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  );
  try {
    statement.executeSync([
      art.id, 
      art.title, 
      art.artist, 
      art.description, 
      art.image_url, 
      art.audio_url || '', 
      art.video_url || '', 
      art.category || 'General'
    ]);
  } finally {
    statement.finalizeSync(); // Always finalize to prevent memory leaks
  }
};

// ADDED: Delete helper to manage storage
export const removeArtOffline = (id: string) => {
  db.runSync('DELETE FROM offline_art WHERE id = ?', [id]);
};

// ADDED: Check helper for the Heart icon in the UI
export const isArtSaved = (id: string) => {
  const result = db.getFirstSync('SELECT id FROM offline_art WHERE id = ?', [id]);
  return !!result;
};

export const getOfflineArt = () => {
  return db.getAllSync('SELECT * FROM offline_art');
};

export { db };

