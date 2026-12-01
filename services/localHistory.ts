import * as SQLite from 'expo-sqlite';
import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';
import { isValidHistoryKey, validateSavedReview } from './security';

export type SavedReview = {
  id: string;
  title: string;
  createdAt: string;
  patient: Record<string, unknown>;
  medicines: unknown[];
  currentMedsText?: string;
  status?: string;
};

const KEY_NAME = 'rxcheck.history.sqlcipher.key.v1';
let db: SQLite.SQLiteDatabase | null = null;
let ready: Promise<SQLite.SQLiteDatabase> | null = null;

function hex(bytes: Uint8Array) { return Array.from(bytes, value => value.toString(16).padStart(2, '0')).join(''); }

export async function getEncryptedHistoryDb() {
  if (db) return db;
  if (ready) return ready;
  ready = (async () => {
    let key = await SecureStore.getItemAsync(KEY_NAME);
    if (key === null) {
      key = hex(Crypto.getRandomBytes(32));
      if (!isValidHistoryKey(key)) throw new Error('Could not create a valid local encryption key.');
      await SecureStore.setItemAsync(KEY_NAME, key, {
        keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
      });
    }
    // Fail closed if the stored key is corrupt. Never silently replace it:
    // doing so would make the existing encrypted database permanently unreadable.
    if (!isValidHistoryKey(key)) throw new Error('The local history encryption key is invalid. History remains locked to protect your data.');
    const opened = await SQLite.openDatabaseAsync('rxcheck-private-history.db');
    await opened.execAsync(`PRAGMA key = "x'${key}'"; PRAGMA cipher_memory_security = ON;`);
    await opened.execAsync(`
      CREATE TABLE IF NOT EXISTS reviews (
        id TEXT PRIMARY KEY NOT NULL,
        title TEXT NOT NULL,
        created_at TEXT NOT NULL,
        payload TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS reviews_created_at ON reviews(created_at DESC);
    `);
    db = opened;
    return opened;
  })().catch(error => { ready = null; throw error; });
  return ready;
}

export async function saveReview(review: SavedReview) {
  if (!validateSavedReview(review)) throw new Error('This review contains invalid or oversized data and was not saved.');
  const database = await getEncryptedHistoryDb();
  await database.runAsync(
    'INSERT OR REPLACE INTO reviews (id, title, created_at, payload) VALUES (?, ?, ?, ?)',
    review.id, review.title.trim(), review.createdAt, JSON.stringify(review)
  );
}

export async function listReviews(): Promise<SavedReview[]> {
  const database = await getEncryptedHistoryDb();
  const rows = await database.getAllAsync<{payload:string}>('SELECT payload FROM reviews ORDER BY created_at DESC');
  return rows.flatMap(row => {
    try {
      const parsed = JSON.parse(row.payload);
      return validateSavedReview(parsed) ? [parsed as SavedReview] : [];
    } catch { return []; }
  });
}

export async function getReview(id: string): Promise<SavedReview | null> {
  if (typeof id !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(id)) return null;
  const database = await getEncryptedHistoryDb();
  const row = await database.getFirstAsync<{payload:string}>('SELECT payload FROM reviews WHERE id=?', id);
  if (!row) return null;
  try {
    const parsed = JSON.parse(row.payload);
    return validateSavedReview(parsed) ? parsed as SavedReview : null;
  } catch { return null; }
}

export async function deleteReview(id: string) {
  if (typeof id !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(id)) throw new Error('Invalid review identifier.');
  const database = await getEncryptedHistoryDb();
  await database.runAsync('DELETE FROM reviews WHERE id=?', id);
}

export async function clearReviews() {
  const database = await getEncryptedHistoryDb();
  await database.runAsync('DELETE FROM reviews');
  // Compact the encrypted database and truncate its write-ahead log after deletion.
  await database.execAsync('PRAGMA wal_checkpoint(TRUNCATE); VACUUM;');
}
