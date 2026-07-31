import { openDB, type IDBPDatabase, type DBSchema } from 'idb';
import type { Playlist, Track } from '../types';

const DB_NAME = 'wave-music-player';
const DB_VERSION = 1;

interface WaveDB extends DBSchema {
  tracks: {
    key: string;
    value: Track;
    indexes: { 'by-album': string; 'by-artist': string; 'by-addedAt': number };
  };
  files: {
    key: string; // track id
    value: Blob;
  };
  covers: {
    key: string; // coverKey
    value: Blob;
  };
  playlists: {
    key: string;
    value: Playlist;
  };
  meta: {
    key: string;
    value: unknown;
  };
}

let dbPromise: Promise<IDBPDatabase<WaveDB>> | null = null;

export function getDB(): Promise<IDBPDatabase<WaveDB>> {
  if (!dbPromise) {
    dbPromise = openDB<WaveDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('tracks')) {
          const store = db.createObjectStore('tracks', { keyPath: 'id' });
          store.createIndex('by-album', 'album');
          store.createIndex('by-artist', 'artist');
          store.createIndex('by-addedAt', 'addedAt');
        }
        if (!db.objectStoreNames.contains('files')) {
          db.createObjectStore('files');
        }
        if (!db.objectStoreNames.contains('covers')) {
          db.createObjectStore('covers');
        }
        if (!db.objectStoreNames.contains('playlists')) {
          db.createObjectStore('playlists', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('meta')) {
          db.createObjectStore('meta');
        }
      },
    });
  }
  return dbPromise;
}

export async function getAllTracks(): Promise<Track[]> {
  const db = await getDB();
  return db.getAll('tracks');
}

export async function putTrack(track: Track): Promise<void> {
  const db = await getDB();
  await db.put('tracks', track);
}

export async function deleteTrack(id: string): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(['tracks', 'files'], 'readwrite');
  await tx.objectStore('tracks').delete(id);
  await tx.objectStore('files').delete(id);
  await tx.done;
}

export async function putFile(id: string, blob: Blob): Promise<void> {
  const db = await getDB();
  await db.put('files', blob, id);
}

export async function getFile(id: string): Promise<Blob | undefined> {
  const db = await getDB();
  return db.get('files', id);
}

export async function putCover(key: string, blob: Blob): Promise<void> {
  const db = await getDB();
  await db.put('covers', blob, key);
}

export async function getCover(key: string): Promise<Blob | undefined> {
  const db = await getDB();
  return db.get('covers', key);
}

export async function getAllPlaylists(): Promise<Playlist[]> {
  const db = await getDB();
  return db.getAll('playlists');
}

export async function putPlaylist(playlist: Playlist): Promise<void> {
  const db = await getDB();
  await db.put('playlists', playlist);
}

export async function deletePlaylist(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('playlists', id);
}

export async function getMeta<T>(key: string): Promise<T | undefined> {
  const db = await getDB();
  return db.get('meta', key) as Promise<T | undefined>;
}

export async function setMeta<T>(key: string, value: T): Promise<void> {
  const db = await getDB();
  await db.put('meta', value, key);
}

export async function clearAllData(): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(['tracks', 'files', 'covers', 'playlists', 'meta'], 'readwrite');
  await Promise.all([
    tx.objectStore('tracks').clear(),
    tx.objectStore('files').clear(),
    tx.objectStore('covers').clear(),
    tx.objectStore('playlists').clear(),
    tx.objectStore('meta').clear(),
  ]);
  await tx.done;
}
