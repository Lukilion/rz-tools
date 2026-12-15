'use client';

import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Download,
  FilePlus2,
  Loader2,
  Trash2,
  X,
} from 'lucide-react';
import { DropZone } from '@/components/tools/DropZone';
import { useFirebase } from '@/context/FirebaseContext';
import { useQuota } from '@/context/QuotaContext';
import { saveCachedFiles } from '@/lib/fileCache';
import { formatBytes, triggerDownload } from '@/lib/siteConfig';

export function MergePdfTool() {
  const { settings } = useFirebase();
  const {
    canRunSession,
    consumeSession,
    getMaxFilesForTool,
    openUpgradeModal,
  } = useQuota();
  const [files, setFiles] = useState<File[]>([]);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mergedResult, setMergedResult] = useState<{
    blob: Blob;
    totalPages: number;
  } | null>(null);

  const maxAllowed = getMaxFilesForTool('merge-pdf');

  const handleAddFiles = (incoming: File[]) => {
    setError(null);
    setMergedResult(null);
    const combined = [...files, ...incoming];
    if (combined.length > maxAllowed) {
      const msg = `You can combine up to ${maxAllowed} PDFs in a single merge.`;
      setError(msg);
      return;
    }
    setFiles(combined);
  };

  const moveItem = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= files.length) return;
    const next = [...files];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    setFiles(next);
    setMergedResult(null);
  };

  const removeItem = (index: number) => {
    setFiles((prev) => prev.filter((_, idx) => idx !== index));
    setMergedResult(null);
  };

  const handleMerge = async () => {
    if (files.length < 2) {
      setError('Add at least 2 PDF files to merge.');
      return;
    }
    if (!canRunSession('freemium')) {
      openUpgradeModal(
        'Daily free limit reached. Upgrade to Pro for unlimited PDF merging.'
      );
      return;
    }

    setProcessing(true);
    setError(null);
    setMergedResult(null);

    try {
      const { PDFDocument } = await import('pdf-lib');
      const mergedPdf = await PDFDocument.create();

      for (const file of files) {
        const bytes = await file.arrayBuffer();
        const src = await PDFDocument.load(bytes);
        const copiedPages = await mergedPdf.copyPages(src, src.getPageIndices());
        copiedPages.forEach((page) => mergedPdf.addPage(page));
      }

      const outBytes = await mergedPdf.save();
      const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
      setMergedResult({ blob, totalPages: mergedPdf.getPageCount() });
      void saveCachedFiles(
        'merge-pdf',
        [{ filename: 'reliablz-merged.pdf', blob, meta: `${mergedPdf.getPageCount()} pages` }],
        settings.fileCacheMinutes
      );
      consumeSession('freemium');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not merge PDFs. Verify none of the files are password-encrypted.'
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
        toolKind="merge-pdf"
        helperText={`Drop or append up to ${maxAllowed} PDFs and reorder them below — all locally in your browser.`}
        onFilesAccepted={handleAddFiles}
      />

      {files.length > 0 && (
        <div className="space-y-4 border-t border-[#E4E5E7] dark:border-white/12 pt-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-[#18191B] dark:text-white tabular-nums">
              {files.length} / {maxAllowed} PDFs queued (in merge order)
            </p>
            <button
              type="button"
              onClick={() => {
                setFiles([]);
                setMergedResult(null);
                setError(null);
              }}
              className="btn-secondary !px-3.5 !py-1.5 !text-xs"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear All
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
                  <span className="mr-2 text-xs text-[#5F6268] dark:text-[#9da7b3] tabular-nums">
                    {formatBytes(file.size)}
                  </span>
                  <button
                    type="button"
                    onClick={() => moveItem(idx, -1)}
                    disabled={idx === 0}
                    aria-label={`Move ${file.name} up`}
                    className="rounded-lg p-1 text-[#2E3035] dark:text-[#e1e4e6] hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem(idx, 1)}
                    disabled={idx === files.length - 1}
                    aria-label={`Move ${file.name} down`}
                    className="rounded-lg p-1 text-[#2E3035] dark:text-[#e1e4e6] hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    aria-label={`Remove ${file.name}`}
                    className="rounded-lg p-1 text-[#5F6268] dark:text-[#9da7b3] hover:bg-black/5 dark:hover:bg-white/10 hover:text-[#18191B] dark:hover:text-white cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={handleMerge}
            disabled={processing || files.length < 2}
            className="btn-primary"
          >
            {processing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Merging PDFs…
              </>
            ) : (
              <>
                <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                Merge {files.length} PDFs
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

      {mergedResult && (
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#D8DAE0] dark:border-white/15 bg-[#EFEFF2] dark:bg-black/25 p-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-[#18191B] dark:text-white">
              reliablz-merged.pdf
            </p>
            <p className="mt-1 text-xs text-[#5F6268] dark:text-[#9da7b3] tabular-nums">
              {mergedResult.totalPages} total pages ·{' '}
              {formatBytes(mergedResult.blob.size)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => triggerDownload(mergedResult.blob, 'reliablz-merged.pdf')}
            className="btn-primary"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download Merged PDF
          </button>
        </div>
      )}
    </div>
  );
}
