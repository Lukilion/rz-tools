'use client';

import React, { useEffect, useState } from 'react';
import { Download, Loader2, Package, RefreshCw, Trash2 } from 'lucide-react';
import { DropZone } from '@/components/tools/DropZone';
import { useFirebase } from '@/context/FirebaseContext';
import { useQuota } from '@/context/QuotaContext';
import { saveCachedFiles } from '@/lib/fileCache';
import { canvasToBlob, downloadFilesAsZip, loadImageFromBlob } from '@/lib/imageUtils';
import { formatBytes, stripExtension, triggerDownload } from '@/lib/siteConfig';

type RasterFormat = 'image/png' | 'image/jpeg' | 'image/webp';

interface SvgResult {
  filename: string;
  size: number;
  width: number;
  height: number;
  blob: Blob;
  previewUrl: string;
}

function parseSvgDimensions(svgText: string): { width: number; height: number } {
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgText, 'image/svg+xml');
  const svgEl = doc.querySelector('svg');
  if (!svgEl) return { width: 512, height: 512 };

  const rawW = parseFloat(svgEl.getAttribute('width') || '');
  const rawH = parseFloat(svgEl.getAttribute('height') || '');
  if (Number.isFinite(rawW) && rawW > 0 && Number.isFinite(rawH) && rawH > 0) {
    return { width: rawW, height: rawH };
  }

  const viewBox = svgEl.getAttribute('viewBox');
  if (viewBox) {
    const parts = viewBox.trim().split(/[\s,]+/).map(Number);
    if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
      return { width: parts[2], height: parts[3] };
    }
  }
  return { width: 512, height: 512 };
}

export function SvgConverterTool() {
  const { settings } = useFirebase();
  const { canRunSession, consumeSession, openUpgradeModal } = useQuota();
  const [files, setFiles] = useState<File[]>([]);
  const [format, setFormat] = useState<RasterFormat>('image/png');
  const [scale, setScale] = useState<1 | 2 | 3 | 4>(2);
  const [transparentBg, setTransparentBg] = useState<boolean>(true);
  const [bgColor, setBgColor] = useState<string>('#ffffff');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<SvgResult[]>([]);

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
        'Daily free limit reached. Upgrade to Pro for unlimited high-DPI SVG rasterizations.'
      );
      return;
    }

    resetResults();
    setProcessing(true);

    try {
      const ext =
        format === 'image/png' ? 'png' : format === 'image/jpeg' ? 'jpg' : 'webp';
      const out: SvgResult[] = [];

      for (const file of files) {
        const rawText = await file.text();
        const text = rawText.includes('xmlns=')
          ? rawText
          : rawText.replace(/<svg\b/i, '<svg xmlns="http://www.w3.org/2000/svg"');
        const dims = parseSvgDimensions(text);
        const safeBlob = new Blob([text], { type: 'image/svg+xml;charset=utf-8' });
        const img = await loadImageFromBlob(safeBlob);

        const baseW = img.naturalWidth > 0 ? img.naturalWidth : dims.width;
        const baseH = img.naturalHeight > 0 ? img.naturalHeight : dims.height;
        const targetW = Math.min(8192, Math.max(1, Math.round(baseW * scale)));
        const targetH = Math.min(8192, Math.max(1, Math.round(baseH * scale)));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas unavailable.');

        if (format === 'image/jpeg' || !transparentBg) {
          ctx.fillStyle = bgColor;
          ctx.fillRect(0, 0, targetW, targetH);
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);

        const blob = await canvasToBlob(
          canvas,
          format,
          format === 'image/png' ? undefined : 0.92
        );
        out.push({
          filename: `${stripExtension(file.name)}@${scale}x.${ext}`,
          size: blob.size,
          width: targetW,
          height: targetH,
          blob,
          previewUrl: URL.createObjectURL(blob),
        });
      }

      setResults(out);
      void saveCachedFiles(
        'svg-converter',
        out.map((item) => ({
          filename: item.filename,
          blob: item.blob,
          meta: `${item.width} × ${item.height} px`,
        })),
        settings.fileCacheMinutes
      );
      consumeSession('freemium');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not rasterize SVG.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <DropZone
        accept="image/svg+xml,.svg"
        acceptLabel="SVG vector files (.svg)"
        quotaTier="freemium"
        toolKind="svg-converter"
        onFilesAccepted={(accepted) => {
          resetResults();
          setFiles(accepted);
        }}
      />

      {files.length > 0 && (
        <div className="space-y-5 border-t border-[#E4E5E7] dark:border-white/12 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium text-[#18191B] dark:text-white tabular-nums">
              {files.length} SVG {files.length === 1 ? 'file' : 'files'} queued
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
              <label htmlFor="svg-format" className="block text-xs font-medium text-[#2E3035] dark:text-[#e1e4e6]">
                Output Format
              </label>
              <select
                id="svg-format"
                value={format}
                onChange={(e) => setFormat(e.target.value as RasterFormat)}
                className="rz-input mt-1.5"
              >
                <option value="image/png" className="bg-white dark:bg-[#1A1B1E]">PNG (.png)</option>
                <option value="image/webp" className="bg-white dark:bg-[#1A1B1E]">WebP (.webp)</option>
                <option value="image/jpeg" className="bg-white dark:bg-[#1A1B1E]">JPG (.jpg)</option>
              </select>
            </div>

            <div>
              <span className="block text-xs font-medium text-[#2E3035] dark:text-[#e1e4e6]">
                Retina Scale
              </span>
              <div className="mt-1.5 grid grid-cols-4 gap-1.5">
                {([1, 2, 3, 4] as const).map((factor) => (
                  <button
                    key={factor}
                    type="button"
                    onClick={() => setScale(factor)}
                    className={`rounded-xl py-2 text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                      scale === factor
                        ? 'bg-[#222325] text-white dark:bg-white dark:text-[#0E0F12]'
                        : 'border border-[#D8DAE0] dark:border-white/15 bg-[#F5F6F8] dark:bg-black/20 text-[#2E3035] dark:text-[#e1e4e6] hover:bg-black/5 dark:hover:bg-white/10'
                    }`}
                  >
                    {factor}×
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-[#2E3035] dark:text-[#e1e4e6]">
                Background
              </span>
              <div className="mt-2 flex items-center gap-3">
                {format !== 'image/jpeg' && (
                  <label className="flex items-center gap-1.5 text-xs text-[#2E3035] dark:text-[#e1e4e6] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={transparentBg}
                      onChange={(e) => setTransparentBg(e.target.checked)}
                      className="h-4 w-4 accent-white"
                    />
                    Transparent
                  </label>
                )}
                {(format === 'image/jpeg' || !transparentBg) && (
                  <input
                    type="color"
                    aria-label="Background fill color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="h-8 w-10 cursor-pointer rounded border border-[#D0D2D6] dark:border-white/20 bg-transparent"
                  />
                )}
              </div>
            </div>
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
                  Rasterizing…
                </>
              ) : (
                <>
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  Export at {scale}×
                </>
              )}
            </button>
            {results.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  downloadFilesAsZip(
                    results.map((r) => ({ filename: r.filename, blob: r.blob })),
                    `reliablz-svg-${scale}x.zip`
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
                  alt={`Rasterized preview of ${item.filename}`}
                  className="h-16 w-16 rounded-xl border border-[#D8DAE0] dark:border-white/15 bg-[#EFEFF2] dark:bg-white/10 object-contain p-1"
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
