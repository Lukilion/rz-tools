'use client';

import React, { useEffect, useState } from 'react';
import { Download, Image as ImageIcon, Loader2, Package, Trash2 } from 'lucide-react';
import { DropZone } from '@/components/tools/DropZone';
import { useFirebase } from '@/context/FirebaseContext';
import { useQuota } from '@/context/QuotaContext';
import { saveCachedFiles } from '@/lib/fileCache';
import { canvasToBlob, downloadFilesAsZip } from '@/lib/imageUtils';
import { formatBytes, stripExtension, triggerDownload } from '@/lib/siteConfig';

interface RenderedPage {
  pageNumber: number;
  filename: string;
  width: number;
  height: number;
  blob: Blob;
  previewUrl: string;
}

export function PdfToImageTool() {
  const { settings } = useFirebase();
  const { canRunSession, consumeSession, openUpgradeModal } = useQuota();
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [format, setFormat] = useState<'image/png' | 'image/jpeg'>('image/png');
  const [scale, setScale] = useState<1 | 2 | 3>(2);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [pages, setPages] = useState<RenderedPage[]>([]);

  useEffect(() => {
    return () => {
      pages.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    };
  }, [pages]);

  const resetPages = () => {
    pages.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    setPages([]);
    setProgress(0);
    setError(null);
  };

  const handleRender = async () => {
    if (!pdfFile) return;
    if (!canRunSession('freemium')) {
      openUpgradeModal(
        'Daily free limit reached. Upgrade to Pro for unlimited PDF to Image conversions.'
      );
      return;
    }

    resetPages();
    setProcessing(true);

    try {
      const pdfjsLib = await import('pdfjs-dist');
      pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

      const data = new Uint8Array(await pdfFile.arrayBuffer());
      const loadingTask = pdfjsLib.getDocument({ data });
      const pdf = await loadingTask.promise;
      const total = pdf.numPages;
      const baseName = stripExtension(pdfFile.name);
      const ext = format === 'image/png' ? 'png' : 'jpg';
      const rendered: RenderedPage[] = [];

      for (let pageNum = 1; pageNum <= total; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(viewport.width);
        canvas.height = Math.round(viewport.height);
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas 2D context unavailable.');

        if (format === 'image/jpeg') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        await page.render({
          canvasContext: ctx,
          viewport,
          canvas,
        }).promise;

        const blob = await canvasToBlob(
          canvas,
          format,
          format === 'image/jpeg' ? 0.92 : undefined
        );
        rendered.push({
          pageNumber: pageNum,
          filename: `${baseName}-page-${String(pageNum).padStart(2, '0')}.${ext}`,
          width: canvas.width,
          height: canvas.height,
          blob,
          previewUrl: URL.createObjectURL(blob),
        });
        setProgress(Math.round((pageNum / total) * 100));
      }

      setPages(rendered);
      void saveCachedFiles(
        'pdf-to-image',
        rendered.map((p) => ({
          filename: p.filename,
          blob: p.blob,
          meta: `Page ${p.pageNumber}`,
        })),
        settings.fileCacheMinutes
      );
      consumeSession('freemium');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not render PDF pages. Ensure the PDF is not password-protected.'
      );
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <DropZone
        accept="application/pdf,.pdf"
        acceptLabel="PDF documents (.pdf)"
        quotaTier="freemium"
        toolKind="pdf-to-image"
        allowMultipleOverride={false}
        onFilesAccepted={(accepted) => {
          resetPages();
          setPdfFile(accepted[0] ?? null);
        }}
      />

      {pdfFile && (
        <div className="space-y-5 border-t border-[#E4E5E7] dark:border-white/12 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium text-[#18191B] dark:text-white truncate max-w-md">
              {pdfFile.name} · <span className="text-[#5F6268] dark:text-[#9da7b3] tabular-nums">{formatBytes(pdfFile.size)}</span>
            </p>
            <button
              type="button"
              onClick={() => {
                setPdfFile(null);
                resetPages();
              }}
              className="btn-secondary !px-3.5 !py-1.5 !text-xs"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="p2i-format" className="block text-xs font-medium text-[#2E3035] dark:text-[#e1e4e6]">
                Output Image Format
              </label>
              <select
                id="p2i-format"
                value={format}
                onChange={(e) => setFormat(e.target.value as 'image/png' | 'image/jpeg')}
                className="rz-input mt-1.5"
              >
                <option value="image/png" className="bg-white dark:bg-[#1A1B1E]">PNG (Lossless sharp text)</option>
                <option value="image/jpeg" className="bg-white dark:bg-[#1A1B1E]">JPG (Compact shareable)</option>
              </select>
            </div>

            <div>
              <span className="block text-xs font-medium text-[#2E3035] dark:text-[#e1e4e6]">
                Render Resolution
              </span>
              <div className="mt-1.5 grid grid-cols-3 gap-2">
                {([1, 2, 3] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setScale(s)}
                    className={`rounded-xl py-2 text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                      scale === s
                        ? 'bg-[#222325] text-white dark:bg-white dark:text-[#0E0F12]'
                        : 'border border-[#D8DAE0] dark:border-white/15 bg-[#F5F6F8] dark:bg-black/20 text-[#2E3035] dark:text-[#e1e4e6] hover:bg-black/5 dark:hover:bg-white/10'
                    }`}
                  >
                    {s}× ({s * 72} DPI)
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleRender}
              disabled={processing}
              className="btn-primary"
            >
              {processing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Rendering Pages ({progress}%)…
                </>
              ) : (
                <>
                  <ImageIcon className="h-4 w-4" aria-hidden="true" />
                  Convert PDF to {format === 'image/png' ? 'PNG' : 'JPG'}
                </>
              )}
            </button>

            {pages.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  downloadFilesAsZip(
                    pages.map((p) => ({ filename: p.filename, blob: p.blob })),
                    `${stripExtension(pdfFile.name)}-pages.zip`
                  )
                }
                className="btn-secondary"
              >
                <Package className="h-4 w-4" aria-hidden="true" />
                Download All {pages.length} Pages (ZIP)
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

      {pages.length > 0 && (
        <div className="grid grid-cols-1 gap-4 border-t border-[#E4E5E7] dark:border-white/12 pt-5 sm:grid-cols-2 lg:grid-cols-3">
          {pages.map((page) => (
            <div
              key={page.pageNumber}
              className="flex flex-col justify-between rounded-2xl border border-[#E4E5E7] dark:border-white/12 bg-[#F5F6F8] dark:bg-black/20 p-3.5"
            >
              <div className="overflow-hidden rounded-xl border border-[#E4E5E7] dark:border-white/10 bg-white">
                <img
                  src={page.previewUrl}
                  alt={`PDF page ${page.pageNumber} rendered preview`}
                  className="h-48 w-full object-contain"
                />
              </div>
              <div className="mt-3 flex items-center justify-between gap-2 text-xs text-[#5F6268] dark:text-[#9da7b3] tabular-nums">
                <span className="font-medium text-[#18191B] dark:text-white">Page {page.pageNumber}</span>
                <span>
                  {page.width}×{page.height} · {formatBytes(page.blob.size)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => triggerDownload(page.blob, page.filename)}
                className="btn-primary mt-3 w-full !py-2 !text-xs"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download Page {page.pageNumber}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
