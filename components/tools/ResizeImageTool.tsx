'use client';

import React, { useEffect, useState } from 'react';
import { Crop, Download, Link2, Link2Off, Loader2, Package, Trash2 } from 'lucide-react';
import { DropZone } from '@/components/tools/DropZone';
import { useFirebase } from '@/context/FirebaseContext';
import { useQuota } from '@/context/QuotaContext';
import { saveCachedFiles } from '@/lib/fileCache';
import { canvasToBlob, downloadFilesAsZip, loadImageFromBlob } from '@/lib/imageUtils';
import { formatBytes, stripExtension, triggerDownload } from '@/lib/siteConfig';

type ResizeFormat = 'image/png' | 'image/jpeg' | 'image/webp';

interface ResizedItem {
  filename: string;
  width: number;
  height: number;
  size: number;
  blob: Blob;
  previewUrl: string;
}

const PRESETS = [
  { label: 'Full HD (1920×1080)', w: 1920, h: 1080 },
  { label: 'OpenGraph (1200×630)', w: 1200, h: 630 },
  { label: 'Square Social (1080×1080)', w: 1080, h: 1080 },
  { label: 'Web Thumb (800×600)', w: 800, h: 600 },
];

export function ResizeImageTool() {
  const { settings } = useFirebase();
  const { canRunSession, consumeSession, openUpgradeModal } = useQuota();
  const [files, setFiles] = useState<File[]>([]);
  const [origDims, setOrigDims] = useState<{ w: number; h: number } | null>(null);
  const [width, setWidth] = useState<number>(1200);
  const [height, setHeight] = useState<number>(800);
  const [lockAspect, setLockAspect] = useState<boolean>(true);
  const [format, setFormat] = useState<ResizeFormat>('image/png');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<ResizedItem[]>([]);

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

  const handleFilesAccepted = async (accepted: File[]) => {
    resetResults();
    setFiles(accepted);
    try {
      const img = await loadImageFromBlob(accepted[0]);
      setOrigDims({ w: img.naturalWidth, h: img.naturalHeight });
      setWidth(img.naturalWidth);
      setHeight(img.naturalHeight);
    } catch {
      setOrigDims(null);
    }
  };

  const updateWidth = (nextW: number) => {
    const clamped = Math.max(1, Math.min(10000, Math.round(nextW || 1)));
    setWidth(clamped);
    if (lockAspect && origDims && origDims.w > 0) {
      setHeight(Math.max(1, Math.round((clamped / origDims.w) * origDims.h)));
    }
  };

  const updateHeight = (nextH: number) => {
    const clamped = Math.max(1, Math.min(10000, Math.round(nextH || 1)));
    setHeight(clamped);
    if (lockAspect && origDims && origDims.h > 0) {
      setWidth(Math.max(1, Math.round((clamped / origDims.h) * origDims.w)));
    }
  };

  const applyScalePercent = (pct: number) => {
    if (!origDims) return;
    setWidth(Math.max(1, Math.round((origDims.w * pct) / 100)));
    setHeight(Math.max(1, Math.round((origDims.h * pct) / 100)));
  };

  const handleResize = async () => {
    if (files.length === 0) return;
    if (!canRunSession('freemium')) {
      openUpgradeModal('Daily free limit reached. Upgrade to Pro for unlimited image resizing.');
      return;
    }

    resetResults();
    setProcessing(true);

    try {
      const ext =
        format === 'image/png' ? 'png' : format === 'image/jpeg' ? 'jpg' : 'webp';
      const out: ResizedItem[] = [];

      for (const file of files) {
        const img = await loadImageFromBlob(file);
        const outW = width;
        let outH = height;

        // If batching multiple images with different ratios and aspect lock is on, scale by width
        if (files.length > 1 && lockAspect) {
          outH = Math.max(1, Math.round((outW / img.naturalWidth) * img.naturalHeight));
        }

        const canvas = document.createElement('canvas');
        canvas.width = outW;
        canvas.height = outH;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas unavailable.');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        if (format === 'image/jpeg') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, outW, outH);
        }
        ctx.drawImage(img, 0, 0, outW, outH);

        const blob = await canvasToBlob(
          canvas,
          format,
          format === 'image/png' ? undefined : 0.9
        );
        out.push({
          filename: `${stripExtension(file.name)}-${outW}x${outH}.${ext}`,
          width: outW,
          height: outH,
          size: blob.size,
          blob,
          previewUrl: URL.createObjectURL(blob),
        });
      }

      setResults(out);
      void saveCachedFiles(
        'resize-image',
        out.map((item) => ({
          filename: item.filename,
          blob: item.blob,
          meta: `${item.width} × ${item.height} px`,
        })),
        settings.fileCacheMinutes
      );
      consumeSession('freemium');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Resize failed.');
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
        toolKind="resize-image"
        onFilesAccepted={handleFilesAccepted}
      />

      {files.length > 0 && (
        <div className="space-y-5 border-t border-[#E4E5E7] dark:border-white/12 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium text-[#18191B] dark:text-white tabular-nums">
              {files.length} {files.length === 1 ? 'image' : 'images'} loaded
              {origDims && ` · Original ${origDims.w} × ${origDims.h} px`}
            </p>
            <button
              type="button"
              onClick={() => {
                setFiles([]);
                setOrigDims(null);
                resetResults();
              }}
              className="btn-secondary !px-3.5 !py-1.5 !text-xs"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div>
              <label htmlFor="resize-w" className="block text-xs font-medium text-[#2E3035] dark:text-[#e1e4e6]">
                Width (px)
              </label>
              <input
                id="resize-w"
                type="number"
                min={1}
                max={10000}
                placeholder="e.g. 1200"
                value={width}
                onChange={(e) => updateWidth(Number(e.target.value))}
                className="rz-input mt-1.5 tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="resize-h" className="block text-xs font-medium text-[#2E3035] dark:text-[#e1e4e6]">
                Height (px)
              </label>
              <input
                id="resize-h"
                type="number"
                min={1}
                max={10000}
                placeholder="e.g. 800"
                value={height}
                onChange={(e) => updateHeight(Number(e.target.value))}
                className="rz-input mt-1.5 tabular-nums"
              />
            </div>

            <div className="flex items-end">
              <button
                type="button"
                onClick={() => setLockAspect((prev) => !prev)}
                className="btn-secondary w-full !py-2.5 !text-xs"
              >
                {lockAspect ? (
                  <>
                    <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Aspect Locked
                  </>
                ) : (
                  <>
                    <Link2Off className="h-3.5 w-3.5" aria-hidden="true" />
                    Free Aspect
                  </>
                )}
              </button>
            </div>

            <div>
              <label htmlFor="resize-fmt" className="block text-xs font-medium text-[#2E3035] dark:text-[#e1e4e6]">
                Format
              </label>
              <select
                id="resize-fmt"
                value={format}
                onChange={(e) => setFormat(e.target.value as ResizeFormat)}
                className="rz-input mt-1.5"
              >
                <option value="image/png" className="bg-white dark:bg-[#1A1B1E]">PNG</option>
                <option value="image/jpeg" className="bg-white dark:bg-[#1A1B1E]">JPG</option>
                <option value="image/webp" className="bg-white dark:bg-[#1A1B1E]">WebP</option>
              </select>
            </div>
          </div>

          {/* Scale & Presets */}
          <div className="flex flex-wrap items-center gap-2">
            {[25, 50, 75, 150].map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => applyScalePercent(pct)}
                className="rounded-full border border-[#D8DAE0] dark:border-white/15 bg-[#F5F6F8] dark:bg-black/20 px-3 py-1 text-xs text-[#2E3035] dark:text-[#e1e4e6] hover:bg-black/5 dark:hover:bg-white/10 hover:text-[#18191B] dark:hover:text-white tabular-nums cursor-pointer"
              >
                {pct}%
              </button>
            ))}
            <span className="text-xs text-[#5F6268] dark:text-[#9da7b3]" aria-hidden="true">·</span>
            {PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setLockAspect(false);
                  setWidth(preset.w);
                  setHeight(preset.h);
                }}
                className="rounded-full border border-[#D8DAE0] dark:border-white/15 bg-[#F5F6F8] dark:bg-black/20 px-3 py-1 text-xs text-[#2E3035] dark:text-[#e1e4e6] hover:bg-black/5 dark:hover:bg-white/10 hover:text-[#18191B] dark:hover:text-white cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleResize}
              disabled={processing}
              className="btn-primary"
            >
              {processing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Resizing…
                </>
              ) : (
                <>
                  <Crop className="h-4 w-4" aria-hidden="true" />
                  Resize Image{files.length > 1 ? 's' : ''}
                </>
              )}
            </button>
            {results.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  downloadFilesAsZip(
                    results.map((r) => ({ filename: r.filename, blob: r.blob })),
                    'reliablz-resized-images.zip'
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
                  alt={`Resized preview of ${item.filename}`}
                  className="h-16 w-16 rounded-xl border border-[#D8DAE0] dark:border-white/15 bg-[#E8E9ED] dark:bg-black/30 object-contain"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-[#18191B] dark:text-white">
                    {item.filename}
                  </p>
                  <p className="mt-1 text-xs text-[#5F6268] dark:text-[#9da7b3] tabular-nums">
                    {item.width} × {item.height} px · {formatBytes(item.size)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => triggerDownload(item.blob, item.filename)}
                className="btn-primary mt-4 w-full !py-2 !text-xs"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download Resized
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
