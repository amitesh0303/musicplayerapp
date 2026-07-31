import { getFile } from './db';

/**
 * Thin wrapper around a single <audio> element plus the object-URL lifecycle
 * for whichever track is currently loaded. Kept outside React so playback
 * survives re-renders and there is exactly one media session.
 */
class AudioEngine {
  readonly audio: HTMLAudioElement;
  private currentUrl: string | null = null;
  private currentTrackId: string | null = null;

  constructor() {
    this.audio = new Audio();
    this.audio.preload = 'auto';
  }

  getCurrentTrackId(): string | null {
    return this.currentTrackId;
  }

  async load(trackId: string, autoplay: boolean): Promise<void> {
    const blob = await getFile(trackId);
    if (!blob) throw new Error('Audio file missing from local storage.');

    if (this.currentUrl) {
      URL.revokeObjectURL(this.currentUrl);
      this.currentUrl = null;
    }

    const url = URL.createObjectURL(blob);
    this.currentUrl = url;
    this.currentTrackId = trackId;
    this.audio.src = url;
    this.audio.currentTime = 0;

    if (autoplay) {
      await this.audio.play().catch(() => {
        /* Autoplay can be blocked until a user gesture; UI reflects paused state. */
      });
    }
  }

  play(): Promise<void> {
    return this.audio.play().catch(() => {});
  }

  pause(): void {
    this.audio.pause();
  }

  seek(seconds: number): void {
    if (Number.isFinite(seconds)) {
      this.audio.currentTime = Math.max(0, Math.min(seconds, this.audio.duration || seconds));
    }
  }

  setVolume(volume: number): void {
    this.audio.volume = Math.max(0, Math.min(1, volume));
  }

  setMuted(muted: boolean): void {
    this.audio.muted = muted;
  }

  destroyCurrent(): void {
    if (this.currentUrl) {
      URL.revokeObjectURL(this.currentUrl);
      this.currentUrl = null;
    }
    this.currentTrackId = null;
    this.audio.removeAttribute('src');
    this.audio.load();
  }
}

export const audioEngine = new AudioEngine();
