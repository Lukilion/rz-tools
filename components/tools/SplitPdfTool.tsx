'use client';

import React, { useState } from 'react';
import { Download, Loader2, Package, Scissors, Trash2 } from 'lucide-react';
import { DropZone } from '@/components/tools/DropZone';
import { useFirebase } from '@/context/FirebaseContext';
import { useQuota } from '@/context/QuotaContext';
import { saveCachedFiles } from '@/lib/fileCache';
import { downloadFilesAsZip } from '@/lib/imageUtils';
import { formatBytes, stripExtension, triggerDownload } from '@/lib/siteConfig';

function parsePageRange(input: string, maxPage: number): number[] {
  const result = new Set<number>();
  const parts = input
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);

  for (const part of parts) {
    if (part.includes('-')) {
      const [startStr, endStr] = part.split('-').map((s) => s.trim());
      const start = Number(startStr);
      const end = Number(endStr);
      if (
        !Number.isInteger(start) ||
        !Number.isInteger(end) ||
        start < 1 ||
        end < start ||
        end > maxPage
      ) {
        throw new Error(
          `Invalid range "${part}". Enter pages between 1 and ${maxPage}.`
        );
      }
      for (let i = start; i <= end; i++) result.add(i);
    } else {
      const num = Number(part);
      if (!Number.isInteger(num) || num < 1 || num > maxPage) {
        throw new Error(
          `Invalid page "${part}". Enter pages between 1 and ${maxPage}.`
        );
      }
      result.add(num);
    }
  }

  return Array.from(result).sort((a, b) => a - b);
}

export function SplitPdfTool() {
  const { settings } = useFirebase();
  const { canRunSession, consumeSession, openUpgradeModal } = useQuota();
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [mode, setMode] = useState<'range' | 'all'>('range');
  const [rangeInput, setRangeInput] = useState<string>('1');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [singleResult, setSingleResult] = useState<{
    blob: Blob;
    filename: string;
    pages: number;
  } | null>(null);
  const [splitPages, setSplitPages] = useState<{ filename: string; blob: Blob }[]>([]);

  const handleFileAccepted = async (accepted: File[]) => {
    const file = accepted[0];
    if (!file) return;
    setPdfFile(file);
    setError(null);
    setSingleResult(null);
    setSplitPages([]);

    try {
      const { PDFDocument } = await import('pdf-lib');
      const doc = await PDFDocument.load(await file.arrayBuffer());
      const count = doc.getPageCount();
      setPageCount(count);
      setRangeInput(count > 1 ? `1-${Math.min(2, count)}` : '1');
    } catch {
      setPageCount(null);
      setError('Could not read PDF page count. Ensure the PDF is unlocked.');
    }
  };

  const handleSplit = async () => {
    if (!pdfFile || !pageCount) return;
    if (!canRunSession('freemium')) {
      openUpgradeModal(
        'Daily free limit reached. Upgrade to Pro for unlimited PDF splitting.'
      );
      return;
    }

    setProcessing(true);
    setError(null);
    setSingleResult(null);
    setSplitPages([]);

    try {
      const { PDFDocument } = await import('pdf-lib');
      const src = await PDFDocument.load(await pdfFile.arrayBuffer());
      const baseName = stripExtension(pdfFile.name);

      if (mode === 'range') {
        const pagesToExtract = parsePageRange(rangeInput, pageCount);
        if (pagesToExtract.length === 0) {
          throw new Error('Specify at least one page to extract.');
        }
        const outDoc = await PDFDocument.create();
        const copied = await outDoc.copyPages(
          src,
          pagesToExtract.map((p) => p - 1)
        );
        copied.forEach((page) => outDoc.addPage(page));
        const bytes = await outDoc.save();
        const outBlob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
        const outFilename = `${baseName}-extracted.pdf`;
        setSingleResult({
          blob: outBlob,
          filename: outFilename,
          pages: pagesToExtract.length,
        });
        void saveCachedFiles(
          'split-pdf',
          [{ filename: outFilename, blob: outBlob, meta: `${pagesToExtract.length} pages` }],
          settings.fileCacheMinutes
        );
      } else {
        const items: { filename: string; blob: Blob }[] = [];
        for (let i = 0; i < pageCount; i++) {
          const singleDoc = await PDFDocument.create();
          const [copied] = await singleDoc.copyPages(src, [i]);
          singleDoc.addPage(copied);
          const bytes = await singleDoc.save();
          items.push({
            filename: `${baseName}-page-${String(i + 1).padStart(2, '0')}.pdf`,
            blob: new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }),
          });
        }
        setSplitPages(items);
        void saveCachedFiles(
          'split-pdf',
          items.map((item) => ({ filename: item.filename, blob: item.blob })),
          settings.fileCacheMinutes
        );
      }

      consumeSession('freemium');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF split failed.');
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
        toolKind="split-pdf"
        allowMultipleOverride={false}
        onFilesAccepted={handleFileAccepted}
      />

      {pdfFile && (
        <div className="space-y-5 border-t border-[#E4E5E7] dark:border-white/12 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium text-[#18191B] dark:text-white tabular-nums">
              {pdfFile.name}
              {pageCount !== null && (
                <span className="text-[#5F6268] dark:text-[#9da7b3]">
                  {' '}
                  · {pageCount} {pageCount === 1 ? 'page' : 'pages'} ·{' '}
                  {formatBytes(pdfFile.size)}
                </span>
              )}
            </p>
            <button
              type="button"
              onClick={() => {
                setPdfFile(null);
                setPageCount(null);
                setSingleResult(null);
                setSplitPages([]);
                setError(null);
              }}
              className="btn-secondary !px-3.5 !py-1.5 !text-xs"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear
            </button>
          </div>

          <div className="inline-flex rounded-full border border-[#D8DAE0] dark:border-white/15 bg-[#F5F6F8] dark:bg-black/20 p-1">
            <button
              type="button"
              onClick={() => setMode('range')}
              className={`rounded-full px-4 py-1.5 text-xs font-medium cursor-pointer ${
                mode === 'range'
                  ? 'bg-[#222325] text-white dark:bg-white dark:text-[#0E0F12]'
                  : 'text-[#2E3035] dark:text-[#e1e4e6] hover:text-[#18191B] dark:hover:text-white'
              }`}
            >
              Extract Page Range
            </button>
            <button
              type="button"
              onClick={() => setMode('all')}
              className={`rounded-full px-4 py-1.5 text-xs font-medium cursor-pointer ${
                mode === 'all'
                  ? 'bg-[#222325] text-white dark:bg-white dark:text-[#0E0F12]'
                  : 'text-[#2E3035] dark:text-[#e1e4e6] hover:text-[#18191B] dark:hover:text-white'
              }`}
            >
              Split Every Page (ZIP)
            </button>
          </div>

          {mode === 'range' && (
            <div className="max-w-md">
              <label htmlFor="split-range" className="block text-xs font-medium text-[#2E3035] dark:text-[#e1e4e6]">
                Pages to Extract (e.g. 1-3, 5)
              </label>
              <input
                id="split-range"
                type="text"
                value={rangeInput}
                onChange={(e) => setRangeInput(e.target.value)}
                placeholder="e.g. 1-3, 5, 8-10"
                className="rz-input mt-1.5 font-mono"
              />
            </div>
          )}

          <button
            type="button"
            onClick={handleSplit}
            disabled={processing || !pageCount}
            className="btn-primary"
          >
            {processing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Splitting PDF…
              </>
            ) : (
              <>
                <Scissors className="h-4 w-4" aria-hidden="true" />
                {mode === 'range' ? 'Extract Selected Pages' : 'Split All Pages'}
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

      {singleResult && (
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#D8DAE0] dark:border-white/15 bg-[#EFEFF2] dark:bg-black/25 p-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-[#18191B] dark:text-white">{singleResult.filename}</p>
            <p className="mt-1 text-xs text-[#5F6268] dark:text-[#9da7b3] tabular-nums">
              {singleResult.pages} extracted {singleResult.pages === 1 ? 'page' : 'pages'} ·{' '}
              {formatBytes(singleResult.blob.size)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => triggerDownload(singleResult.blob, singleResult.filename)}
            className="btn-primary"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download PDF
          </button>
        </div>
      )}

      {splitPages.length > 0 && pdfFile && (
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#D8DAE0] dark:border-white/15 bg-[#EFEFF2] dark:bg-black/25 p-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-[#18191B] dark:text-white tabular-nums">
              {splitPages.length} individual PDF files ready
            </p>
            <p className="mt-1 text-xs text-[#5F6268] dark:text-[#9da7b3]">
              Packaged cleanly as a single ZIP archive.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              downloadFilesAsZip(
                splitPages,
                `${stripExtension(pdfFile.name)}-split-pages.zip`
              )
            }
            className="btn-primary"
          >
            <Package className="h-4 w-4" aria-hidden="true" />
            Download ZIP ({splitPages.length} PDFs)
          </button>
        </div>
      )}
    </div>
  );
}
