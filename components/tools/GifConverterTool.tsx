'use client';

import React, { useEffect, useState } from 'react';
import { Download, Loader2, Package, RefreshCw, Trash2 } from 'lucide-react';
import { DropZone } from '@/components/tools/DropZone';
import { useFirebase } from '@/context/FirebaseContext';
import { useQuota } from '@/context/QuotaContext';
import { saveCachedFiles } from '@/lib/fileCache';
import { canvasToBlob, downloadFilesAsZip, loadImageFromBlob } from '@/lib/imageUtils';
import { formatBytes, stripExtension, triggerDownload } from '@/lib/siteConfig';

type GifMode = 'to-gif' | 'from-gif';
type ExtractFormat = 'image/png' | 'image/jpeg' | 'image/webp';

interface GifResult {
  filename: string;
  size: number;
  width: number;
  height: number;
  blob: Blob;
  previewUrl: string;
}

export function GifConverterTool() {
  const { settings } = useFirebase();
  const { canRunSession, consumeSession, openUpgradeModal } = useQuota();
  const [direction, setDirection] = useState<GifMode>('to-gif');
  const [files, setFiles] = useState<File[]>([]);
  const [frameDelay, setFrameDelay] = useState<number>(350);
  const [maxColors, setMaxColors] = useState<number>(256);
  const [combineAnimated, setCombineAnimated] = useState<boolean>(true);
  const [extractFormat, setExtractFormat] = useState<ExtractFormat>('image/png');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<GifResult[]>([]);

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

  const handleConvert = async () => {
    if (files.length === 0) return;
    if (!canRunSession('freemium')) {
      openUpgradeModal(
        'You have reached your 3 free sessions today. Upgrade to Pro for unlimited GIF conversions.'
      );
      return;
    }

    resetResults();
    setProcessing(true);

    try {
      const out: GifResult[] = [];

      if (direction === 'to-gif') {
        const { GIFEncoder, quantize, applyPalette } = await import('gifenc');

        if (files.length > 1 && combineAnimated) {
          // Animated multi-frame GIF using first image dimensions as stage
          const firstImg = await loadImageFromBlob(files[0]);
          const stageW = Math.min(firstImg.naturalWidth, 1200);
          const scale = stageW / firstImg.naturalWidth;
          const stageH = Math.max(1, Math.round(firstImg.naturalHeight * scale));

          const canvas = document.createElement('canvas');
          canvas.width = stageW;
          canvas.height = stageH;
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          if (!ctx) throw new Error('Canvas unavailable.');

          const gif = GIFEncoder();
          for (let i = 0; i < files.length; i++) {
            const img = i === 0 ? firstImg : await loadImageFromBlob(files[i]);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, stageW, stageH);
            const ratio = Math.min(stageW / img.naturalWidth, stageH / img.naturalHeight);
            const drawW = img.naturalWidth * ratio;
            const drawH = img.naturalHeight * ratio;
            ctx.drawImage(
              img,
              (stageW - drawW) / 2,
              (stageH - drawH) / 2,
              drawW,
              drawH
            );
            const { data } = ctx.getImageData(0, 0, stageW, stageH);
            const palette = quantize(data, maxColors);
            const index = applyPalette(data, palette);
            gif.writeFrame(index, stageW, stageH, {
              palette,
              delay: frameDelay,
              repeat: 0,
            });
          }
          gif.finish();
          const gifBytes = gif.bytes();
          const blob = new Blob([new Uint8Array(gifBytes)], { type: 'image/gif' });
          out.push({
            filename: `${stripExtension(files[0].name)}-animated.gif`,
            size: blob.size,
            width: stageW,
            height: stageH,
            blob,
            previewUrl: URL.createObjectURL(blob),
          });
        } else {
          for (const file of files) {
            const img = await loadImageFromBlob(file);
            const maxDim = 1600;
            const ratio = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
            const width = Math.max(1, Math.round(img.naturalWidth * ratio));
            const height = Math.max(1, Math.round(img.naturalHeight * ratio));

            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            if (!ctx) throw new Error('Canvas unavailable.');
            ctx.drawImage(img, 0, 0, width, height);

            const { data } = ctx.getImageData(0, 0, width, height);
            const palette = quantize(data, maxColors, { format: 'rgba4444', oneBitAlpha: true });
            const index = applyPalette(data, palette, 'rgba4444');
            const gif = GIFEncoder();
            gif.writeFrame(index, width, height, { palette });
            gif.finish();

            const gifBytes = gif.bytes();
            const blob = new Blob([new Uint8Array(gifBytes)], { type: 'image/gif' });
            out.push({
              filename: `${stripExtension(file.name)}.gif`,
              size: blob.size,
              width,
              height,
              blob,
              previewUrl: URL.createObjectURL(blob),
            });
          }
        }
      } else {
        // GIF -> PNG / JPG / WebP
        const ext =
          extractFormat === 'image/png'
            ? 'png'
            : extractFormat === 'image/jpeg'
              ? 'jpg'
              : 'webp';

        for (const file of files) {
          const img = await loadImageFromBlob(file);
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
          const ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('Canvas unavailable.');
          if (extractFormat === 'image/jpeg') {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }
          ctx.drawImage(img, 0, 0);
          const blob = await canvasToBlob(
            canvas,
            extractFormat,
            extractFormat === 'image/png' ? undefined : 0.9
          );
          out.push({
            filename: `${stripExtension(file.name)}.${ext}`,
            size: blob.size,
            width: canvas.width,
            height: canvas.height,
            blob,
            previewUrl: URL.createObjectURL(blob),
          });
        }
      }

      setResults(out);
      void saveCachedFiles(
        'gif-converter',
        out.map((item) => ({
          filename: item.filename,
          blob: item.blob,
          meta: `${item.width} × ${item.height} px`,
        })),
        settings.fileCacheMinutes
      );
      consumeSession('freemium');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'GIF conversion failed.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Direction Segmented Control */}
      <div className="inline-flex rounded-full border border-[#D8DAE0] dark:border-white/15 bg-[#F5F6F8] dark:bg-black/20 p-1">
        <button
          type="button"
          onClick={() => {
            setDirection('to-gif');
            setFiles([]);
            resetResults();
          }}
          className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
            direction === 'to-gif'
              ? 'bg-[#222325] text-white dark:bg-white dark:text-[#0E0F12]'
              : 'text-[#2E3035] dark:text-[#e1e4e6] hover:text-[#18191B] dark:hover:text-white'
          }`}
        >
          PNG / JPG / WebP → GIF
        </button>
        <button
          type="button"
          onClick={() => {
            setDirection('from-gif');
            setFiles([]);
            resetResults();
          }}
          className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
            direction === 'from-gif'
              ? 'bg-[#222325] text-white dark:bg-white dark:text-[#0E0F12]'
              : 'text-[#2E3035] dark:text-[#e1e4e6] hover:text-[#18191B] dark:hover:text-white'
          }`}
        >
          GIF → PNG / JPG / WebP
        </button>
      </div>

      <DropZone
        accept={
          direction === 'to-gif'
            ? 'image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp'
            : 'image/gif,.gif'
        }
        acceptLabel={
          direction === 'to-gif' ? 'PNG, JPG, or WebP images' : 'GIF images'
        }
        quotaTier="freemium"
        toolKind="gif-converter"
        onFilesAccepted={(accepted) => {
          resetResults();
          setFiles(accepted);
        }}
      />

      {files.length > 0 && (
        <div className="space-y-5 border-t border-[#E4E5E7] dark:border-white/12 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium text-[#18191B] dark:text-white tabular-nums">
              {files.length} {files.length === 1 ? 'file' : 'files'} ready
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

          {direction === 'to-gif' ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="gif-colors"
                  className="block text-xs font-medium text-[#2E3035] dark:text-[#e1e4e6]"
                >
                  Palette Colors
                </label>
                <select
                  id="gif-colors"
                  value={maxColors}
                  onChange={(e) => setMaxColors(Number(e.target.value))}
                  className="rz-input mt-1.5"
                >
                  <option value={256} className="bg-white dark:bg-[#1A1B1E]">
                    256 colors (Best fidelity)
                  </option>
                  <option value={128} className="bg-white dark:bg-[#1A1B1E]">
                    128 colors (Balanced)
                  </option>
                  <option value={64} className="bg-white dark:bg-[#1A1B1E]">
                    64 colors (Compact)
                  </option>
                </select>
              </div>

              {files.length > 1 && (
                <>
                  <div>
                    <label
                      htmlFor="gif-delay"
                      className="block text-xs font-medium text-[#2E3035] dark:text-[#e1e4e6]"
                    >
                      Frame Delay (ms)
                    </label>
                    <input
                      id="gif-delay"
                      type="number"
                      min={50}
                      max={3000}
                      step={50}
                      placeholder="e.g. 350"
                      value={frameDelay}
                      onChange={(e) => setFrameDelay(Math.max(50, Number(e.target.value)))}
                      className="rz-input mt-1.5 tabular-nums"
                    />
                  </div>
                  <div className="flex items-end pb-2">
                    <label className="flex items-center gap-2 text-xs text-[#2E3035] dark:text-[#e1e4e6] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={combineAnimated}
                        onChange={(e) => setCombineAnimated(e.target.checked)}
                        className="h-4 w-4 accent-white"
                      />
                      Combine into animated GIF
                    </label>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="max-w-xs">
              <label
                htmlFor="gif-extract-format"
                className="block text-xs font-medium text-[#2E3035] dark:text-[#e1e4e6]"
              >
                Extract Format
              </label>
              <select
                id="gif-extract-format"
                value={extractFormat}
                onChange={(e) => setExtractFormat(e.target.value as ExtractFormat)}
                className="rz-input mt-1.5"
              >
                <option value="image/png" className="bg-white dark:bg-[#1A1B1E]">
                  PNG (.png)
                </option>
                <option value="image/jpeg" className="bg-white dark:bg-[#1A1B1E]">
                  JPG (.jpg)
                </option>
                <option value="image/webp" className="bg-white dark:bg-[#1A1B1E]">
                  WebP (.webp)
                </option>
              </select>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleConvert}
              disabled={processing}
              className="btn-primary"
            >
              {processing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Encoding…
                </>
              ) : (
                <>
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  {direction === 'to-gif' ? 'Convert to GIF' : 'Extract Image'}
                </>
              )}
            </button>
            {results.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  downloadFilesAsZip(
                    results.map((r) => ({ filename: r.filename, blob: r.blob })),
                    'reliablz-gif-batch.zip'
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
                  alt={`Preview of ${item.filename}`}
                  className="h-20 w-20 rounded-xl border border-[#D8DAE0] dark:border-white/15 bg-[#E8E9ED] dark:bg-black/30 object-contain"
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
                Download {item.filename}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
