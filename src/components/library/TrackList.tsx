import type { Track } from '../../types';
import { TrackRow } from './TrackRow';

interface TrackListProps {
  tracks: Track[];
  queueLabel?: string;
  showAlbum?: boolean;
  showIndex?: boolean;
  onRemoveFromPlaylist?: (trackId: string) => void;
}

export function TrackList({ tracks, queueLabel, showAlbum = true, showIndex = true, onRemoveFromPlaylist }: TrackListProps) {
  return (
    <div className="flex flex-col gap-0.5">
      {tracks.map((track, index) => (
        <TrackRow
          key={track.id}
          track={track}
          index={index}
          tracks={tracks}
          queueLabel={queueLabel}
          showAlbum={showAlbum}
          showIndex={showIndex}
          onRemoveFromPlaylist={onRemoveFromPlaylist ? () => onRemoveFromPlaylist(track.id) : undefined}
        />
      ))}
    </div>
  );
}
