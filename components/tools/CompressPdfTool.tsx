'use client';

import React, { useState } from 'react';
import { Download, FileMinus, Loader2, Trash2 } from 'lucide-react';
import { DropZone } from '@/components/tools/DropZone';
import { useFirebase } from '@/context/FirebaseContext';
import { useQuota } from '@/context/QuotaContext';
import { saveCachedFiles } from '@/lib/fileCache';
import { canvasToBlob } from '@/lib/imageUtils';
import { formatBytes, stripExtension, triggerDownload } from '@/lib/siteConfig';

type CompressionMode = 'structural' | 'balanced';

export function CompressPdfTool() {
  const { settings } = useFirebase();
  const { canRunSession, consumeSession, openUpgradeModal } = useQuota();
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [mode, setMode] = useState<CompressionMode>('structural');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    blob: Blob;
    filename: string;
    originalSize: number;
    compressedSize: number;
    savedPct: number;
  } | null>(null);

  const handleCompress = async () => {
    if (!pdfFile) return;
    if (!canRunSession('freemium')) {
      openUpgradeModal(
        'Daily free limit reached. Upgrade to Pro for unlimited PDF compression.'
      );
      return;
    }

    setProcessing(true);
    setError(null);
    setResult(null);

    try {
      const { PDFDocument } = await import('pdf-lib');
      let outBytes: Uint8Array;

      if (mode === 'structural') {
        const srcDoc = await PDFDocument.load(await pdfFile.arrayBuffer(), {
          ignoreEncryption: false,
        });
        // Strip bulky document metadata and rebuild cleanly with compressed object streams
        const cleanDoc = await PDFDocument.create();
        const pages = await cleanDoc.copyPages(srcDoc, srcDoc.getPageIndices());
        pages.forEach((p) => cleanDoc.addPage(p));
        cleanDoc.setTitle('');
        cleanDoc.setAuthor('');
        cleanDoc.setSubject('');
        cleanDoc.setKeywords([]);
        cleanDoc.setProducer('');
        cleanDoc.setCreator('');
        outBytes = await cleanDoc.save({
          useObjectStreams: true,
          addDefaultPage: false,
        });
      } else {
        // Balanced scan compression: rasterize pages at crisp 1.4x JPEG 0.72 and re-pack
        const pdfjsLib = await import('pdfjs-dist');
        pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
        const loadingTask = pdfjsLib.getDocument({
          data: new Uint8Array(await pdfFile.arrayBuffer()),
        });
        const srcPdf = await loadingTask.promise;
        const outDoc = await PDFDocument.create();

        for (let i = 1; i <= srcPdf.numPages; i++) {
          const page = await srcPdf.getPage(i);
          const baseViewport = page.getViewport({ scale: 1 });
          const renderViewport = page.getViewport({ scale: 1.4 });
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(renderViewport.width);
          canvas.height = Math.round(renderViewport.height);
          const ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('Canvas unavailable.');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: ctx, viewport: renderViewport, canvas }).promise;

          const jpgBlob = await canvasToBlob(canvas, 'image/jpeg', 0.72);
          const embedded = await outDoc.embedJpg(new Uint8Array(await jpgBlob.arrayBuffer()));
          const newPage = outDoc.addPage([baseViewport.width, baseViewport.height]);
          newPage.drawImage(embedded, {
            x: 0,
            y: 0,
            width: baseViewport.width,
            height: baseViewport.height,
          });
        }
        outBytes = await outDoc.save({ useObjectStreams: true });
      }

      const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
      const savedPct = Math.round(((pdfFile.size - blob.size) / pdfFile.size) * 100);
      const outFilename = `${stripExtension(pdfFile.name)}-compressed.pdf`;
      setResult({
        blob,
        filename: outFilename,
        originalSize: pdfFile.size,
        compressedSize: blob.size,
        savedPct,
      });
      void saveCachedFiles(
        'compress-pdf',
        [{ filename: outFilename, blob, meta: savedPct > 0 ? `Saved ${savedPct}%` : 'Optimized' }],
        settings.fileCacheMinutes
      );
      consumeSession('freemium');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not compress PDF. Check that the file is not encrypted.'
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
        toolKind="compress-pdf"
        allowMultipleOverride={false}
        onFilesAccepted={(accepted) => {
          setPdfFile(accepted[0] ?? null);
          setResult(null);
          setError(null);
        }}
      />

      {pdfFile && (
        <div className="space-y-5 border-t border-[#E4E5E7] dark:border-white/12 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium text-[#18191B] dark:text-white truncate max-w-md">
              {pdfFile.name} ·{' '}
              <span className="text-[#5F6268] dark:text-[#9da7b3] tabular-nums">
                {formatBytes(pdfFile.size)}
              </span>
            </p>
            <button
              type="button"
              onClick={() => {
                setPdfFile(null);
                setResult(null);
                setError(null);
              }}
              className="btn-secondary !px-3.5 !py-1.5 !text-xs"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setMode('structural')}
              className={`rounded-2xl border p-4 text-left transition-colors cursor-pointer ${
                mode === 'structural'
                  ? 'border-[#222325] dark:border-white/50 bg-[#E8E9ED] dark:bg-white/[0.11]'
                  : 'border-[#E4E5E7] dark:border-white/12 bg-[#F5F6F8] dark:bg-black/20 hover:border-[#18191B]/25 dark:hover:border-white/25'
              }`}
            >
              <p className="text-sm font-semibold text-[#18191B] dark:text-white">
                Structural Optimization
              </p>
              <p className="mt-1 text-xs text-[#5F6268] dark:text-[#9da7b3]">
                Preserves selectable text &amp; vectors while stripping metadata and repacking object streams.
              </p>
            </button>
            <button
              type="button"
              onClick={() => setMode('balanced')}
              className={`rounded-2xl border p-4 text-left transition-colors cursor-pointer ${
                mode === 'balanced'
                  ? 'border-[#222325] dark:border-white/50 bg-[#E8E9ED] dark:bg-white/[0.11]'
                  : 'border-[#E4E5E7] dark:border-white/12 bg-[#F5F6F8] dark:bg-black/20 hover:border-[#18191B]/25 dark:hover:border-white/25'
              }`}
            >
              <p className="text-sm font-semibold text-[#18191B] dark:text-white">
                Balanced Scan Compression
              </p>
              <p className="mt-1 text-xs text-[#5F6268] dark:text-[#9da7b3]">
                Re-compresses heavy scanned PDFs into compact JPEG pages for stronger size reduction.
              </p>
            </button>
          </div>

          <button
            type="button"
            onClick={handleCompress}
            disabled={processing}
            className="btn-primary"
          >
            {processing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Optimizing PDF…
              </>
            ) : (
              <>
                <FileMinus className="h-4 w-4" aria-hidden="true" />
                Compress PDF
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

      {result && (
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#D8DAE0] dark:border-white/15 bg-[#EFEFF2] dark:bg-black/25 p-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-[#18191B] dark:text-white">{result.filename}</p>
            <p className="mt-1 text-xs text-[#5F6268] dark:text-[#9da7b3] tabular-nums">
              {formatBytes(result.originalSize)} →{' '}
              <span className="text-[#18191B] dark:text-white">{formatBytes(result.compressedSize)}</span>{' '}
              ·{' '}
              <span className={result.savedPct > 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-[#5F6268] dark:text-[#9da7b3]'}>
                {result.savedPct > 0
                  ? `Reduced by ${result.savedPct}%`
                  : 'Already well-optimized (try Balanced Scan mode for scans)'}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => triggerDownload(result.blob, result.filename)}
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
