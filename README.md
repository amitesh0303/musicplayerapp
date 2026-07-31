# Wave — Offline Local Music Player

Wave is a fully offline, local-first music player that runs entirely in your browser. Import audio files from your device, and Wave builds a library with albums, artists, playlists, and favorites — all backed by **IndexedDB**, so your music and metadata persist across restarts with **no server, no account, and no network access required**.

![Tech](https://img.shields.io/badge/React-19-61dafb) ![Tech](https://img.shields.io/badge/TypeScript-strict-3178c6) ![Tech](https://img.shields.io/badge/Tailwind-v4-38bdf8) ![Tech](https://img.shields.io/badge/PWA-offline--ready-8b5cf6)

## Features

- **Local-only playback** — audio files are read via the File System Access APIs and stored as blobs in IndexedDB. Nothing is ever uploaded anywhere.
- **Automatic tagging** — reads embedded ID3/Vorbis/MP4 metadata (title, artist, album, year, track/disc number, embedded artwork) via `music-metadata`, with graceful fallback to the filename when tags are missing.
- **Library views** — Songs, Albums, Artists, Favorites, Playlists, and instant search.
- **Full playback engine** — play/pause, next/previous, seek, volume, mute, shuffle, and three repeat modes (off / all / one), plus an editable up-next queue.
- **Playlists** — create, rename, delete, and reorder-free add/remove of tracks.
- **Drag-and-drop import** — drop files or whole folders anywhere in the window to add them to your library; a folder picker and multi-file picker are also available from the top bar.
- **OS-level media controls** — integrates with the Media Session API so hardware media keys, lock-screen, and OS notification controls work.
- **Installable & offline-capable** — configured as a PWA (`vite-plugin-pwa`); once loaded, the app shell works fully offline and can be installed as a standalone app.
- **Polished dark UI** — custom-built component library (no UI kit), responsive layout, toast notifications, contextual menus, and smooth micro-interactions.

## Tech stack

- **React 19** + **TypeScript** (strict)
- **Vite** for dev/build tooling
- **Tailwind CSS v4** for styling
- **Zustand** for state (library store + player store)
- **idb** — a thin Promise wrapper over IndexedDB for tracks, files, cover art, playlists, and app metadata
- **music-metadata** for parsing audio tag metadata directly in the browser
- **lucide-react** for icons
- **vite-plugin-pwa** for the offline-capable service worker and web app manifest

## Getting started

```bash
npm install
npm run dev       # start the dev server
npm run build     # type-check and build for production
npm run preview   # preview the production build
npm run lint      # run oxlint
```

## How it works

1. **Import** — select files/folders (or drag-and-drop) from the top bar. Each audio file is parsed for tags and duration, embedded artwork is extracted and deduplicated by content hash, and the raw audio blob plus parsed metadata are written to IndexedDB.
2. **Browse** — the library store derives Albums and Artists groupings on the fly from the flat track list, so there's a single source of truth.
3. **Play** — a singleton `<audio>` element (outside of React) is driven by the player store. When a track is selected, its blob is fetched from IndexedDB and turned into an object URL for playback — audio is never re-encoded or streamed from a network.
4. **Persist** — playlists, favorites, and play counts are written back to IndexedDB immediately so your library survives a page reload or browser restart.

## Browser support

Wave relies on IndexedDB, the Web Audio `<audio>` element, and (optionally) the File System `webkitGetAsEntry` API for folder drag-and-drop, and the Media Session API for OS integration. It works best in current versions of Chrome, Edge, and Firefox.

## Privacy

No analytics, no telemetry, no network requests for your music or library data. Everything lives in your browser's local IndexedDB storage until you clear it.
