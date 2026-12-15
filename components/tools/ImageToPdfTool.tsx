'use client';

import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Download,
  FileImage,
  Loader2,
  Trash2,
} from 'lucide-react';
import { DropZone } from '@/components/tools/DropZone';
import { useFirebase } from '@/context/FirebaseContext';
import { useQuota } from '@/context/QuotaContext';
import { saveCachedFiles } from '@/lib/fileCache';
import { canvasToBlob, loadImageFromBlob } from '@/lib/imageUtils';
import { formatBytes, stripExtension, triggerDownload } from '@/lib/siteConfig';

type PageSizeOption = 'a4' | 'letter' | 'fit';
type Orientation = 'portrait' | 'landscape';

const PAGE_DIMS: Record<'a4' | 'letter', [number, number]> = {
  a4: [595.28, 841.89],
  letter: [612, 792],
};

export function ImageToPdfTool() {
  const { settings } = useFirebase();
  const { canRunSession, consumeSession, openUpgradeModal } = useQuota();
  const [files, setFiles] = useState<File[]>([]);
  const [pageSize, setPageSize] = useState<PageSizeOption>('a4');
  const [orientation, setOrientation] = useState<Orientation>('portrait');
  const [marginPt, setMarginPt] = useState<number>(24);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [outputBlob, setOutputBlob] = useState<{ blob: Blob; filename: string; pages: number } | null>(null);

  const moveFile = (index: number, delta: number) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= files.length) return;
    const copy = [...files];
    const [moved] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, moved);
    setFiles(copy);
    setOutputBlob(null);
  };

  const handleConvert = async () => {
    if (files.length === 0) return;
    if (!canRunSession('freemium')) {
      openUpgradeModal(
        'Daily free limit reached. Upgrade to Pro for unlimited Image to PDF documents.'
      );
      return;
    }

    setProcessing(true);
    setError(null);
    setOutputBlob(null);

    try {
      const { PDFDocument } = await import('pdf-lib');
      const pdfDoc = await PDFDocument.create();

      for (const file of files) {
        let embeddedImage;
        try {
          if (file.type === 'image/jpeg') {
            const bytes = new Uint8Array(await file.arrayBuffer());
            embeddedImage = await pdfDoc.embedJpg(bytes);
          } else if (file.type === 'image/png') {
            const bytes = new Uint8Array(await file.arrayBuffer());
            embeddedImage = await pdfDoc.embedPng(bytes);
          } else {
            throw new Error('Use canvas transcode');
          }
        } catch {
          // Transcode WebP, mislabeled, or progressive/non-standard images to PNG via Canvas
          const img = await loadImageFromBlob(file);
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
          const ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('Canvas unavailable.');
          ctx.drawImage(img, 0, 0);
          const pngBlob = await canvasToBlob(canvas, 'image/png');
          embeddedImage = await pdfDoc.embedPng(new Uint8Array(await pngBlob.arrayBuffer()));
        }

        const imgW = embeddedImage.width;
        const imgH = embeddedImage.height;

        if (pageSize === 'fit') {
          const page = pdfDoc.addPage([imgW + marginPt * 2, imgH + marginPt * 2]);
          page.drawImage(embeddedImage, {
            x: marginPt,
            y: marginPt,
            width: imgW,
            height: imgH,
          });
        } else {
          const [baseW, baseH] = PAGE_DIMS[pageSize];
          const [pW, pH] = orientation === 'portrait' ? [baseW, baseH] : [baseH, baseW];
          const page = pdfDoc.addPage([pW, pH]);
          const availW = Math.max(20, pW - marginPt * 2);
          const availH = Math.max(20, pH - marginPt * 2);
          const scale = Math.min(availW / imgW, availH / imgH);
          const drawW = imgW * scale;
          const drawH = imgH * scale;
          page.drawImage(embeddedImage, {
            x: (pW - drawW) / 2,
            y: (pH - drawH) / 2,
            width: drawW,
            height: drawH,
          });
        }
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
      const filename =
        files.length === 1
          ? `${stripExtension(files[0].name)}.pdf`
          : 'reliablz-images.pdf';

      setOutputBlob({ blob, filename, pages: files.length });
      void saveCachedFiles(
        'image-to-pdf',
        [{ filename, blob, meta: `${files.length} pages` }],
        settings.fileCacheMinutes
      );
      consumeSession('freemium');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to build PDF.');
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
        toolKind="image-to-pdf"
        onFilesAccepted={(accepted) => {
          setFiles(accepted);
          setOutputBlob(null);
          setError(null);
        }}
      />

      {files.length > 0 && (
        <div className="space-y-5 border-t border-[#E4E5E7] dark:border-white/12 pt-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-[#18191B] dark:text-white tabular-nums">
              {files.length} {files.length === 1 ? 'page' : 'pages'} queued
            </p>
            <button
              type="button"
              onClick={() => {
                setFiles([]);
                setOutputBlob(null);
              }}
              className="btn-secondary !px-3.5 !py-1.5 !text-xs"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear
            </button>
          </div>

          <ul className="divide-y divide-[#E4E5E7] dark:divide-white/10 rounded-xl border border-[#E4E5E7] dark:border-white/12 bg-[#F5F6F8] dark:bg-black/20">
            {files.map((file, idx) => (
              <li
                key={`${file.name}-${idx}`}
                className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm"
              >
                <span className="truncate text-[#2E3035] dark:text-[#e1e4e6]">
                  <span className="mr-2 font-mono text-xs text-[#5F6268] dark:text-[#9da7b3] tabular-nums">
                    {idx + 1}.
                  </span>
                  {file.name}
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-xs text-[#5F6268] dark:text-[#9da7b3] tabular-nums mr-2">
                    {formatBytes(file.size)}
                  </span>
                  {files.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() => moveFile(idx, -1)}
                        disabled={idx === 0}
                        aria-label={`Move ${file.name} up`}
                        className="rounded-lg p-1 text-[#2E3035] dark:text-[#e1e4e6] hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveFile(idx, 1)}
                        disabled={idx === files.length - 1}
                        aria-label={`Move ${file.name} down`}
                        className="rounded-lg p-1 text-[#2E3035] dark:text-[#e1e4e6] hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="pdf-page-size" className="block text-xs font-medium text-[#2E3035] dark:text-[#e1e4e6]">
                Page Size
              </label>
              <select
                id="pdf-page-size"
                value={pageSize}
                onChange={(e) => setPageSize(e.target.value as PageSizeOption)}
                className="rz-input mt-1.5"
              >
                <option value="a4" className="bg-white dark:bg-[#1A1B1E]">A4 (210 × 297 mm)</option>
                <option value="letter" className="bg-white dark:bg-[#1A1B1E]">US Letter (8.5 × 11 in)</option>
                <option value="fit" className="bg-white dark:bg-[#1A1B1E]">Fit to Image</option>
              </select>
            </div>

            <div>
              <label htmlFor="pdf-orientation" className="block text-xs font-medium text-[#2E3035] dark:text-[#e1e4e6]">
                Orientation
              </label>
              <select
                id="pdf-orientation"
                value={orientation}
                disabled={pageSize === 'fit'}
                onChange={(e) => setOrientation(e.target.value as Orientation)}
                className="rz-input mt-1.5 disabled:opacity-40"
              >
                <option value="portrait" className="bg-white dark:bg-[#1A1B1E]">Portrait</option>
                <option value="landscape" className="bg-white dark:bg-[#1A1B1E]">Landscape</option>
              </select>
            </div>

            <div>
              <label htmlFor="pdf-margin" className="block text-xs font-medium text-[#2E3035] dark:text-[#e1e4e6]">
                Margin (pt)
              </label>
              <select
                id="pdf-margin"
                value={marginPt}
                onChange={(e) => setMarginPt(Number(e.target.value))}
                className="rz-input mt-1.5"
              >
                <option value={0} className="bg-white dark:bg-[#1A1B1E]">No Margin (0 pt)</option>
                <option value={24} className="bg-white dark:bg-[#1A1B1E]">Standard (24 pt)</option>
                <option value={48} className="bg-white dark:bg-[#1A1B1E]">Wide Editorial (48 pt)</option>
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={handleConvert}
            disabled={processing}
            className="btn-primary"
          >
            {processing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Building PDF…
              </>
            ) : (
              <>
                <FileImage className="h-4 w-4" aria-hidden="true" />
                Create PDF Document
              </>
            )}
          </button>

          {error && (
            <p role="alert" className="text-sm text-amber-900 dark:text-amber-200">
              {error}
            </p>
          )}
        </div>
      )}

      {outputBlob && (
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#D8DAE0] dark:border-white/15 bg-[#EFEFF2] dark:bg-black/25 p-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-[#18191B] dark:text-white">{outputBlob.filename}</p>
            <p className="mt-1 text-xs text-[#5F6268] dark:text-[#9da7b3] tabular-nums">
              {outputBlob.pages} {outputBlob.pages === 1 ? 'page' : 'pages'} ·{' '}
              {formatBytes(outputBlob.blob.size)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => triggerDownload(outputBlob.blob, outputBlob.filename)}
            className="btn-primary"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download PDF
          </button>
        </div>
      )}
    </div>
  );
}
