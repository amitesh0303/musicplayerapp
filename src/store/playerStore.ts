import { create } from 'zustand';
import type { RepeatMode, Track } from '../types';
import { audioEngine } from '../lib/audioEngine';
import { useToastStore } from './toastStore';

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

interface PlayerState {
  baseQueue: Track[];
  queue: Track[];
  currentIndex: number;
  isPlaying: boolean;
  isLoading: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  muted: boolean;
  shuffle: boolean;
  repeat: RepeatMode;
  queueLabel: string | null;
  onTrackStart?: (trackId: string) => void;

  currentTrack: () => Track | null;
  playQueue: (tracks: Track[], startIndex: number, label?: string) => Promise<void>;
  togglePlay: () => void;
  playPause: (play: boolean) => void;
  next: () => void;
  previous: () => void;
  seek: (seconds: number) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  removeFromQueue: (trackId: string) => void;
  addToQueueNext: (track: Track) => void;
  addToQueueEnd: (track: Track) => void;
  setOnTrackStart: (fn: (trackId: string) => void) => void;
}

async function loadIndex(get: () => PlayerState, set: (partial: Partial<PlayerState>) => void, index: number, autoplay: boolean) {
  const { queue } = get();
  const track = queue[index];
  if (!track) return;
  set({ isLoading: true, currentIndex: index, currentTime: 0, duration: track.duration });
  try {
    await audioEngine.load(track.id, autoplay);
    set({ isLoading: false, isPlaying: autoplay });
    get().onTrackStart?.(track.id);
  } catch {
    set({ isLoading: false, isPlaying: false });
    useToastStore.getState().push('error', `Couldn't play "${track.title}". The file may be missing.`);
  }
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  baseQueue: [],
  queue: [],
  currentIndex: -1,
  isPlaying: false,
  isLoading: false,
  currentTime: 0,
  duration: 0,
  volume: 0.85,
  muted: false,
  shuffle: false,
  repeat: 'off',
  queueLabel: null,

  currentTrack: () => {
    const { queue, currentIndex } = get();
    return queue[currentIndex] ?? null;
  },

  playQueue: async (tracks, startIndex, label) => {
    if (tracks.length === 0) return;
    const { shuffle } = get();
    let queue = tracks;
    let index = startIndex;
    if (shuffle) {
      const starter = tracks[startIndex];
      const rest = shuffleArray(tracks.filter((t) => t.id !== starter.id));
      queue = [starter, ...rest];
      index = 0;
    }
    set({ baseQueue: tracks, queue, queueLabel: label ?? null });
    await loadIndex(get, set, index, true);
  },

  togglePlay: () => {
    const { isPlaying, queue } = get();
    if (queue.length === 0) return;
    if (isPlaying) {
      audioEngine.pause();
      set({ isPlaying: false });
    } else {
      audioEngine.play();
      set({ isPlaying: true });
    }
  },

  playPause: (play) => {
    if (play) {
      audioEngine.play();
      set({ isPlaying: true });
    } else {
      audioEngine.pause();
      set({ isPlaying: false });
    }
  },

  next: () => {
    const { currentIndex, queue, repeat } = get();
    if (queue.length === 0) return;
    if (repeat === 'one') {
      audioEngine.seek(0);
      audioEngine.play();
      set({ isPlaying: true, currentTime: 0 });
      return;
    }
    if (currentIndex + 1 < queue.length) {
      void loadIndex(get, set, currentIndex + 1, true);
    } else if (repeat === 'all') {
      void loadIndex(get, set, 0, true);
    } else {
      audioEngine.pause();
      set({ isPlaying: false });
    }
  },

  previous: () => {
    const { currentIndex, queue } = get();
    if (queue.length === 0) return;
    const { currentTime } = get();
    if (currentTime > 3 && currentIndex >= 0) {
      audioEngine.seek(0);
      set({ currentTime: 0 });
      return;
    }
    if (currentIndex > 0) {
      void loadIndex(get, set, currentIndex - 1, true);
    } else {
      audioEngine.seek(0);
      set({ currentTime: 0 });
    }
  },

  seek: (seconds) => {
    audioEngine.seek(seconds);
    set({ currentTime: seconds });
  },

  setVolume: (volume) => {
    audioEngine.setVolume(volume);
    set({ volume, muted: false });
    audioEngine.setMuted(false);
  },

  toggleMute: () => {
    const { muted } = get();
    audioEngine.setMuted(!muted);
    set({ muted: !muted });
  },

  toggleShuffle: () => {
    const { shuffle, queue, currentIndex, baseQueue } = get();
    if (!shuffle) {
      const current = queue[currentIndex];
      if (!current) {
        set({ shuffle: true });
        return;
      }
      const rest = shuffleArray(queue.filter((t) => t.id !== current.id));
      set({ shuffle: true, queue: [current, ...rest], currentIndex: 0 });
    } else {
      const current = queue[currentIndex];
      const restored = baseQueue.length > 0 ? baseQueue : queue;
      const newIndex = current ? restored.findIndex((t) => t.id === current.id) : 0;
      set({ shuffle: false, queue: restored, currentIndex: Math.max(0, newIndex) });
    }
  },

  cycleRepeat: () => {
    const order: RepeatMode[] = ['off', 'all', 'one'];
    const next = order[(order.indexOf(get().repeat) + 1) % order.length];
    set({ repeat: next });
  },

  removeFromQueue: (trackId) => {
    const { queue, baseQueue, currentIndex } = get();
    const removingCurrent = queue[currentIndex]?.id === trackId;
    const newQueue = queue.filter((t) => t.id !== trackId);
    const newBase = baseQueue.filter((t) => t.id !== trackId);
    let newIndex = currentIndex;
    if (removingCurrent) {
      audioEngine.destroyCurrent();
      set({ isPlaying: false });
      newIndex = Math.min(currentIndex, newQueue.length - 1);
    } else {
      const removedBefore = queue.findIndex((t) => t.id === trackId) < currentIndex;
      if (removedBefore) newIndex = currentIndex - 1;
    }
    set({ queue: newQueue, baseQueue: newBase, currentIndex: newQueue.length ? newIndex : -1 });
    if (removingCurrent && newQueue.length > 0) {
      void loadIndex(get, set, Math.max(0, newIndex), false);
    }
  },

  addToQueueNext: (track) => {
    const { queue, currentIndex, baseQueue } = get();
    const queueCopy = [...queue];
    queueCopy.splice(currentIndex + 1, 0, track);
    set({ queue: queueCopy, baseQueue: [...baseQueue, track] });
    useToastStore.getState().push('info', `"${track.title}" will play next.`);
  },

  addToQueueEnd: (track) => {
    const { queue, baseQueue } = get();
    set({ queue: [...queue, track], baseQueue: [...baseQueue, track] });
    useToastStore.getState().push('info', `Added "${track.title}" to queue.`);
  },

  setOnTrackStart: (fn) => set({ onTrackStart: fn }),
}));

// Wire the singleton audio element's native events into store state exactly once.
let listenersInitialized = false;
export function initAudioListeners(): void {
  if (listenersInitialized) return;
  listenersInitialized = true;
  const { audio } = audioEngine;

  audio.addEventListener('timeupdate', () => {
    usePlayerStore.setState({ currentTime: audio.currentTime });
  });
  audio.addEventListener('durationchange', () => {
    if (Number.isFinite(audio.duration)) {
      usePlayerStore.setState({ duration: audio.duration });
    }
  });
  audio.addEventListener('play', () => {
    usePlayerStore.setState({ isPlaying: true });
  });
  audio.addEventListener('pause', () => {
    usePlayerStore.setState({ isPlaying: false });
  });
  audio.addEventListener('ended', () => {
    usePlayerStore.getState().next();
  });
  audio.addEventListener('waiting', () => {
    usePlayerStore.setState({ isLoading: true });
  });
  audio.addEventListener('canplay', () => {
    usePlayerStore.setState({ isLoading: false });
  });
}
