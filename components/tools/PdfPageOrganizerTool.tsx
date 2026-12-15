'use client';

import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Download,
  GripVertical,
  Loader2,
  RotateCcw,
  RotateCw,
  Trash2,
  Undo2,
} from 'lucide-react';
import { DropZone } from './DropZone';
import { useFirebase } from '@/context/FirebaseContext';
import { saveCachedFiles } from '@/lib/fileCache';
import { formatBytes, stripExtension, triggerDownload } from '@/lib/siteConfig';

interface PageCard {
  id: string;
  originalIndex: number; // 0-based
  thumbnailUrl: string;
  rotation: number; // 0, 90, 180, 270
  deleted: boolean;
}

export function PdfPageOrganizerTool() {
  const { settings } = useFirebase();
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [pages, setPages] = useState<PageCard[]>([]);
  const [loadingThumbs, setLoadingThumbs] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState('');
  const [exporting, setExporting] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [exportedInfo, setExportedInfo] = useState<{ filename: string; size: number; count: number } | null>(null);

  const handleFileAccepted = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setSourceFile(file);
    setPages([]);
    setError(null);
    setExportedInfo(null);
    setLoadingThumbs(true);
    setProgress(8);
    setProgressLabel('Loading PDF engine...');

    try {
      const pdfjs = await import('pdfjs-dist');
      pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
      const bytes = new Uint8Array(await file.arrayBuffer());
      const doc = await pdfjs.getDocument({ data: bytes }).promise;
      const total = doc.numPages;
      const cards: PageCard[] = [];

      for (let i = 1; i <= total; i++) {
        setProgressLabel(`Rendering preview ${i} of ${total}...`);
        const page = await doc.getPage(i);
        const viewport = page.getViewport({ scale: 0.42 });
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.floor(viewport.width));
        canvas.height = Math.max(1, Math.floor(viewport.height));
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: ctx, viewport, canvas }).promise;
        }
        cards.push({
          id: `page-${i}-${Date.now()}`,
          originalIndex: i - 1,
          thumbnailUrl: canvas.toDataURL('image/jpeg', 0.8),
          rotation: 0,
          deleted: false,
        });
        setProgress(Math.round((i / total) * 100));
      }

      setPages(cards);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not open this PDF. If it is password-protected, unlock it first.'
      );
    } finally {
      setLoadingThumbs(false);
    }
  };

  const rotatePage = (idx: number, delta: number) => {
    setPages((prev) =>
      prev.map((p, i) =>
        i === idx ? { ...p, rotation: (p.rotation + delta + 360) % 360 } : p
      )
    );
  };

  const rotateAll = (delta: number) => {
    setPages((prev) =>
      prev.map((p) => (p.deleted ? p : { ...p, rotation: (p.rotation + delta + 360) % 360 }))
    );
  };

  const toggleDelete = (idx: number) => {
    setPages((prev) =>
      prev.map((p, i) => (i === idx ? { ...p, deleted: !p.deleted } : p))
    );
  };

  const movePage = (from: number, to: number) => {
    if (to < 0 || to >= pages.length || from === to) return;
    setPages((prev) => {
      const next = [...prev];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  };

  const resetAll = () => {
    setPages((prev) =>
      [...prev]
        .sort((a, b) => a.originalIndex - b.originalIndex)
        .map((p) => ({ ...p, rotation: 0, deleted: false }))
    );
  };

  const handleExport = async () => {
    if (!sourceFile) return;
    const activePages = pages.filter((p) => !p.deleted);
    if (activePages.length === 0) {
      setError('Keep at least one page before exporting.');
      return;
    }

    setExporting(true);
    setError(null);
    setProgress(25);
    setProgressLabel('Rebuilding organized PDF...');

    try {
      const { PDFDocument, degrees } = await import('pdf-lib');
      const srcBytes = await sourceFile.arrayBuffer();
      const srcDoc = await PDFDocument.load(srcBytes);
      const outDoc = await PDFDocument.create();

      const copiedPages = await outDoc.copyPages(
        srcDoc,
        activePages.map((p) => p.originalIndex)
      );

      copiedPages.forEach((pdfPage, i) => {
        const extraRot = activePages[i].rotation;
        if (extraRot !== 0) {
          const existing = pdfPage.getRotation().angle;
          pdfPage.setRotation(degrees((existing + extraRot) % 360));
        }
        outDoc.addPage(pdfPage);
      });

      setProgress(85);
      const savedBytes = await outDoc.save();
      const blob = new Blob([new Uint8Array(savedBytes)], { type: 'application/pdf' });
      const filename = `${stripExtension(sourceFile.name)}-organized.pdf`;

      void saveCachedFiles(
        'pdf-page-organizer',
        [{ filename, blob, meta: `${activePages.length} pages · ${formatBytes(blob.size)}` }],
        settings.fileCacheMinutes
      );

      triggerDownload(blob, filename);
      setExportedInfo({ filename, size: blob.size, count: activePages.length });
      setProgress(100);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to build organized PDF.');
    } finally {
      setExporting(false);
    }
  };

  const activeCount = pages.filter((p) => !p.deleted).length;

  return (
    <div className="space-y-6">
      <DropZone
        accept="application/pdf,.pdf"
        acceptLabel="PDF document (.pdf)"
        quotaTier="always_free"
        toolKind="pdf-page-organizer"
        allowMultipleOverride={false}
        onFilesAccepted={handleFileAccepted}
        helperText="Drag pages to reorder, rotate individual or all pages, or remove unwanted pages."
      />

      {(loadingThumbs || exporting) && (
        <div className="space-y-2 rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-4">
          <div className="flex items-center justify-between text-xs text-[#2E3035] dark:text-[#E4E5E7]">
            <span className="inline-flex items-center gap-2">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#18191B] dark:text-white" aria-hidden="true" />
              {progressLabel || 'Processing...'}
            </span>
            <span className="tabular-nums text-[#18191B] dark:text-white">{progress}%</span>
          </div>
          <div className="rz-progress">
            <div className="rz-progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-xl border border-amber-300/35 bg-amber-500/10 px-4 py-3 text-sm text-amber-900 dark:text-amber-100">
          {error}
        </div>
      )}

      {pages.length > 0 && !loadingThumbs && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] px-4 py-3">
            <div className="text-sm text-[#2E3035] dark:text-[#E4E5E7]">
              <span className="font-semibold text-[#18191B] dark:text-white">{sourceFile?.name}</span>
              <span className="ml-2 text-xs text-[#5F6268] dark:text-[#95979D] tabular-nums">
                {activeCount} of {pages.length} pages kept
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => rotateAll(-90)}
                className="btn-secondary !px-3 !py-1.5 !text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Rotate All Left
              </button>
              <button
                type="button"
                onClick={() => rotateAll(90)}
                className="btn-secondary !px-3 !py-1.5 !text-xs"
              >
                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                Rotate All Right
              </button>
              <button
                type="button"
                onClick={resetAll}
                className="btn-secondary !px-3 !py-1.5 !text-xs"
              >
                <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </button>
              <button
                type="button"
                onClick={handleExport}
                disabled={exporting || activeCount === 0}
                className="btn-primary !px-4 !py-1.5 !text-xs"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Save Organized PDF ({activeCount})
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {pages.map((page, index) => (
              <div
                key={page.id}
                draggable
                onDragStart={() => setDragIndex(index)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (dragIndex !== null && dragIndex !== index) {
                    movePage(dragIndex, index);
                  }
                  setDragIndex(null);
                }}
                onDragEnd={() => setDragIndex(null)}
                className={`group flex flex-col rounded-xl border p-2.5 transition-colors ${
                  page.deleted
                    ? 'border-amber-400/30 bg-[#F5F6F8] dark:bg-[#121317] opacity-55'
                    : dragIndex === index
                      ? 'border-[#222325] dark:border-white/70 bg-[#EFEFF2] dark:bg-[#222327]'
                      : 'border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#141519] hover:border-[#18191B]/30 dark:hover:border-white/30'
                }`}
              >
                <div className="mb-2 flex items-center justify-between text-[11px] text-[#5F6268] dark:text-[#95979D]">
                  <span className="inline-flex items-center gap-1 font-medium text-[#2E3035] dark:text-[#E4E5E7] tabular-nums cursor-grab">
                    <GripVertical className="h-3.5 w-3.5 text-[#5F6268] dark:text-[#95979D]" aria-hidden="true" />
                    #{index + 1}
                    {page.rotation !== 0 && ` (${page.rotation}°)`}
                  </span>
                  <span className="tabular-nums">Orig {page.originalIndex + 1}</span>
                </div>

                <div className="relative flex aspect-[3/4] items-center justify-center overflow-hidden rounded-lg border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-1">
                  <img
                    src={page.thumbnailUrl}
                    alt={`PDF Page ${page.originalIndex + 1}`}
                    style={{ transform: `rotate(${page.rotation}deg)` }}
                    className="max-h-full max-w-full object-contain transition-transform duration-200"
                  />
                  {page.deleted && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/70 text-xs font-semibold text-amber-900 dark:text-amber-200">
                      Removed
                    </div>
                  )}
                </div>

                <div className="mt-2.5 flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => movePage(index, index - 1)}
                      disabled={index === 0}
                      aria-label={`Move page ${index + 1} left`}
                      className="rounded-lg border border-[#E4E5E7] dark:border-[#2A2C30] bg-white dark:bg-[#1A1B1E] p-1 text-[#2E3035] dark:text-[#E4E5E7] hover:border-[#18191B]/40 dark:hover:border-white/40 hover:text-[#18191B] dark:hover:text-white disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => movePage(index, index + 1)}
                      disabled={index === pages.length - 1}
                      aria-label={`Move page ${index + 1} right`}
                      className="rounded-lg border border-[#E4E5E7] dark:border-[#2A2C30] bg-white dark:bg-[#1A1B1E] p-1 text-[#2E3035] dark:text-[#E4E5E7] hover:border-[#18191B]/40 dark:hover:border-white/40 hover:text-[#18191B] dark:hover:text-white disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => rotatePage(index, 90)}
                      disabled={page.deleted}
                      aria-label={`Rotate page ${index + 1} 90 degrees clockwise`}
                      className="rounded-lg border border-[#E4E5E7] dark:border-[#2A2C30] bg-white dark:bg-[#1A1B1E] p-1 text-[#2E3035] dark:text-[#E4E5E7] hover:border-[#18191B]/40 dark:hover:border-white/40 hover:text-[#18191B] dark:hover:text-white disabled:opacity-30 cursor-pointer"
                    >
                      <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleDelete(index)}
                      aria-label={page.deleted ? `Restore page ${index + 1}` : `Delete page ${index + 1}`}
                      className={`rounded-lg border p-1 cursor-pointer ${
                        page.deleted
                          ? 'border-[#222325] bg-[#222325] text-white dark:border-white/40 dark:bg-white dark:text-[#0E0F12]'
                          : 'border-[#E4E5E7] dark:border-[#2A2C30] bg-white dark:bg-[#1A1B1E] text-[#2E3035] dark:text-[#E4E5E7] hover:border-amber-300/50 hover:text-amber-200'
                      }`}
                    >
                      {page.deleted ? (
                        <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {exportedInfo && (
            <p className="text-xs text-[#2E3035] dark:text-[#E4E5E7]">
              Saved <span className="font-semibold text-[#18191B] dark:text-white">{exportedInfo.filename}</span> ({exportedInfo.count} pages, {formatBytes(exportedInfo.size)}).
            </p>
          )}
        </div>
      )}
    </div>
  );
}
