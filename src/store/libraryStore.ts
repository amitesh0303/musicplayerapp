import { create } from 'zustand';
import type { AlbumGroup, ArtistGroup, ImportProgress, Playlist, Track, ViewRoute } from '../types';
import {
  deletePlaylist,
  deleteTrack,
  getAllPlaylists,
  getAllTracks,
  putFile,
  putPlaylist,
  putTrack,
} from '../lib/db';
import { isAudioFile, parseTrackFile } from '../lib/metadata';
import { useToastStore } from './toastStore';
import { usePlayerStore } from './playerStore';

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

interface LibraryState {
  tracks: Track[];
  tracksById: Map<string, Track>;
  playlists: Playlist[];
  route: ViewRoute;
  hydrated: boolean;
  importProgress: ImportProgress;
  isDraggingFiles: boolean;

  hydrate: () => Promise<void>;
  importFiles: (files: File[]) => Promise<void>;
  removeTrack: (id: string) => Promise<void>;
  toggleFavorite: (id: string) => Promise<void>;
  registerPlay: (id: string) => Promise<void>;

  createPlaylist: (name: string) => Promise<Playlist>;
  renamePlaylist: (id: string, name: string) => Promise<void>;
  removePlaylist: (id: string) => Promise<void>;
  addToPlaylist: (playlistId: string, trackId: string) => Promise<void>;
  removeFromPlaylist: (playlistId: string, trackId: string) => Promise<void>;
  reorderPlaylist: (playlistId: string, trackIds: string[]) => Promise<void>;

  setRoute: (route: ViewRoute) => void;
  setDraggingFiles: (dragging: boolean) => void;

  getAlbums: () => AlbumGroup[];
  getArtists: () => ArtistGroup[];
}

export const useLibraryStore = create<LibraryState>((set, get) => ({
  tracks: [],
  tracksById: new Map(),
  playlists: [],
  route: { type: 'songs' },
  hydrated: false,
  importProgress: { active: false, total: 0, done: 0, failed: 0, currentName: '' },
  isDraggingFiles: false,

  hydrate: async () => {
    if (get().hydrated) return;
    const [tracks, playlists] = await Promise.all([getAllTracks(), getAllPlaylists()]);
    tracks.sort((a, b) => a.title.localeCompare(b.title));
    set({
      tracks,
      tracksById: new Map(tracks.map((t) => [t.id, t])),
      playlists,
      hydrated: true,
    });
  },

  importFiles: async (files: File[]) => {
    const audioFiles = files.filter(isAudioFile);
    if (audioFiles.length === 0) {
      useToastStore.getState().push('error', 'No supported audio files found in that selection.');
      return;
    }

    set({
      importProgress: { active: true, total: audioFiles.length, done: 0, failed: 0, currentName: '' },
    });

    const newTracks: Track[] = [];

    for (const file of audioFiles) {
      set((s) => ({ importProgress: { ...s.importProgress, currentName: file.name } }));
      try {
        const { track: parsed } = await parseTrackFile(file);
        const id = makeId();
        const track: Track = {
          ...parsed,
          id,
          addedAt: Date.now(),
          favorite: false,
          playCount: 0,
          lastPlayedAt: null,
        };
        await putFile(id, file);
        await putTrack(track);
        newTracks.push(track);
        set((s) => ({
          importProgress: { ...s.importProgress, done: s.importProgress.done + 1 },
        }));
      } catch {
        set((s) => ({
          importProgress: { ...s.importProgress, done: s.importProgress.done + 1, failed: s.importProgress.failed + 1 },
        }));
      }
    }

    set((s) => {
      const merged = [...s.tracks, ...newTracks].sort((a, b) => a.title.localeCompare(b.title));
      return {
        tracks: merged,
        tracksById: new Map(merged.map((t) => [t.id, t])),
      };
    });

    const { failed, total } = get().importProgress;
    set((s) => ({ importProgress: { ...s.importProgress, active: false } }));
    if (newTracks.length > 0) {
      useToastStore
        .getState()
        .push('success', `Added ${newTracks.length} song${newTracks.length === 1 ? '' : 's'} to your library.`);
    }
    if (failed > 0) {
      useToastStore.getState().push('error', `Couldn't import ${failed} of ${total} file${total === 1 ? '' : 's'}.`);
    }
  },

  removeTrack: async (id: string) => {
    await deleteTrack(id);
    set((s) => {
      const tracks = s.tracks.filter((t) => t.id !== id);
      const playlists = s.playlists.map((p) => ({ ...p, trackIds: p.trackIds.filter((tid) => tid !== id) }));
      return { tracks, tracksById: new Map(tracks.map((t) => [t.id, t])), playlists };
    });
    for (const playlist of get().playlists) {
      await putPlaylist(playlist);
    }
    usePlayerStore.getState().removeFromQueue(id);
  },

  toggleFavorite: async (id: string) => {
    const track = get().tracksById.get(id);
    if (!track) return;
    const updated = { ...track, favorite: !track.favorite };
    await putTrack(updated);
    set((s) => {
      const tracks = s.tracks.map((t) => (t.id === id ? updated : t));
      return { tracks, tracksById: new Map(tracks.map((t) => [t.id, t])) };
    });
  },

  registerPlay: async (id: string) => {
    const track = get().tracksById.get(id);
    if (!track) return;
    const updated = { ...track, playCount: track.playCount + 1, lastPlayedAt: Date.now() };
    await putTrack(updated);
    set((s) => {
      const tracks = s.tracks.map((t) => (t.id === id ? updated : t));
      return { tracks, tracksById: new Map(tracks.map((t) => [t.id, t])) };
    });
  },

  createPlaylist: async (name: string) => {
    const playlist: Playlist = {
      id: makeId(),
      name: name.trim() || 'New Playlist',
      trackIds: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    await putPlaylist(playlist);
    set((s) => ({ playlists: [...s.playlists, playlist] }));
    return playlist;
  },

  renamePlaylist: async (id: string, name: string) => {
    const playlist = get().playlists.find((p) => p.id === id);
    if (!playlist) return;
    const updated = { ...playlist, name: name.trim() || playlist.name, updatedAt: Date.now() };
    await putPlaylist(updated);
    set((s) => ({ playlists: s.playlists.map((p) => (p.id === id ? updated : p)) }));
  },

  removePlaylist: async (id: string) => {
    await deletePlaylist(id);
    set((s) => ({ playlists: s.playlists.filter((p) => p.id !== id) }));
  },

  addToPlaylist: async (playlistId: string, trackId: string) => {
    const playlist = get().playlists.find((p) => p.id === playlistId);
    if (!playlist || playlist.trackIds.includes(trackId)) return;
    const updated = { ...playlist, trackIds: [...playlist.trackIds, trackId], updatedAt: Date.now() };
    await putPlaylist(updated);
    set((s) => ({ playlists: s.playlists.map((p) => (p.id === playlistId ? updated : p)) }));
    useToastStore.getState().push('success', `Added to "${playlist.name}".`);
  },

  removeFromPlaylist: async (playlistId: string, trackId: string) => {
    const playlist = get().playlists.find((p) => p.id === playlistId);
    if (!playlist) return;
    const updated = { ...playlist, trackIds: playlist.trackIds.filter((id) => id !== trackId), updatedAt: Date.now() };
    await putPlaylist(updated);
    set((s) => ({ playlists: s.playlists.map((p) => (p.id === playlistId ? updated : p)) }));
  },

  reorderPlaylist: async (playlistId: string, trackIds: string[]) => {
    const playlist = get().playlists.find((p) => p.id === playlistId);
    if (!playlist) return;
    const updated = { ...playlist, trackIds, updatedAt: Date.now() };
    await putPlaylist(updated);
    set((s) => ({ playlists: s.playlists.map((p) => (p.id === playlistId ? updated : p)) }));
  },

  setRoute: (route) => set({ route }),
  setDraggingFiles: (isDraggingFiles) => set({ isDraggingFiles }),

  getAlbums: () => {
    const { tracks } = get();
    const groups = new Map<string, AlbumGroup>();
    for (const track of tracks) {
      const key = `${track.albumArtist}::${track.album}`;
      let group = groups.get(key);
      if (!group) {
        group = { key, album: track.album, albumArtist: track.albumArtist, coverKey: track.coverKey, tracks: [], year: track.year };
        groups.set(key, group);
      }
      group.tracks.push(track);
      if (!group.coverKey && track.coverKey) group.coverKey = track.coverKey;
      if (group.year == null && track.year != null) group.year = track.year;
    }
    for (const group of groups.values()) {
      group.tracks.sort((a, b) => (a.discNo ?? 0) - (b.discNo ?? 0) || (a.trackNo ?? 0) - (b.trackNo ?? 0) || a.title.localeCompare(b.title));
    }
    return Array.from(groups.values()).sort((a, b) => a.album.localeCompare(b.album));
  },

  getArtists: () => {
    const { tracks } = get();
    const albums = get().getAlbums();
    const groups = new Map<string, ArtistGroup>();
    for (const track of tracks) {
      const key = track.artist;
      let group = groups.get(key);
      if (!group) {
        group = { key, artist: track.artist, trackCount: 0, albumCount: 0, tracks: [], albums: [] };
        groups.set(key, group);
      }
      group.tracks.push(track);
      group.trackCount += 1;
    }
    for (const album of albums) {
      const group = groups.get(album.albumArtist);
      if (group) group.albums.push(album);
    }
    for (const group of groups.values()) {
      group.albumCount = group.albums.length;
    }
    return Array.from(groups.values()).sort((a, b) => a.artist.localeCompare(b.artist));
  },
}));
