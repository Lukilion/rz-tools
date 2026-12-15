'use client';

import React, { useState } from 'react';
import { Archive, Download, FolderOpen, Loader2, Trash2 } from 'lucide-react';
import { DropZone } from './DropZone';
import { useFirebase } from '@/context/FirebaseContext';
import { saveCachedFiles } from '@/lib/fileCache';
import { formatBytes, triggerDownload } from '@/lib/siteConfig';

type ZipMode = 'zip' | 'unzip';

interface ZipEntryItem {
  name: string;
  size: number;
  isDir: boolean;
  extract: () => Promise<Blob>;
}

export function ZipUnzipTool() {
  const { settings } = useFirebase();
  const [mode, setMode] = useState<ZipMode>('zip');

  // Create ZIP state
  const [filesToZip, setFilesToZip] = useState<File[]>([]);
  const [archiveName, setArchiveName] = useState('reliablz-archive.zip');
  const [compressionLevel, setCompressionLevel] = useState(6);
  const [zipping, setZipping] = useState(false);
  const [progress, setProgress] = useState(0);
  const [createdInfo, setCreatedInfo] = useState<{ filename: string; size: number } | null>(null);

  // Unzip state
  const [zipFileName, setZipFileName] = useState<string | null>(null);
  const [entries, setEntries] = useState<ZipEntryItem[]>([]);
  const [readingZip, setReadingZip] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAddFilesToZip = (files: File[]) => {
    setFilesToZip((prev) => [...prev, ...files]);
    setCreatedInfo(null);
    setError(null);
  };

  const handleCreateZip = async () => {
    if (filesToZip.length === 0) return;
    setZipping(true);
    setError(null);
    setProgress(10);

    try {
      const JSZip = (await import('jszip')).default;
      const zip = new JSZip();
      filesToZip.forEach((file) => {
        zip.file(file.name, file);
      });

      const blob = await zip.generateAsync(
        {
          type: 'blob',
          compression: compressionLevel > 0 ? 'DEFLATE' : 'STORE',
          compressionOptions: { level: compressionLevel },
        },
        (meta) => {
          setProgress(Math.max(10, Math.round(meta.percent)));
        }
      );

      const cleanName = archiveName.trim().endsWith('.zip')
        ? archiveName.trim()
        : `${archiveName.trim() || 'reliablz-archive'}.zip`;

      void saveCachedFiles(
        'zip-unzip-archive',
        [{ filename: cleanName, blob, meta: `${filesToZip.length} files · ${formatBytes(blob.size)}` }],
        settings.fileCacheMinutes
      );

      triggerDownload(blob, cleanName);
      setCreatedInfo({ filename: cleanName, size: blob.size });
      setProgress(100);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to compress ZIP archive.');
    } finally {
      setZipping(false);
    }
  };

  const handleInspectZip = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setZipFileName(file.name);
    setEntries([]);
    setError(null);
    setReadingZip(true);

    try {
      const JSZip = (await import('jszip')).default;
      const zip = await JSZip.loadAsync(file);
      const list: ZipEntryItem[] = [];

      zip.forEach((relativePath, entry) => {
        if (entry.dir) return;
        // Access uncompressed size from internal metadata if available
        const metaSize = (entry as unknown as { _data?: { uncompressedSize?: number } })._data
          ?.uncompressedSize;
        list.push({
          name: relativePath,
          size: typeof metaSize === 'number' ? metaSize : 0,
          isDir: entry.dir,
          extract: () => entry.async('blob'),
        });
      });

      setEntries(list);
      if (list.length === 0) {
        setError('This ZIP archive appears to be empty.');
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not read this ZIP file. Encrypted or corrupted archives are not supported.'
      );
    } finally {
      setReadingZip(false);
    }
  };

  const downloadEntry = async (entry: ZipEntryItem) => {
    const blob = await entry.extract();
    const baseName = entry.name.split('/').pop() || entry.name;
    triggerDownload(blob, baseName);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setMode('zip');
            setError(null);
          }}
          className={mode === 'zip' ? 'btn-primary !px-4 !py-2 !text-xs' : 'btn-secondary !px-4 !py-2 !text-xs'}
        >
          <Archive className="h-3.5 w-3.5" aria-hidden="true" />
          Create ZIP Archive
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('unzip');
            setError(null);
          }}
          className={mode === 'unzip' ? 'btn-primary !px-4 !py-2 !text-xs' : 'btn-secondary !px-4 !py-2 !text-xs'}
        >
          <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
          Inspect &amp; Unzip Archive
        </button>
      </div>

      {mode === 'zip' ? (
        <div className="space-y-5">
          <DropZone
            accept="*/*"
            acceptLabel="Any files (documents, images, code, media)"
            quotaTier="always_free"
            toolKind="zip-unzip-archive"
            allowMultipleOverride={true}
            onFilesAccepted={handleAddFilesToZip}
            helperText="Bundle and compress multiple files into a standard .zip archive completely offline."
          />

          {filesToZip.length > 0 && (
            <div className="space-y-4 rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="zip-name" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                    Archive Filename
                  </label>
                  <input
                    id="zip-name"
                    type="text"
                    value={archiveName}
                    onChange={(e) => setArchiveName(e.target.value)}
                    placeholder="e.g. client-assets-2026.zip"
                    className="rz-input mt-1"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs text-[#5F6268] dark:text-[#95979D]">
                    <label htmlFor="zip-level">Compression Level</label>
                    <span className="tabular-nums text-[#18191B] dark:text-white">
                      {compressionLevel === 0 ? 'Store (Fastest)' : `Deflate ${compressionLevel}`}
                    </span>
                  </div>
                  <input
                    id="zip-level"
                    type="range"
                    min={0}
                    max={9}
                    value={compressionLevel}
                    onChange={(e) => setCompressionLevel(Number(e.target.value))}
                    className="mt-3 w-full accent-white"
                  />
                </div>
              </div>

              <div className="max-h-52 space-y-1.5 overflow-y-auto rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#141519] p-3">
                {filesToZip.map((f, idx) => (
                  <div
                    key={`${f.name}-${idx}`}
                    className="flex items-center justify-between gap-2 text-xs text-[#2E3035] dark:text-[#E4E5E7]"
                  >
                    <span className="truncate">{f.name}</span>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-[#5F6268] dark:text-[#95979D] tabular-nums">{formatBytes(f.size)}</span>
                      <button
                        type="button"
                        onClick={() => setFilesToZip((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label={`Remove ${f.name}`}
                        className="text-[#5F6268] dark:text-[#95979D] hover:text-amber-200 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setFilesToZip([])}
                  className="btn-secondary !px-3.5 !py-2 !text-xs"
                >
                  Clear List
                </button>
                <button
                  type="button"
                  onClick={handleCreateZip}
                  disabled={zipping}
                  className="btn-primary"
                >
                  {zipping ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Download className="h-4 w-4" aria-hidden="true" />
                  )}
                  Create &amp; Download ZIP ({filesToZip.length})
                </button>
              </div>

              {zipping && (
                <div className="rz-progress">
                  <div className="rz-progress-fill" style={{ width: `${progress}%` }} />
                </div>
              )}

              {createdInfo && (
                <p className="text-xs text-[#2E3035] dark:text-[#E4E5E7]">
                  Saved <span className="font-semibold text-[#18191B] dark:text-white">{createdInfo.filename}</span> ({formatBytes(createdInfo.size)}).
                </p>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          <DropZone
            accept=".zip,application/zip,application/x-zip-compressed"
            acceptLabel="ZIP archive (.zip)"
            quotaTier="always_free"
            toolKind="zip-unzip-archive"
            allowMultipleOverride={false}
            onFilesAccepted={(files) => void handleInspectZip(files)}
            helperText="Inspect files inside any .zip archive and extract individual files directly in your browser."
          />

          {readingZip && (
            <p className="flex items-center gap-2 text-sm text-[#2E3035] dark:text-[#E4E5E7]">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Reading ZIP contents...
            </p>
          )}

          {entries.length > 0 && (
            <div className="space-y-3 rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-[#18191B] dark:text-white">{zipFileName}</span>
                <span className="text-xs text-[#5F6268] dark:text-[#95979D] tabular-nums">
                  {entries.length} file{entries.length === 1 ? '' : 's'}
                </span>
              </div>

              <div className="max-h-80 divide-y divide-[#E4E5E7] dark:divide-[#2A2C30] overflow-y-auto rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#141519]">
                {entries.map((entry) => (
                  <div
                    key={entry.name}
                    className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-mono text-[#2E3035] dark:text-[#E4E5E7]">{entry.name}</p>
                      {entry.size > 0 && (
                        <p className="text-[11px] text-[#5F6268] dark:text-[#95979D] tabular-nums">
                          {formatBytes(entry.size)}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => void downloadEntry(entry)}
                      className="btn-secondary !px-3 !py-1.5 !text-xs shrink-0"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Extract
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {error && (
        <p role="alert" className="rounded-xl border border-amber-300/35 bg-amber-500/10 px-4 py-3 text-sm text-amber-900 dark:text-amber-100">
          {error}
        </p>
      )}
    </div>
  );
}
