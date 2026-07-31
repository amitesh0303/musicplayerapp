import { useEffect } from 'react';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { NowPlayingBar } from './components/player/NowPlayingBar';
import { MainView } from './components/layout/MainView';
import { useLibraryStore } from './store/libraryStore';
import { usePlayerStore } from './store/playerStore';
import { ToastHost } from './components/ui/ToastHost';
import { DropOverlay } from './components/library/DropOverlay';

function App() {
  const hydrate = useLibraryStore((s) => s.hydrate);

  useEffect(() => {
    hydrate();
    usePlayerStore.getState().setOnTrackStart((id) => {
      void useLibraryStore.getState().registerPlay(id);
    });
  }, [hydrate]);

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-zinc-950 text-zinc-100">
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <TopBar />
          <MainView />
        </div>
      </div>
      <NowPlayingBar />
      <ToastHost />
      <DropOverlay />
    </div>
  );
}

export default App;
