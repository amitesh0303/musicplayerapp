import { usePlayerStore } from '../store/playerStore';
import { resolveCoverUrl } from './objectUrlCache';

/**
 * Mirrors playback state into the OS-level Media Session (lock screen, hardware
 * keys, notification controls) so the app behaves like a native player even
 * though it's a offline web app.
 */
function setupMediaSession() {
  if (!('mediaSession' in navigator)) return;

  navigator.mediaSession.setActionHandler('play', () => usePlayerStore.getState().playPause(true));
  navigator.mediaSession.setActionHandler('pause', () => usePlayerStore.getState().playPause(false));
  navigator.mediaSession.setActionHandler('previoustrack', () => usePlayerStore.getState().previous());
  navigator.mediaSession.setActionHandler('nexttrack', () => usePlayerStore.getState().next());
  navigator.mediaSession.setActionHandler('seekto', (details) => {
    if (typeof details.seekTime === 'number') usePlayerStore.getState().seek(details.seekTime);
  });

  let lastTrackId: string | null = null;
  usePlayerStore.subscribe((state) => {
    const track = state.queue[state.currentIndex] ?? null;
    navigator.mediaSession.playbackState = state.isPlaying ? 'playing' : 'paused';

    if (!track) {
      navigator.mediaSession.metadata = null;
      lastTrackId = null;
      return;
    }
    if (track.id === lastTrackId) return;
    lastTrackId = track.id;

    const artwork: MediaImage[] = [];
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title,
      artist: track.artist,
      album: track.album,
      artwork,
    });

    if (track.coverKey) {
      resolveCoverUrl(track.coverKey).then((url) => {
        if (!url || lastTrackId !== track.id) return;
        navigator.mediaSession.metadata = new MediaMetadata({
          title: track.title,
          artist: track.artist,
          album: track.album,
          artwork: [{ src: url, sizes: '512x512', type: 'image/jpeg' }],
        });
      });
    }
  });
}

setupMediaSession();
