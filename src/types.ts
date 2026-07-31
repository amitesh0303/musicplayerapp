export interface Track {
  id: string;
  title: string;
  artist: string;
  albumArtist: string;
  album: string;
  genre: string;
  year: number | null;
  trackNo: number | null;
  discNo: number | null;
  duration: number; // seconds
  coverKey: string | null; // key into the `covers` store, shared across an album
  fileName: string;
  fileSize: number;
  mimeType: string;
  addedAt: number;
  favorite: boolean;
  playCount: number;
  lastPlayedAt: number | null;
}

export interface Playlist {
  id: string;
  name: string;
  trackIds: string[];
  createdAt: number;
  updatedAt: number;
}

export interface AlbumGroup {
  key: string;
  album: string;
  albumArtist: string;
  coverKey: string | null;
  tracks: Track[];
  year: number | null;
}

export interface ArtistGroup {
  key: string;
  artist: string;
  trackCount: number;
  albumCount: number;
  tracks: Track[];
  albums: AlbumGroup[];
}

export type RepeatMode = 'off' | 'all' | 'one';

export type ViewRoute =
  | { type: 'songs' }
  | { type: 'albums' }
  | { type: 'album'; key: string }
  | { type: 'artists' }
  | { type: 'artist'; key: string }
  | { type: 'playlists' }
  | { type: 'playlist'; id: string }
  | { type: 'favorites' }
  | { type: 'search'; query: string };

export interface ImportProgress {
  active: boolean;
  total: number;
  done: number;
  failed: number;
  currentName: string;
}

export interface ToastMessage {
  id: string;
  kind: 'info' | 'success' | 'error';
  text: string;
}
