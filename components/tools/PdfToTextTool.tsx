'use client';

import React, { useState } from 'react';
import { Check, Copy, Download, Loader2, Search } from 'lucide-react';
import { DropZone } from './DropZone';
import { useFirebase } from '@/context/FirebaseContext';
import { saveCachedFiles } from '@/lib/fileCache';
import { stripExtension, triggerDownload } from '@/lib/siteConfig';

interface PageText {
  pageNumber: number;
  text: string;
}

export function PdfToTextTool() {
  const { settings } = useFirebase();
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [pages, setPages] = useState<PageText[]>([]);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [filter, setFilter] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileAccepted = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setSourceFile(file);
    setPages([]);
    setError(null);
    setBusy(true);
    setProgress(10);

    try {
      const pdfjs = await import('pdfjs-dist');
      pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
      const bytes = new Uint8Array(await file.arrayBuffer());
      const doc = await pdfjs.getDocument({ data: bytes }).promise;
      const extracted: PageText[] = [];

      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i);
        const content = await page.getTextContent();
        const lines: string[] = [];
        let lastY: number | null = null;
        let currentLine = '';

        for (const rawItem of content.items) {
          if (!('str' in rawItem)) continue;
          const y = Math.round(rawItem.transform[5]);
          if (lastY !== null && Math.abs(y - lastY) > 4) {
            lines.push(currentLine.trim());
            currentLine = rawItem.str;
          } else {
            currentLine += (currentLine && !currentLine.endsWith(' ') ? ' ' : '') + rawItem.str;
          }
          lastY = y;
        }
        if (currentLine.trim()) lines.push(currentLine.trim());

        extracted.push({
          pageNumber: i,
          text: lines.join('\n').trim(),
        });
        setProgress(10 + Math.round((i / doc.numPages) * 90));
      }

      setPages(extracted);

      const fullText = extracted
        .map((p) => `=== Page ${p.pageNumber} ===\n${p.text}`)
        .join('\n\n');
      if (fullText.trim()) {
        const blob = new Blob([fullText], { type: 'text/plain;charset=utf-8' });
        void saveCachedFiles(
          'pdf-to-text',
          [{ filename: `${stripExtension(file.name)}.txt`, blob, meta: `${extracted.length} pages` }],
          settings.fileCacheMinutes
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not extract text from this PDF. If it is a scanned image PDF, try the OCR tool.'
      );
    } finally {
      setBusy(false);
    }
  };

  const fullText = pages
    .map((p) => (pages.length > 1 ? `=== Page ${p.pageNumber} ===\n${p.text}` : p.text))
    .join('\n\n');

  const filteredPages = filter.trim()
    ? pages.filter((p) => p.text.toLowerCase().includes(filter.trim().toLowerCase()))
    : pages;

  const totalWords = fullText.trim() ? fullText.trim().split(/\s+/).length : 0;

  const copyAll = async () => {
    await navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const downloadTxt = () => {
    if (!sourceFile || !fullText) return;
    const blob = new Blob([fullText], { type: 'text/plain;charset=utf-8' });
    triggerDownload(blob, `${stripExtension(sourceFile.name)}.txt`);
  };

  return (
    <div className="space-y-6">
      <DropZone
        accept="application/pdf,.pdf"
        acceptLabel="Text-based PDF document (.pdf)"
        quotaTier="always_free"
        toolKind="pdf-to-text"
        allowMultipleOverride={false}
        onFilesAccepted={handleFileAccepted}
        helperText="Instantly pulls selectable text from multi-page PDFs locally. For scanned images, use our OCR tool."
      />

      {busy && (
        <div className="space-y-2 rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-4">
          <div className="flex justify-between text-xs text-[#2E3035] dark:text-[#E4E5E7]">
            <span className="inline-flex items-center gap-2">
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              Extracting PDF text...
            </span>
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

      {pages.length > 0 && !busy && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-4">
            <div className="text-xs text-[#5F6268] dark:text-[#95979D] tabular-nums">
              <span className="font-semibold text-[#18191B] dark:text-white">{pages.length} pages</span> · {totalWords} words · {fullText.length} characters
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5F6268] dark:text-[#95979D]" aria-hidden="true" />
                <input
                  type="search"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  placeholder="Filter pages by keyword..."
                  className="rz-input !py-1.5 !pl-8 !text-xs w-48"
                />
              </div>
              <button type="button" onClick={copyAll} className="btn-secondary !px-3.5 !py-1.5 !text-xs">
                {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                {copied ? 'Copied' : 'Copy All'}
              </button>
              <button type="button" onClick={downloadTxt} className="btn-primary !px-3.5 !py-1.5 !text-xs">
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download .TXT
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {filteredPages.map((p) => (
              <div key={p.pageNumber} className="rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-4">
                <p className="mb-2 text-xs font-semibold text-[#5F6268] dark:text-[#95979D]">
                  Page {p.pageNumber}
                </p>
                <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-[#2E3035] dark:text-[#E4E5E7]">
                  {p.text || '(No selectable text on this page — use OCR if this is a scan.)'}
                </pre>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
