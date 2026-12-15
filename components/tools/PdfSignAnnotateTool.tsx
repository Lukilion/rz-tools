'use client';

import React, { useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Highlighter,
  Loader2,
  PenTool,
  Trash2,
  Type,
} from 'lucide-react';
import { DropZone } from './DropZone';
import { useFirebase } from '@/context/FirebaseContext';
import { saveCachedFiles } from '@/lib/fileCache';
import { formatBytes, stripExtension, triggerDownload } from '@/lib/siteConfig';

type ToolMode = 'signature' | 'text' | 'highlight';
type SigSource = 'draw' | 'type' | 'upload';

interface PlacedItem {
  id: string;
  pageIndex: number; // 0-based
  kind: ToolMode;
  nx: number; // normalized 0..1 left
  ny: number; // normalized 0..1 top
  nw: number; // normalized width
  nh: number; // normalized height
  dataUrl?: string;
  text?: string;
}

export function PdfSignAnnotateTool() {
  const { settings } = useFirebase();
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [pagePreviews, setPagePreviews] = useState<{ url: string; width: number; height: number }[]>([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [loadingPages, setLoadingPages] = useState(false);
  const [progress, setProgress] = useState(0);

  const [toolMode, setToolMode] = useState<ToolMode>('signature');
  const [sigSource, setSigSource] = useState<SigSource>('draw');
  const [typedSig, setTypedSig] = useState('Alex Morgan');
  const [sigDataUrl, setSigDataUrl] = useState<string>('');
  const [noteText, setNoteText] = useState('Approved & Verified');
  const [items, setItems] = useState<PlacedItem[]>([]);

  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedName, setSavedName] = useState<string | null>(null);

  const sigCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);

  const handleFileAccepted = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setSourceFile(file);
    setPagePreviews([]);
    setItems([]);
    setCurrentPage(0);
    setError(null);
    setSavedName(null);
    setLoadingPages(true);
    setProgress(10);

    try {
      const pdfjs = await import('pdfjs-dist');
      pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
      const bytes = new Uint8Array(await file.arrayBuffer());
      const doc = await pdfjs.getDocument({ data: bytes }).promise;
      const rendered: { url: string; width: number; height: number }[] = [];

      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i);
        const viewport = page.getViewport({ scale: 1.25 });
        const canvas = document.createElement('canvas');
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: ctx, viewport, canvas }).promise;
        }
        rendered.push({
          url: canvas.toDataURL('image/jpeg', 0.85),
          width: canvas.width,
          height: canvas.height,
        });
        setProgress(10 + Math.round((i / doc.numPages) * 90));
      }

      setPagePreviews(rendered);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to open PDF for signing.');
    } finally {
      setLoadingPages(false);
    }
  };

  const renderTypedSignature = (text: string): string => {
    if (typeof document === 'undefined' || !text.trim()) return '';
    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 140;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#111827';
    ctx.font = 'italic 58px Georgia, "Times New Roman", serif';
    ctx.textBaseline = 'middle';
    ctx.fillText(text.trim(), 16, 76);
    return canvas.toDataURL('image/png');
  };

  const handleSelectSigSource = (src: SigSource) => {
    setSigSource(src);
    if (src === 'type') {
      setSigDataUrl(renderTypedSignature(typedSig));
    }
  };

  const handleTypedSigChange = (val: string) => {
    setTypedSig(val);
    setSigDataUrl(renderTypedSignature(val));
  };

  const clearDrawPad = () => {
    const c = sigCanvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    ctx?.clearRect(0, 0, c.width, c.height);
    setSigDataUrl('');
  };

  const handlePadPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = sigCanvasRef.current;
    if (!c) return;
    c.setPointerCapture(e.pointerId);
    const rect = c.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * c.width;
    const y = ((e.clientY - rect.top) / rect.height) * c.height;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    isDrawingRef.current = true;
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handlePadPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const c = sigCanvasRef.current;
    if (!c) return;
    const rect = c.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * c.width;
    const y = ((e.clientY - rect.top) / rect.height) * c.height;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePadPointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const c = sigCanvasRef.current;
    if (c) setSigDataUrl(c.toDataURL('image/png'));
  };

  const handleSigUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setSigDataUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handlePlaceOnPage = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = (e.clientX - rect.left) / rect.width;
    const cy = (e.clientY - rect.top) / rect.height;

    if (toolMode === 'signature') {
      if (!sigDataUrl) {
        setError('Draw, type, or upload a signature first, then click on the page to place it.');
        return;
      }
      setError(null);
      const nw = 0.26;
      const nh = 0.08;
      setItems((prev) => [
        ...prev,
        {
          id: `sig-${Date.now()}`,
          pageIndex: currentPage,
          kind: 'signature',
          nx: Math.max(0, Math.min(1 - nw, cx - nw / 2)),
          ny: Math.max(0, Math.min(1 - nh, cy - nh / 2)),
          nw,
          nh,
          dataUrl: sigDataUrl,
        },
      ]);
    } else if (toolMode === 'text') {
      if (!noteText.trim()) return;
      setError(null);
      setItems((prev) => [
        ...prev,
        {
          id: `txt-${Date.now()}`,
          pageIndex: currentPage,
          kind: 'text',
          nx: Math.max(0.02, Math.min(0.82, cx)),
          ny: Math.max(0.02, Math.min(0.94, cy)),
          nw: 0.25,
          nh: 0.04,
          text: noteText.trim(),
        },
      ]);
    } else {
      setError(null);
      const nw = 0.28;
      const nh = 0.035;
      setItems((prev) => [
        ...prev,
        {
          id: `hl-${Date.now()}`,
          pageIndex: currentPage,
          kind: 'highlight',
          nx: Math.max(0, Math.min(1 - nw, cx - nw / 2)),
          ny: Math.max(0, Math.min(1 - nh, cy - nh / 2)),
          nw,
          nh,
        },
      ]);
    }
  };

  const handleExport = async () => {
    if (!sourceFile) return;
    if (items.length === 0) {
      setError('Click anywhere on the PDF preview to place at least one signature, note, or highlight.');
      return;
    }

    setExporting(true);
    setError(null);

    try {
      const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
      const bytes = await sourceFile.arrayBuffer();
      const doc = await PDFDocument.load(bytes);
      const font = await doc.embedFont(StandardFonts.HelveticaBold);
      const pages = doc.getPages();

      for (const item of items) {
        const page = pages[item.pageIndex];
        if (!page) continue;
        const { width, height } = page.getSize();
        const x = item.nx * width;
        const w = item.nw * width;
        const h = item.nh * height;
        // Convert top-down normalized Y into PDF bottom-up coordinates
        const y = height - (item.ny + item.nh) * height;

        if (item.kind === 'signature' && item.dataUrl) {
          const pngBytes = await (await fetch(item.dataUrl)).arrayBuffer();
          const img = await doc.embedPng(pngBytes);
          page.drawImage(img, { x, y, width: w, height: h });
        } else if (item.kind === 'text' && item.text) {
          page.drawText(item.text, {
            x,
            y: height - item.ny * height - 12,
            size: 12,
            font,
            color: rgb(0.08, 0.1, 0.14),
          });
        } else if (item.kind === 'highlight') {
          page.drawRectangle({
            x,
            y,
            width: w,
            height: h,
            color: rgb(1, 0.92, 0.25),
            opacity: 0.42,
          });
        }
      }

      const saved = await doc.save();
      const blob = new Blob([new Uint8Array(saved)], { type: 'application/pdf' });
      const filename = `${stripExtension(sourceFile.name)}-signed.pdf`;

      void saveCachedFiles(
        'pdf-sign-annotate',
        [{ filename, blob, meta: `${items.length} annotations · ${formatBytes(blob.size)}` }],
        settings.fileCacheMinutes
      );

      triggerDownload(blob, filename);
      setSavedName(`${filename} (${formatBytes(blob.size)})`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export signed PDF.');
    } finally {
      setExporting(false);
    }
  };

  const activePreview = pagePreviews[currentPage];
  const pageItems = items.filter((it) => it.pageIndex === currentPage);

  return (
    <div className="space-y-6">
      <DropZone
        accept="application/pdf,.pdf"
        acceptLabel="PDF document (.pdf)"
        quotaTier="always_free"
        toolKind="pdf-sign-annotate"
        allowMultipleOverride={false}
        onFilesAccepted={handleFileAccepted}
        helperText="Draw, type, or upload your signature, add text notes or highlights, and click directly on the page to place them."
      />

      {loadingPages && (
        <div className="space-y-2 rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-4">
          <p className="text-xs text-[#2E3035] dark:text-[#E4E5E7]">Rendering PDF pages ({progress}%)...</p>
          <div className="rz-progress">
            <div className="rz-progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      {pagePreviews.length > 0 && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Controls Panel */}
          <div className="space-y-4 rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-5 lg:col-span-5">
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => setToolMode('signature')}
                className={toolMode === 'signature' ? 'btn-primary !px-2 !py-2 !text-xs' : 'btn-secondary !px-2 !py-2 !text-xs'}
              >
                <PenTool className="h-3.5 w-3.5" aria-hidden="true" />
                Sign
              </button>
              <button
                type="button"
                onClick={() => setToolMode('text')}
                className={toolMode === 'text' ? 'btn-primary !px-2 !py-2 !text-xs' : 'btn-secondary !px-2 !py-2 !text-xs'}
              >
                <Type className="h-3.5 w-3.5" aria-hidden="true" />
                Text
              </button>
              <button
                type="button"
                onClick={() => setToolMode('highlight')}
                className={toolMode === 'highlight' ? 'btn-primary !px-2 !py-2 !text-xs' : 'btn-secondary !px-2 !py-2 !text-xs'}
              >
                <Highlighter className="h-3.5 w-3.5" aria-hidden="true" />
                Highlight
              </button>
            </div>

            {toolMode === 'signature' && (
              <div className="space-y-3">
                <div className="flex gap-2">
                  {(['draw', 'type', 'upload'] as SigSource[]).map((src) => (
                    <button
                      key={src}
                      type="button"
                      onClick={() => handleSelectSigSource(src)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize cursor-pointer ${
                        sigSource === src
                          ? 'bg-[#222325] text-white dark:bg-white dark:text-[#0E0F12]'
                          : 'border border-[#E4E5E7] dark:border-[#2A2C30] bg-white dark:bg-[#1A1B1E] text-[#2E3035] dark:text-[#E4E5E7]'
                      }`}
                    >
                      {src}
                    </button>
                  ))}
                </div>

                {sigSource === 'draw' && (
                  <div className="space-y-2">
                    <canvas
                      ref={sigCanvasRef}
                      width={420}
                      height={130}
                      onPointerDown={handlePadPointerDown}
                      onPointerMove={handlePadPointerMove}
                      onPointerUp={handlePadPointerUp}
                      onPointerLeave={handlePadPointerUp}
                      className="w-full cursor-crosshair touch-none rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-white"
                    />
                    <button
                      type="button"
                      onClick={clearDrawPad}
                      className="btn-secondary !px-3 !py-1 !text-xs"
                    >
                      Clear Signature Pad
                    </button>
                  </div>
                )}

                {sigSource === 'type' && (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={typedSig}
                      onChange={(e) => handleTypedSigChange(e.target.value)}
                      placeholder="Type your full name for signature"
                      className="rz-input"
                    />
                    {sigDataUrl && (
                      <div className="rounded-xl bg-white p-2">
                        <img src={sigDataUrl} alt="Typed signature preview" className="h-14 object-contain" />
                      </div>
                    )}
                  </div>
                )}

                {sigSource === 'upload' && (
                  <input
                    type="file"
                    accept="image/png"
                    onChange={handleSigUpload}
                    className="rz-input text-xs file:mr-3 file:rounded-full file:border-0 file:bg-[#222325] file:px-3 file:py-1 file:text-xs file:font-semibold file:text-white dark:file:bg-white dark:file:text-[#0E0F12]"
                  />
                )}
              </div>
            )}

            {toolMode === 'text' && (
              <div>
                <label htmlFor="pdf-note-input" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                  Annotation Text (click page to stamp)
                </label>
                <input
                  id="pdf-note-input"
                  type="text"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="e.g. Approved, Date: 2026-05-01, Initials"
                  className="rz-input mt-1.5"
                />
              </div>
            )}

            {toolMode === 'highlight' && (
              <p className="text-xs text-[#5F6268] dark:text-[#95979D]">
                Click anywhere on the PDF page preview to stamp a translucent highlight bar.
              </p>
            )}

            {items.length > 0 && (
              <div className="space-y-2 border-t border-[#E4E5E7] dark:border-[#2A2C30] pt-3">
                <p className="text-xs font-semibold text-[#18191B] dark:text-white">
                  Placed Annotations ({items.length})
                </p>
                <div className="max-h-36 space-y-1.5 overflow-y-auto pr-1">
                  {items.map((it) => (
                    <div
                      key={it.id}
                      className="flex items-center justify-between rounded-lg border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#141519] px-3 py-1.5 text-xs"
                    >
                      <span className="truncate text-[#2E3035] dark:text-[#E4E5E7]">
                        P{it.pageIndex + 1} · {it.kind === 'text' ? it.text : it.kind}
                      </span>
                      <button
                        type="button"
                        onClick={() => setItems((prev) => prev.filter((x) => x.id !== it.id))}
                        aria-label="Remove annotation"
                        className="text-[#5F6268] dark:text-[#95979D] hover:text-amber-200 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleExport}
              disabled={exporting || items.length === 0}
              className="btn-primary w-full"
            >
              {exporting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="h-4 w-4" aria-hidden="true" />
              )}
              Flatten &amp; Download Signed PDF
            </button>

            {error && (
              <p role="alert" className="text-xs text-amber-900 dark:text-amber-200">
                {error}
              </p>
            )}
            {savedName && (
              <p className="text-xs text-[#2E3035] dark:text-[#E4E5E7]">Saved {savedName}</p>
            )}
          </div>

          {/* Interactive PDF Page Stage */}
          <div className="space-y-3 rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-4 lg:col-span-7">
            <div className="flex items-center justify-between text-xs text-[#5F6268] dark:text-[#95979D]">
              <span>Click anywhere on the page below to place your {toolMode}.</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentPage === 0}
                  onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
                  className="rounded-lg border border-[#E4E5E7] dark:border-[#2A2C30] bg-white dark:bg-[#1A1B1E] p-1 text-[#18191B] dark:text-white disabled:opacity-30 cursor-pointer"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="tabular-nums text-[#18191B] dark:text-white">
                  Page {currentPage + 1} / {pagePreviews.length}
                </span>
                <button
                  type="button"
                  disabled={currentPage >= pagePreviews.length - 1}
                  onClick={() => setCurrentPage((p) => Math.min(pagePreviews.length - 1, p + 1))}
                  className="rounded-lg border border-[#E4E5E7] dark:border-[#2A2C30] bg-white dark:bg-[#1A1B1E] p-1 text-[#18191B] dark:text-white disabled:opacity-30 cursor-pointer"
                  aria-label="Next page"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {activePreview && (
              <div
                onClick={handlePlaceOnPage}
                className="relative mx-auto inline-block w-full cursor-crosshair overflow-hidden rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-white"
              >
                <img
                  src={activePreview.url}
                  alt={`PDF Page ${currentPage + 1}`}
                  className="block w-full select-none"
                  draggable={false}
                />
                {pageItems.map((it) => (
                  <div
                    key={it.id}
                    style={{
                      left: `${it.nx * 100}%`,
                      top: `${it.ny * 100}%`,
                      width: `${it.nw * 100}%`,
                      height: `${it.nh * 100}%`,
                    }}
                    className="pointer-events-none absolute"
                  >
                    {it.kind === 'signature' && it.dataUrl && (
                      <img src={it.dataUrl} alt="Placed signature" className="h-full w-full object-contain" />
                    )}
                    {it.kind === 'text' && (
                      <span className="whitespace-nowrap text-xs font-bold text-[#111827]">
                        {it.text}
                      </span>
                    )}
                    {it.kind === 'highlight' && (
                      <div className="h-full w-full bg-yellow-300/45" />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
