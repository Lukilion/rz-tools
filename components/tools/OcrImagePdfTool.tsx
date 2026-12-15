'use client';

import React, { useState } from 'react';
import { Check, Copy, Download, FileText, Loader2, ScanText } from 'lucide-react';
import { DropZone } from './DropZone';
import { useFirebase } from '@/context/FirebaseContext';
import { saveCachedFiles } from '@/lib/fileCache';
import { stripExtension, triggerDownload } from '@/lib/siteConfig';

const OCR_LANGUAGES = [
  { code: 'eng', label: 'English' },
  { code: 'spa', label: 'Spanish' },
  { code: 'fra', label: 'French' },
  { code: 'deu', label: 'German' },
  { code: 'ara', label: 'Arabic' },
  { code: 'urd', label: 'Urdu' },
  { code: 'hin', label: 'Hindi' },
  { code: 'por', label: 'Portuguese' },
  { code: 'ita', label: 'Italian' },
  { code: 'tur', label: 'Turkish' },
  { code: 'rus', label: 'Russian' },
  { code: 'chi_sim', label: 'Chinese (Simplified)' },
  { code: 'jpn', label: 'Japanese' },
];

export function OcrImagePdfTool() {
  const { settings } = useFirebase();
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [language, setLanguage] = useState('eng');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusLabel, setStatusLabel] = useState('');
  const [extractedText, setExtractedText] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFilesAccepted = (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setSourceFile(file);
    setExtractedText('');
    setError(null);
  };

  const runOcr = async () => {
    if (!sourceFile) return;
    setBusy(true);
    setError(null);
    setExtractedText('');
    setProgress(5);
    setStatusLabel('Loading Tesseract OCR WASM engine...');

    try {
      const { createWorker } = await import('tesseract.js');
      const isPdf =
        sourceFile.type === 'application/pdf' ||
        sourceFile.name.toLowerCase().endsWith('.pdf');

      const imagesToScan: { label: string; source: Blob | HTMLCanvasElement }[] = [];

      if (isPdf) {
        setStatusLabel('Rendering scanned PDF pages...');
        const pdfjs = await import('pdfjs-dist');
        pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
        const bytes = new Uint8Array(await sourceFile.arrayBuffer());
        const doc = await pdfjs.getDocument({ data: bytes }).promise;
        const pageLimit = Math.min(doc.numPages, 25);

        for (let i = 1; i <= pageLimit; i++) {
          const page = await doc.getPage(i);
          const viewport = page.getViewport({ scale: 2.0 });
          const canvas = document.createElement('canvas');
          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            await page.render({ canvasContext: ctx, viewport, canvas }).promise;
          }
          imagesToScan.push({ label: `Page ${i}`, source: canvas });
          setProgress(5 + Math.round((i / pageLimit) * 15));
        }
      } else {
        imagesToScan.push({ label: sourceFile.name, source: sourceFile });
      }

      const totalPages = imagesToScan.length;
      let currentPageIdx = 0;

      const worker = await createWorker(language, 1, {
        logger: (m) => {
          if (typeof m.progress === 'number') {
            const base = 20 + (currentPageIdx / totalPages) * 78;
            const span = 78 / totalPages;
            setProgress(Math.min(99, Math.round(base + m.progress * span)));
          }
          if (m.status) {
            setStatusLabel(
              `Page ${currentPageIdx + 1}/${totalPages}: ${m.status.replace(/_/g, ' ')}...`
            );
          }
        },
      });

      const chunks: string[] = [];
      for (let i = 0; i < totalPages; i++) {
        currentPageIdx = i;
        setStatusLabel(`Recognizing text on ${imagesToScan[i].label} (${i + 1}/${totalPages})...`);
        const { data } = await worker.recognize(imagesToScan[i].source);
        const text = data.text.trim();
        chunks.push(
          totalPages > 1 ? `--- ${imagesToScan[i].label} ---\n${text}` : text
        );
      }

      await worker.terminate();
      const combined = chunks.join('\n\n');
      setExtractedText(combined || '(No readable text detected in this file.)');
      setProgress(100);

      if (combined) {
        const blob = new Blob([combined], { type: 'text/plain;charset=utf-8' });
        const filename = `${stripExtension(sourceFile.name)}-ocr.txt`;
        void saveCachedFiles(
          'ocr-image-pdf',
          [{ filename, blob, meta: `${combined.split(/\s+/).filter(Boolean).length} words` }],
          settings.fileCacheMinutes
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'OCR failed. Check your connection if downloading a new language pack for the first time.'
      );
    } finally {
      setBusy(false);
    }
  };

  const copyAll = async () => {
    if (!extractedText) return;
    await navigator.clipboard.writeText(extractedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const downloadTxt = () => {
    if (!extractedText || !sourceFile) return;
    const blob = new Blob([extractedText], { type: 'text/plain;charset=utf-8' });
    triggerDownload(blob, `${stripExtension(sourceFile.name)}-ocr.txt`);
  };

  const wordCount = extractedText.trim()
    ? extractedText.trim().split(/\s+/).length
    : 0;

  return (
    <div className="space-y-6">
      <DropZone
        accept="image/png,image/jpeg,image/webp,image/bmp,application/pdf,.pdf"
        acceptLabel="PNG, JPG, WebP, BMP images or scanned PDF documents"
        quotaTier="always_free"
        toolKind="ocr-image-pdf"
        allowMultipleOverride={false}
        onFilesAccepted={handleFilesAccepted}
        helperText="Runs Tesseract OCR locally in WebAssembly. First run downloads the selected language model to browser cache."
      />

      {sourceFile && (
        <div className="space-y-4 rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex-1 min-w-[200px]">
              <label htmlFor="ocr-lang" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                Document Language
              </label>
              <select
                id="ocr-lang"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                disabled={busy}
                className="rz-input mt-1.5 text-sm"
              >
                {OCR_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code} className="bg-white dark:bg-[#1A1B1E]">
                    {lang.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={runOcr}
              disabled={busy}
              className="btn-primary"
            >
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <ScanText className="h-4 w-4" aria-hidden="true" />
              )}
              Extract Text from {sourceFile.name}
            </button>
          </div>

          {busy && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-[#5F6268] dark:text-[#95979D]">
                <span>{statusLabel}</span>
                <span className="tabular-nums text-[#18191B] dark:text-white">{progress}%</span>
              </div>
              <div className="rz-progress">
                <div className="rz-progress-fill" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}

          {error && (
            <p role="alert" className="rounded-xl border border-amber-300/35 bg-amber-500/10 px-4 py-3 text-sm text-amber-900 dark:text-amber-100">
              {error}
            </p>
          )}
        </div>
      )}

      {extractedText && (
        <div className="space-y-3 rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#18191B] dark:text-white">
              <FileText className="h-4 w-4" aria-hidden="true" />
              Extracted Text
              <span className="text-xs font-normal text-[#5F6268] dark:text-[#95979D] tabular-nums">
                ({wordCount} words · {extractedText.length} chars)
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={copyAll} className="btn-secondary !px-3.5 !py-1.5 !text-xs">
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy Text
                  </>
                )}
              </button>
              <button type="button" onClick={downloadTxt} className="btn-primary !px-3.5 !py-1.5 !text-xs">
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download .TXT
              </button>
            </div>
          </div>

          <textarea
            rows={12}
            value={extractedText}
            onChange={(e) => setExtractedText(e.target.value)}
            aria-label="Extracted OCR text"
            placeholder="Extracted text appears here..."
            className="rz-input font-mono text-xs leading-relaxed"
          />
        </div>
      )}
    </div>
  );
}
