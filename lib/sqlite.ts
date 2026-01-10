import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('tanawkaya.db');

// Helper to ensure table exists before any operation
const ensureTableExists = () => {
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
};

export const initDatabase = () => {
  ensureTableExists();
  console.log("✅ Offline Database Initialized");
};

export const isArtSaved = (id: string) => {
  ensureTableExists(); // Create if it doesn't exist yet
  const result = db.getFirstSync('SELECT id FROM offline_art WHERE id = ?', [id]);
  return !!result;
};

export const saveArtOffline = (art: any) => {
  ensureTableExists(); // Create if it doesn't exist yet
  const statement = db.prepareSync(
    'INSERT OR REPLACE INTO offline_art (id, title, artist, description, image_url, audio_url, video_url, category) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  );
  try {
    statement.executeSync([
      art.id.toString(), 
      art.title, 
      art.artist, 
      art.description, 
      art.image_url, 
      art.audio_url || '', 
      art.video_url || '', 
      art.category || 'General'
    ]);
  } finally {
    statement.finalizeSync();
  }
};

export const removeArtOffline = (id: string) => {
  ensureTableExists();
  db.runSync('DELETE FROM offline_art WHERE id = ?', [id]);
};

export const getOfflineArt = () => {
  ensureTableExists();
  return db.getAllSync('SELECT * FROM offline_art');
};

export { db };

