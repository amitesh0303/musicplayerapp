import { useLibraryStore } from '../../store/libraryStore';
import { SongsView } from '../library/SongsView';
import { AlbumsView } from '../library/AlbumsView';
import { AlbumView } from '../library/AlbumView';
import { ArtistsView } from '../library/ArtistsView';
import { ArtistView } from '../library/ArtistView';
import { FavoritesView } from '../library/FavoritesView';
import { PlaylistsView } from '../library/PlaylistsView';
import { PlaylistView } from '../library/PlaylistView';
import { SearchView } from '../library/SearchView';

export function MainView() {
  const route = useLibraryStore((s) => s.route);

  return (
    <main className="flex flex-1 flex-col overflow-hidden">
      {route.type === 'songs' && <SongsView />}
      {route.type === 'albums' && <AlbumsView />}
      {route.type === 'album' && <AlbumView albumKey={route.key} />}
      {route.type === 'artists' && <ArtistsView />}
      {route.type === 'artist' && <ArtistView artistKey={route.key} />}
      {route.type === 'favorites' && <FavoritesView />}
      {route.type === 'playlists' && <PlaylistsView />}
      {route.type === 'playlist' && <PlaylistView playlistId={route.id} />}
      {route.type === 'search' && <SearchView query={route.query} />}
    </main>
  );
}
