'use client';

import React, { useState } from 'react';
import { Archive, Download, Loader2, RefreshCw } from 'lucide-react';
import { DropZone } from './DropZone';
import { useFirebase } from '@/context/FirebaseContext';
import { saveCachedFiles } from '@/lib/fileCache';
import { formatBytes, stripExtension, triggerDownload } from '@/lib/siteConfig';

type OutputFormat = 'image/jpeg' | 'image/png' | 'image/webp' | 'image/avif';

interface ConvertedItem {
  filename: string;
  blob: Blob;
  previewUrl: string;
  originalSize: number;
  outputSize: number;
  width: number;
  height: number;
}

const FORMAT_EXT: Record<OutputFormat, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
};

function isHeicFile(file: File): boolean {
  const lower = file.name.toLowerCase();
  return (
    lower.endsWith('.heic') ||
    lower.endsWith('.heif') ||
    file.type === 'image/heic' ||
    file.type === 'image/heif'
  );
}

async function blobToImageElement(blob: Blob): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(blob);
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not decode image in this browser.'));
    };
    img.src = url;
  });
}

export function HeicAvifConverterTool() {
  const { settings } = useFirebase();
  const [files, setFiles] = useState<File[]>([]);
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('image/jpeg');
  const [quality, setQuality] = useState(90);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusLabel, setStatusLabel] = useState('');
  const [results, setResults] = useState<ConvertedItem[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFilesAccepted = (selected: File[]) => {
    setFiles(selected);
    setResults([]);
    setError(null);
    setNotice(null);
  };

  const handleConvert = async () => {
    if (files.length === 0) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    setResults([]);
    setProgress(5);

    const outItems: ConvertedItem[] = [];
    let avifFallbackTriggered = false;

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setStatusLabel(`Converting ${file.name} (${i + 1}/${files.length})...`);
        let sourceBlob: Blob = file;

        if (isHeicFile(file)) {
          setStatusLabel(`Decoding HEIC photo ${file.name} (${i + 1}/${files.length})...`);
          const heic2anyMod = await import('heic2any');
          const heic2any = heic2anyMod.default;
          const converted = await heic2any({
            blob: file,
            toType: outputFormat === 'image/png' ? 'image/png' : 'image/jpeg',
            quality: quality / 100,
          });
          sourceBlob = Array.isArray(converted) ? converted[0] : converted;
        }

        const img = await blobToImageElement(sourceBlob);
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas context unavailable.');

        if (outputFormat === 'image/jpeg') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0);

        let actualMime: OutputFormat = outputFormat;
        let finalBlob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, outputFormat, outputFormat === 'image/png' ? undefined : quality / 100)
        );

        // Some browsers silently fall back to image/png when image/avif encoding isn't natively supported
        if (outputFormat === 'image/avif' && (!finalBlob || finalBlob.type !== 'image/avif')) {
          avifFallbackTriggered = true;
          actualMime = 'image/webp';
          finalBlob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob(resolve, 'image/webp', quality / 100)
          );
        }

        if (!finalBlob) {
          throw new Error(`Failed to encode ${file.name}.`);
        }

        const filename = `${stripExtension(file.name)}.${FORMAT_EXT[actualMime]}`;
        outItems.push({
          filename,
          blob: finalBlob,
          previewUrl: URL.createObjectURL(finalBlob),
          originalSize: file.size,
          outputSize: finalBlob.size,
          width: canvas.width,
          height: canvas.height,
        });

        setProgress(Math.round(((i + 1) / files.length) * 100));
      }

      if (avifFallbackTriggered) {
        setNotice(
          'Your current browser does not natively support AVIF canvas encoding yet, so outputs were encoded as high-efficiency WebP instead.'
        );
      }

      setResults(outItems);
      void saveCachedFiles(
        'heic-avif-converter',
        outItems.map((item) => ({
          filename: item.filename,
          blob: item.blob,
          meta: `${item.width}×${item.height} · ${formatBytes(item.outputSize)}`,
        })),
        settings.fileCacheMinutes
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Conversion failed for one or more images.');
    } finally {
      setBusy(false);
    }
  };

  const downloadZip = async () => {
    if (results.length === 0) return;
    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();
    results.forEach((item) => zip.file(item.filename, item.blob));
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    triggerDownload(zipBlob, 'reliablz-heic-avif-converted.zip');
  };

  return (
    <div className="space-y-6">
      <DropZone
        accept=".heic,.heif,.avif,image/heic,image/heif,image/avif,image/jpeg,image/png,image/webp"
        acceptLabel="HEIC, HEIF, AVIF, JPG, PNG, WebP"
        quotaTier="always_free"
        toolKind="heic-avif-converter"
        allowMultipleOverride={true}
        onFilesAccepted={handleFilesAccepted}
        helperText="Convert Apple iPhone HEIC photos to JPG/PNG/WebP or decode & convert AVIF images locally."
      />

      {files.length > 0 && (
        <div className="space-y-4 rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="heic-format" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                Output Format
              </label>
              <select
                id="heic-format"
                value={outputFormat}
                onChange={(e) => setOutputFormat(e.target.value as OutputFormat)}
                className="rz-input mt-1.5 text-sm"
              >
                <option value="image/jpeg" className="bg-white dark:bg-[#1A1B1E]">JPG (Universal)</option>
                <option value="image/png" className="bg-white dark:bg-[#1A1B1E]">PNG (Lossless)</option>
                <option value="image/webp" className="bg-white dark:bg-[#1A1B1E]">WebP (Modern Web)</option>
                <option value="image/avif" className="bg-white dark:bg-[#1A1B1E]">AVIF (Next-Gen)</option>
              </select>
            </div>

            {outputFormat !== 'image/png' && (
              <div className="sm:col-span-2">
                <div className="flex justify-between text-xs">
                  <label htmlFor="heic-quality" className="font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                    Output Quality
                  </label>
                  <span className="tabular-nums text-[#18191B] dark:text-white">{quality}%</span>
                </div>
                <input
                  id="heic-quality"
                  type="range"
                  min={50}
                  max={100}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="mt-3 w-full accent-white cursor-pointer"
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-xs text-[#5F6268] dark:text-[#95979D]">
              Selected: <span className="font-semibold text-[#18191B] dark:text-white">{files.length}</span> file{files.length > 1 ? 's' : ''}
            </p>
            <button
              type="button"
              onClick={handleConvert}
              disabled={busy}
              className="btn-primary"
            >
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
              )}
              Convert {files.length} Image{files.length > 1 ? 's' : ''}
            </button>
          </div>

          {busy && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-[#5F6268] dark:text-[#95979D]">
                <span>{statusLabel}</span>
                <span className="tabular-nums text-[#18191B] dark:text-white">{progress}%</span>
              </div>
              <div className="rz-progress">
                <div className="rz-progress-fill" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}

          {notice && (
            <p className="rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-white dark:bg-[#1A1B1E] px-4 py-3 text-xs text-[#2E3035] dark:text-[#E4E5E7]">
              {notice}
            </p>
          )}

          {error && (
            <p role="alert" className="rounded-xl border border-amber-300/35 bg-amber-500/10 px-4 py-3 text-sm text-amber-900 dark:text-amber-100">
              {error}
            </p>
          )}
        </div>
      )}

      {results.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold text-[#18191B] dark:text-white">
              Converted {results.length} file{results.length > 1 ? 's' : ''}
            </p>
            {results.length > 1 && (
              <button type="button" onClick={downloadZip} className="btn-primary !px-4 !py-2 !text-xs">
                <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                Download All as ZIP
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((item) => (
              <div
                key={item.filename}
                className="flex flex-col justify-between rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#141519] p-3.5"
              >
                <img
                  src={item.previewUrl}
                  alt={item.filename}
                  className="h-40 w-full rounded-lg border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] object-contain"
                />
                <div className="mt-3">
                  <p className="truncate text-xs font-semibold text-[#18191B] dark:text-white">{item.filename}</p>
                  <p className="mt-0.5 text-[11px] text-[#5F6268] dark:text-[#95979D] tabular-nums">
                    {item.width}×{item.height} · {formatBytes(item.originalSize)} → {formatBytes(item.outputSize)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => triggerDownload(item.blob, item.filename)}
                  className="btn-secondary mt-3 w-full !py-2 !text-xs"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Download
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
