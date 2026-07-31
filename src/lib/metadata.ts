import { parseBlob } from 'music-metadata';
import type { Track } from '../types';
import { putCover } from './db';

const AUDIO_EXTENSIONS = ['.mp3', '.flac', '.wav', '.ogg', '.m4a', '.aac', '.opus', '.weba', '.oga'];

export function isAudioFile(file: File): boolean {
  if (file.type.startsWith('audio/')) return true;
  const lower = file.name.toLowerCase();
  return AUDIO_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

function hashCover(bytes: Uint8Array): string {
  // Cheap, deterministic non-crypto hash so identical album art shares one cover record.
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < bytes.length; i++) {
    h1 = Math.imul(h1 ^ bytes[i], 2654435761);
    h2 = Math.imul(h2 ^ bytes[i], 1597334677);
  }
  h1 = (h1 ^ (h1 >>> 16)) >>> 0;
  h2 = (h2 ^ (h2 >>> 16)) >>> 0;
  return `${h1.toString(36)}${h2.toString(36)}${bytes.length}`;
}

export interface ParsedTrack {
  track: Omit<Track, 'id' | 'addedAt' | 'favorite' | 'playCount' | 'lastPlayedAt'>;
}

export async function parseTrackFile(file: File): Promise<ParsedTrack> {
  const fallbackTitle = file.name.replace(/\.[^/.]+$/, '');
  let common: Record<string, unknown> = {};
  let format: Record<string, unknown> = {};
  let coverKey: string | null = null;

  try {
    const metadata = await parseBlob(file, { duration: true, skipCovers: false });
    common = metadata.common as unknown as Record<string, unknown>;
    format = metadata.format as unknown as Record<string, unknown>;

    const picture = metadata.common.picture?.[0];
    if (picture) {
      const bytes = picture.data instanceof Uint8Array ? picture.data : new Uint8Array(picture.data);
      coverKey = hashCover(bytes);
      const blob = new Blob([bytes.slice().buffer], { type: picture.format || 'image/jpeg' });
      await putCover(coverKey, blob);
    }
  } catch {
    // Corrupt tags or unsupported edge case — fall back to filename-derived metadata
    // so the file still imports and plays.
  }

  const title = (common.title as string) || fallbackTitle;
  const artist = (common.artist as string) || (common.albumartist as string) || 'Unknown Artist';
  const albumArtist = (common.albumartist as string) || artist;
  const album = (common.album as string) || 'Unknown Album';
  const genre = Array.isArray(common.genre) && common.genre.length > 0 ? common.genre[0] : 'Unknown Genre';
  const year = (common.year as number) ?? null;
  const trackNo = (common.track as { no?: number } | undefined)?.no ?? null;
  const discNo = (common.disk as { no?: number } | undefined)?.no ?? null;
  const duration = (format.duration as number) || 0;

  return {
    track: {
      title,
      artist,
      albumArtist,
      album,
      genre,
      year,
      trackNo,
      discNo,
      duration,
      coverKey,
      fileName: file.name,
      fileSize: file.size,
      mimeType: file.type || 'audio/mpeg',
    },
  };
}
