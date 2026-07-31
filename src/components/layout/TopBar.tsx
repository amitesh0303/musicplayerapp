import { useRef, useState } from 'react';
import { FolderPlus, Search, Upload, X } from 'lucide-react';
import { useLibraryStore } from '../../store/libraryStore';

export function TopBar() {
  const importFiles = useLibraryStore((s) => s.importFiles);
  const route = useLibraryStore((s) => s.route);
  const setRoute = useLibraryStore((s) => s.setRoute);
  const importProgress = useLibraryStore((s) => s.importProgress);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(route.type === 'search' ? route.query : '');

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    void importFiles(Array.from(fileList));
  };

  const handleQueryChange = (value: string) => {
    setQuery(value);
    if (value.trim()) {
      setRoute({ type: 'search', query: value });
    } else if (route.type === 'search') {
      setRoute({ type: 'songs' });
    }
  };

  return (
    <header className="flex shrink-0 items-center gap-3 border-b border-white/5 bg-zinc-950/40 px-6 py-3.5">
      <div className="relative flex-1 max-w-md">
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
        <input
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          placeholder="Search songs, albums, artists..."
          className="w-full rounded-full border border-white/5 bg-white/[0.04] py-2 pl-9 pr-9 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition-colors focus:border-violet-500/50 focus:bg-white/[0.06]"
        />
        {query && (
          <button
            onClick={() => handleQueryChange('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-zinc-500 hover:text-zinc-200"
            aria-label="Clear search"
          >
            <X size={14} />
          </button>
        )}
      </div>

      <div className="ml-auto flex items-center gap-2">
        {importProgress.active && (
          <span className="mr-1 text-xs text-zinc-400">
            Importing {importProgress.done}/{importProgress.total}…
          </span>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*,.mp3,.flac,.wav,.ogg,.m4a,.aac,.opus"
          multiple
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = '';
          }}
        />
        <input
          ref={folderInputRef}
          type="file"
          multiple
          className="hidden"
          // @ts-expect-error non-standard attribute for folder selection, supported by Chromium/Firefox
          webkitdirectory="true"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = '';
          }}
        />
        <button
          onClick={() => folderInputRef.current?.click()}
          className="flex items-center gap-1.5 rounded-full border border-white/5 bg-white/[0.04] px-3.5 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-white/[0.08] hover:text-white"
        >
          <FolderPlus size={15} />
          Add Folder
        </button>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-3.5 py-2 text-sm font-medium text-white shadow-md shadow-violet-950/40 transition-opacity hover:opacity-90"
        >
          <Upload size={15} />
          Add Songs
        </button>
      </div>
    </header>
  );
}
