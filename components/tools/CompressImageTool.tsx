'use client';

import React, { useEffect, useState } from 'react';
import { Download, Loader2, Minimize2, Package, Trash2 } from 'lucide-react';
import { DropZone } from '@/components/tools/DropZone';
import { useFirebase } from '@/context/FirebaseContext';
import { useQuota } from '@/context/QuotaContext';
import { saveCachedFiles } from '@/lib/fileCache';
import { canvasToBlob, downloadFilesAsZip, loadImageFromBlob } from '@/lib/imageUtils';
import { formatBytes, stripExtension, triggerDownload } from '@/lib/siteConfig';

type OutputType = 'image/webp' | 'image/jpeg' | 'image/png';

interface CompressedItem {
  filename: string;
  originalSize: number;
  outputSize: number;
  savedPercent: number;
  width: number;
  height: number;
  blob: Blob;
  previewUrl: string;
}

export function CompressImageTool() {
  const { settings } = useFirebase();
  const { canRunSession, consumeSession, openUpgradeModal } = useQuota();
  const [files, setFiles] = useState<File[]>([]);
  const [quality, setQuality] = useState<number>(74);
  const [outputType, setOutputType] = useState<OutputType>('image/webp');
  const [maxWidth, setMaxWidth] = useState<string>('');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<CompressedItem[]>([]);

  useEffect(() => {
    return () => {
      results.forEach((r) => URL.revokeObjectURL(r.previewUrl));
    };
  }, [results]);

  const resetResults = () => {
    results.forEach((r) => URL.revokeObjectURL(r.previewUrl));
    setResults([]);
    setError(null);
  };

  const handleCompress = async () => {
    if (files.length === 0) return;
    if (!canRunSession('freemium')) {
      openUpgradeModal('Daily free limit reached. Upgrade to Pro for unlimited compression.');
      return;
    }

    resetResults();
    setProcessing(true);

    try {
      const ext =
        outputType === 'image/webp'
          ? 'webp'
          : outputType === 'image/jpeg'
            ? 'jpg'
            : 'png';
      const parsedCap = Number(maxWidth);
      const out: CompressedItem[] = [];

      for (const file of files) {
        const img = await loadImageFromBlob(file);
        let targetW = img.naturalWidth;
        let targetH = img.naturalHeight;

        if (Number.isFinite(parsedCap) && parsedCap >= 64 && targetW > parsedCap) {
          const ratio = parsedCap / targetW;
          targetW = Math.round(parsedCap);
          targetH = Math.max(1, Math.round(targetH * ratio));
        }

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas unavailable.');

        if (outputType === 'image/jpeg') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, targetW, targetH);
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);

        const blob = await canvasToBlob(
          canvas,
          outputType,
          outputType === 'image/png' ? undefined : quality / 100
        );
        const savedPercent = Math.round(((file.size - blob.size) / file.size) * 100);
        out.push({
          filename: `${stripExtension(file.name)}-compressed.${ext}`,
          originalSize: file.size,
          outputSize: blob.size,
          savedPercent,
          width: targetW,
          height: targetH,
          blob,
          previewUrl: URL.createObjectURL(blob),
        });
      }

      setResults(out);
      void saveCachedFiles(
        'compress-image',
        out.map((item) => ({
          filename: item.filename,
          blob: item.blob,
          meta: item.savedPercent > 0 ? `Saved ${item.savedPercent}%` : `${item.width}×${item.height}`,
        })),
        settings.fileCacheMinutes
      );
      consumeSession('freemium');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Compression failed.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <DropZone
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        acceptLabel="JPG, PNG, or WebP images"
        quotaTier="freemium"
        toolKind="compress-image"
        onFilesAccepted={(accepted) => {
          resetResults();
          setFiles(accepted);
        }}
      />

      {files.length > 0 && (
        <div className="space-y-5 border-t border-[#E4E5E7] dark:border-white/12 pt-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-[#18191B] dark:text-white tabular-nums">
              {files.length} {files.length === 1 ? 'image' : 'images'} selected
            </p>
            <button
              type="button"
              onClick={() => {
                setFiles([]);
                resetResults();
              }}
              className="btn-secondary !px-3.5 !py-1.5 !text-xs"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="compress-format" className="block text-xs font-medium text-[#2E3035] dark:text-[#e1e4e6]">
                Output Format
              </label>
              <select
                id="compress-format"
                value={outputType}
                onChange={(e) => setOutputType(e.target.value as OutputType)}
                className="rz-input mt-1.5"
              >
                <option value="image/webp" className="bg-white dark:bg-[#1A1B1E]">WebP (Smallest)</option>
                <option value="image/jpeg" className="bg-white dark:bg-[#1A1B1E]">JPG (Universal)</option>
                <option value="image/png" className="bg-white dark:bg-[#1A1B1E]">PNG (Lossless)</option>
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="compress-quality" className="font-medium text-[#2E3035] dark:text-[#e1e4e6]">
                  Compression Quality
                </label>
                <span className="tabular-nums text-[#18191B] dark:text-white">{quality}%</span>
              </div>
              <input
                id="compress-quality"
                type="range"
                min={15}
                max={95}
                value={quality}
                disabled={outputType === 'image/png'}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="mt-3 w-full accent-white cursor-pointer disabled:opacity-40"
              />
            </div>

            <div>
              <label htmlFor="compress-maxw" className="block text-xs font-medium text-[#2E3035] dark:text-[#e1e4e6]">
                Optional Max Width (px)
              </label>
              <input
                id="compress-maxw"
                type="number"
                min={64}
                placeholder="e.g. 1920 (leave blank for original)"
                value={maxWidth}
                onChange={(e) => setMaxWidth(e.target.value)}
                className="rz-input mt-1.5 tabular-nums"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCompress}
              disabled={processing}
              className="btn-primary"
            >
              {processing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Compressing…
                </>
              ) : (
                <>
                  <Minimize2 className="h-4 w-4" aria-hidden="true" />
                  Compress Image{files.length > 1 ? 's' : ''}
                </>
              )}
            </button>
            {results.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  downloadFilesAsZip(
                    results.map((r) => ({ filename: r.filename, blob: r.blob })),
                    'reliablz-compressed-images.zip'
                  )
                }
                className="btn-secondary"
              >
                <Package className="h-4 w-4" aria-hidden="true" />
                Download ZIP ({results.length})
              </button>
            )}
          </div>

          {error && (
            <p role="alert" className="text-sm text-amber-900 dark:text-amber-200">
              {error}
            </p>
          )}
        </div>
      )}

      {results.length > 0 && (
        <div className="grid grid-cols-1 gap-4 border-t border-[#E4E5E7] dark:border-white/12 pt-5 sm:grid-cols-2">
          {results.map((item) => (
            <div
              key={item.filename}
              className="rounded-2xl border border-[#E4E5E7] dark:border-white/12 bg-[#F5F6F8] dark:bg-black/20 p-4"
            >
              <div className="flex items-center gap-4">
                <img
                  src={item.previewUrl}
                  alt={`Compressed preview of ${item.filename}`}
                  className="h-16 w-16 rounded-xl border border-[#D8DAE0] dark:border-white/15 bg-[#E8E9ED] dark:bg-black/30 object-contain"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-[#18191B] dark:text-white">
                    {item.filename}
                  </p>
                  <p className="mt-1 text-xs text-[#5F6268] dark:text-[#9da7b3] tabular-nums">
                    {formatBytes(item.originalSize)} →{' '}
                    <span className="text-[#18191B] dark:text-white">{formatBytes(item.outputSize)}</span>{' '}
                    ·{' '}
                    <span className={item.savedPercent > 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-[#5F6268] dark:text-[#9da7b3]'}>
                      {item.savedPercent > 0
                        ? `Saved ${item.savedPercent}%`
                        : 'No further reduction'}
                    </span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => triggerDownload(item.blob, item.filename)}
                className="btn-primary mt-4 w-full !py-2 !text-xs"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download Optimized
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
