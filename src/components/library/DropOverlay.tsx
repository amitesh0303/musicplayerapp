import { useEffect, useState } from 'react';
import { UploadCloud } from 'lucide-react';
import { useLibraryStore } from '../../store/libraryStore';

async function collectFilesFromDataTransfer(dataTransfer: DataTransfer): Promise<File[]> {
  const files: File[] = [];
  const items = Array.from(dataTransfer.items);

  const entries = items
    .map((item) => (item.webkitGetAsEntry ? item.webkitGetAsEntry() : null))
    .filter((entry): entry is FileSystemEntry => Boolean(entry));

  if (entries.length === 0) {
    return Array.from(dataTransfer.files);
  }

  async function walk(entry: FileSystemEntry): Promise<void> {
    if (entry.isFile) {
      const file = await new Promise<File>((resolve, reject) => (entry as FileSystemFileEntry).file(resolve, reject));
      files.push(file);
    } else if (entry.isDirectory) {
      const reader = (entry as FileSystemDirectoryEntry).createReader();
      const readAll = (): Promise<FileSystemEntry[]> =>
        new Promise((resolve, reject) => reader.readEntries(resolve, reject));
      let batch = await readAll();
      while (batch.length > 0) {
        await Promise.all(batch.map(walk));
        batch = await readAll();
      }
    }
  }

  await Promise.all(entries.map(walk));
  return files;
}

export function DropOverlay() {
  const [dragging, setDragging] = useState(false);
  const importFiles = useLibraryStore((s) => s.importFiles);

  useEffect(() => {
    let dragCounter = 0;

    const onDragEnter = (e: DragEvent) => {
      if (!e.dataTransfer?.types.includes('Files')) return;
      dragCounter += 1;
      setDragging(true);
    };
    const onDragOver = (e: DragEvent) => {
      if (!e.dataTransfer?.types.includes('Files')) return;
      e.preventDefault();
    };
    const onDragLeave = () => {
      dragCounter = Math.max(0, dragCounter - 1);
      if (dragCounter === 0) setDragging(false);
    };
    const onDrop = (e: DragEvent) => {
      e.preventDefault();
      dragCounter = 0;
      setDragging(false);
      if (e.dataTransfer) {
        void collectFilesFromDataTransfer(e.dataTransfer).then((files) => {
          if (files.length > 0) void importFiles(files);
        });
      }
    };

    window.addEventListener('dragenter', onDragEnter);
    window.addEventListener('dragover', onDragOver);
    window.addEventListener('dragleave', onDragLeave);
    window.addEventListener('drop', onDrop);
    return () => {
      window.removeEventListener('dragenter', onDragEnter);
      window.removeEventListener('dragover', onDragOver);
      window.removeEventListener('dragleave', onDragLeave);
      window.removeEventListener('drop', onDrop);
    };
  }, [importFiles]);

  if (!dragging) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-violet-500/60 bg-violet-500/10 px-16 py-14">
        <UploadCloud size={40} className="text-violet-300" strokeWidth={1.5} />
        <p className="text-lg font-medium text-white">Drop to add to your library</p>
        <p className="text-sm text-zinc-400">MP3, FLAC, WAV, OGG, M4A, AAC — files stay on this device</p>
      </div>
    </div>
  );
}
