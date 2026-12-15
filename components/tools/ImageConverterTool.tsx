'use client';

import React, { useEffect, useState } from 'react';
import { Download, Loader2, Package, RefreshCw, Trash2 } from 'lucide-react';
import { DropZone } from '@/components/tools/DropZone';
import { useFirebase } from '@/context/FirebaseContext';
import { useQuota } from '@/context/QuotaContext';
import { saveCachedFiles } from '@/lib/fileCache';
import { canvasToBlob, downloadFilesAsZip, loadImageFromBlob } from '@/lib/imageUtils';
import { formatBytes, stripExtension, triggerDownload } from '@/lib/siteConfig';

type OutputFormat = 'image/png' | 'image/jpeg' | 'image/webp';

interface ConvertedItem {
  originalName: string;
  outputName: string;
  originalSize: number;
  outputSize: number;
  width: number;
  height: number;
  blob: Blob;
  previewUrl: string;
}

interface ImageConverterToolProps {
  mode: 'jpg-to-png' | 'png-to-jpg' | 'webp-converter';
}

const FORMAT_EXT: Record<OutputFormat, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
};

export function ImageConverterTool({ mode }: ImageConverterToolProps) {
  const { settings } = useFirebase();
  const { canRunSession, consumeSession, openUpgradeModal } = useQuota();
  const [files, setFiles] = useState<File[]>([]);
  const [outputFormat, setOutputFormat] = useState<OutputFormat>(
    mode === 'jpg-to-png'
      ? 'image/png'
      : mode === 'png-to-jpg'
        ? 'image/jpeg'
        : 'image/webp'
  );
  const [quality, setQuality] = useState<number>(88);
  const [matteColor, setMatteColor] = useState<string>('#ffffff');
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<ConvertedItem[]>([]);

  useEffect(() => {
    return () => {
      results.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
  }, [results]);

  const clearResults = () => {
    results.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    setResults([]);
    setProgress(0);
    setError(null);
  };

  const handleFilesAccepted = (accepted: File[]) => {
    clearResults();
    setFiles(accepted);
  };

  const handleConvert = async () => {
    if (files.length === 0) return;
    if (!canRunSession('freemium')) {
      openUpgradeModal(
        'You have reached your 3 free sessions for today. Upgrade to Pro for unlimited conversions.'
      );
      return;
    }

    clearResults();
    setProcessing(true);
    setError(null);

    try {
      const converted: ConvertedItem[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const img = await loadImageFromBlob(file);
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas 2D context unavailable in this browser.');

        if (outputFormat === 'image/jpeg') {
          ctx.fillStyle = matteColor;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0);

        const q = outputFormat === 'image/png' ? undefined : quality / 100;
        const blob = await canvasToBlob(canvas, outputFormat, q);
        const ext = FORMAT_EXT[outputFormat];
        const previewUrl = URL.createObjectURL(blob);

        converted.push({
          originalName: file.name,
          outputName: `${stripExtension(file.name)}.${ext}`,
          originalSize: file.size,
          outputSize: blob.size,
          width: canvas.width,
          height: canvas.height,
          blob,
          previewUrl,
        });

        setProgress(Math.round(((i + 1) / files.length) * 100));
      }

      setResults(converted);
      void saveCachedFiles(
        mode,
        converted.map((item) => ({
          filename: item.outputName,
          blob: item.blob,
          meta: `${item.width} × ${item.height} px`,
        })),
        settings.fileCacheMinutes
      );
      consumeSession('freemium');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'An unexpected error occurred during conversion.'
      );
    } finally {
      setProcessing(false);
    }
  };

  const accept =
    mode === 'jpg-to-png'
      ? 'image/jpeg,.jpg,.jpeg'
      : mode === 'png-to-jpg'
        ? 'image/png,.png'
        : 'image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp';

  const acceptLabel =
    mode === 'jpg-to-png'
      ? 'JPG / JPEG images'
      : mode === 'png-to-jpg'
        ? 'PNG images'
        : 'PNG, JPG, or WebP images';

  return (
    <div className="space-y-6">
      <DropZone
        accept={accept}
        acceptLabel={acceptLabel}
        quotaTier="freemium"
        toolKind={mode}
        onFilesAccepted={handleFilesAccepted}
      />

      {files.length > 0 && (
        <div className="space-y-5 border-t border-[#E4E5E7] dark:border-white/12 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-[#18191B] dark:text-white tabular-nums">
                {files.length} {files.length === 1 ? 'file' : 'files'} queued
              </p>
              <p className="text-xs text-[#5F6268] dark:text-[#9da7b3] truncate max-w-md">
                {files.map((f) => f.name).join(', ')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setFiles([]);
                clearResults();
              }}
              className="btn-secondary !px-3.5 !py-1.5 !text-xs"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear
            </button>
          </div>

          {/* Controls */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {mode === 'webp-converter' && (
              <div>
                <label
                  htmlFor="webp-target-format"
                  className="block text-xs font-medium text-[#2E3035] dark:text-[#e1e4e6]"
                >
                  Output Format
                </label>
                <select
                  id="webp-target-format"
                  value={outputFormat}
                  onChange={(e) => setOutputFormat(e.target.value as OutputFormat)}
                  className="rz-input mt-1.5"
                >
                  <option value="image/webp" className="bg-white dark:bg-[#1A1B1E]">
                    WebP (.webp)
                  </option>
                  <option value="image/png" className="bg-white dark:bg-[#1A1B1E]">
                    PNG (.png)
                  </option>
                  <option value="image/jpeg" className="bg-white dark:bg-[#1A1B1E]">
                    JPG (.jpg)
                  </option>
                </select>
              </div>
            )}

            {outputFormat !== 'image/png' && (
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="img-quality" className="font-medium text-[#2E3035] dark:text-[#e1e4e6]">
                    Quality
                  </label>
                  <span className="tabular-nums text-[#18191B] dark:text-white">{quality}%</span>
                </div>
                <input
                  id="img-quality"
                  type="range"
                  min={20}
                  max={100}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="mt-3 w-full accent-white cursor-pointer"
                />
              </div>
            )}

            {outputFormat === 'image/jpeg' && (
              <div>
                <label
                  htmlFor="jpg-matte-color"
                  className="block text-xs font-medium text-[#2E3035] dark:text-[#e1e4e6]"
                >
                  Transparency Matte
                </label>
                <div className="mt-1.5 flex items-center gap-2.5">
                  <input
                    id="jpg-matte-color"
                    type="color"
                    value={matteColor}
                    onChange={(e) => setMatteColor(e.target.value)}
                    className="h-10 w-12 cursor-pointer rounded-lg border border-[#D0D2D6] dark:border-white/20 bg-transparent"
                  />
                  <span className="font-mono text-xs text-[#2E3035] dark:text-[#e1e4e6] uppercase">
                    {matteColor}
                  </span>
                </div>
              </div>
            )}
          </div>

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
                  Converting ({progress}%)…
                </>
              ) : (
                <>
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  Convert to {FORMAT_EXT[outputFormat].toUpperCase()}
                </>
              )}
            </button>

            {results.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  downloadFilesAsZip(
                    results.map((r) => ({ filename: r.outputName, blob: r.blob })),
                    `reliablz-${mode}-batch.zip`
                  )
                }
                className="btn-secondary"
              >
                <Package className="h-4 w-4" aria-hidden="true" />
                Download All as ZIP ({results.length})
              </button>
            )}
          </div>

          {processing && (
            <div className="rz-progress">
              <div
                className="rz-progress-fill transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          {error && (
            <p role="alert" className="text-sm text-amber-900 dark:text-amber-200">
              {error}
            </p>
          )}
        </div>
      )}

      {/* Results Grid */}
      {results.length > 0 && (
        <div className="space-y-3 border-t border-[#E4E5E7] dark:border-white/12 pt-5">
          <h2 className="text-sm font-semibold text-[#18191B] dark:text-white">
            Converted Output ({results.length})
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {results.map((item) => (
              <div
                key={item.outputName}
                className="flex flex-col justify-between rounded-2xl border border-[#E4E5E7] dark:border-white/12 bg-[#F5F6F8] dark:bg-black/20 p-4"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={item.previewUrl}
                    alt={`Preview of ${item.outputName}`}
                    className="h-16 w-16 rounded-xl border border-[#D8DAE0] dark:border-white/15 bg-[#E8E9ED] dark:bg-black/30 object-contain"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[#18191B] dark:text-white">
                      {item.outputName}
                    </p>
                    <p className="mt-1 text-xs text-[#5F6268] dark:text-[#9da7b3] tabular-nums">
                      {item.width} × {item.height} px · {formatBytes(item.originalSize)}{' '}
                      → <span className="text-[#18191B] dark:text-white">{formatBytes(item.outputSize)}</span>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => triggerDownload(item.blob, item.outputName)}
                  className="btn-primary mt-4 w-full !py-2 !text-xs"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Download {item.outputName}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
