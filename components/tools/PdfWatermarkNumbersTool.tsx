'use client';

import React, { useState } from 'react';
import { Download, Hash, Loader2, Stamp } from 'lucide-react';
import { DropZone } from './DropZone';
import { useFirebase } from '@/context/FirebaseContext';
import { saveCachedFiles } from '@/lib/fileCache';
import { formatBytes, stripExtension, triggerDownload } from '@/lib/siteConfig';

type WatermarkType = 'text' | 'image' | 'none';
type PageNumPosition = 'bottom-center' | 'bottom-right' | 'top-right';
type PageNumFormat = 'plain' | 'slash' | 'page-of';

function hexToRgbUnit(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255 || 0;
  const g = parseInt(clean.slice(2, 4), 16) / 255 || 0;
  const b = parseInt(clean.slice(4, 6), 16) / 255 || 0;
  return [r, g, b];
}

export function PdfWatermarkNumbersTool() {
  const { settings } = useFirebase();
  const [sourceFile, setSourceFile] = useState<File | null>(null);

  // Watermark settings
  const [wmType, setWmType] = useState<WatermarkType>('text');
  const [wmText, setWmText] = useState('CONFIDENTIAL');
  const [wmSize, setWmSize] = useState(44);
  const [wmOpacity, setWmOpacity] = useState(22);
  const [wmAngle, setWmAngle] = useState(-35);
  const [wmColor, setWmColor] = useState('#404145');
  const [wmTiled, setWmTiled] = useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoScale, setLogoScale] = useState(30);

  // Page numbers settings
  const [addPageNumbers, setAddPageNumbers] = useState(true);
  const [numPos, setNumPos] = useState<PageNumPosition>('bottom-center');
  const [numFormat, setNumFormat] = useState<PageNumFormat>('page-of');
  const [startNum, setStartNum] = useState(1);

  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ filename: string; size: number; pages: number } | null>(null);

  const handleApply = async () => {
    if (!sourceFile) return;
    if (wmType === 'none' && !addPageNumbers) {
      setError('Enable either a watermark or page numbers before applying.');
      return;
    }
    if (wmType === 'image' && !logoFile) {
      setError('Upload a PNG or JPG logo image for image watermarking.');
      return;
    }

    setBusy(true);
    setError(null);
    setResult(null);
    setProgress(15);

    try {
      const { PDFDocument, StandardFonts, rgb, degrees } = await import('pdf-lib');
      const bytes = await sourceFile.arrayBuffer();
      const doc = await PDFDocument.load(bytes);
      const font = await doc.embedFont(StandardFonts.HelveticaBold);
      const regularFont = await doc.embedFont(StandardFonts.Helvetica);

      let embeddedLogo = null;
      if (wmType === 'image' && logoFile) {
        const logoBytes = await logoFile.arrayBuffer();
        const isPng =
          logoFile.type === 'image/png' || logoFile.name.toLowerCase().endsWith('.png');
        embeddedLogo = isPng ? await doc.embedPng(logoBytes) : await doc.embedJpg(logoBytes);
      }

      const pages = doc.getPages();
      const [wr, wg, wb] = hexToRgbUnit(wmColor);
      const alpha = Math.max(0.05, Math.min(1, wmOpacity / 100));

      pages.forEach((page, idx) => {
        const { width, height } = page.getSize();

        if (wmType === 'text' && wmText.trim()) {
          const text = wmText.trim();
          const textWidth = font.widthOfTextAtSize(text, wmSize);
          if (wmTiled) {
            const stepX = Math.max(textWidth + 70, 180);
            const stepY = Math.max(wmSize * 3.2, 140);
            for (let x = -40; x < width + 80; x += stepX) {
              for (let y = 40; y < height + 40; y += stepY) {
                page.drawText(text, {
                  x,
                  y,
                  size: wmSize * 0.72,
                  font,
                  color: rgb(wr, wg, wb),
                  opacity: alpha,
                  rotate: degrees(wmAngle),
                });
              }
            }
          } else {
            page.drawText(text, {
              x: Math.max(20, (width - textWidth * 0.85) / 2),
              y: height / 2,
              size: wmSize,
              font,
              color: rgb(wr, wg, wb),
              opacity: alpha,
              rotate: degrees(wmAngle),
            });
          }
        } else if (wmType === 'image' && embeddedLogo) {
          const targetW = (width * logoScale) / 100;
          const aspect = embeddedLogo.height / embeddedLogo.width;
          const targetH = targetW * aspect;
          page.drawImage(embeddedLogo, {
            x: (width - targetW) / 2,
            y: (height - targetH) / 2,
            width: targetW,
            height: targetH,
            opacity: alpha,
          });
        }

        if (addPageNumbers) {
          const current = startNum + idx;
          const total = startNum + pages.length - 1;
          const label =
            numFormat === 'plain'
              ? `${current}`
              : numFormat === 'slash'
                ? `${current} / ${total}`
                : `Page ${current} of ${total}`;
          const numSize = 10;
          const labelW = regularFont.widthOfTextAtSize(label, numSize);
          const margin = 28;
          const x =
            numPos === 'bottom-center' ? (width - labelW) / 2 : width - labelW - margin;
          const y = numPos === 'top-right' ? height - margin : margin * 0.75;

          page.drawText(label, {
            x,
            y,
            size: numSize,
            font: regularFont,
            color: rgb(0.25, 0.27, 0.3),
          });
        }

        setProgress(20 + Math.round(((idx + 1) / pages.length) * 70));
      });

      const saved = await doc.save();
      const blob = new Blob([new Uint8Array(saved)], { type: 'application/pdf' });
      const filename = `${stripExtension(sourceFile.name)}-stamped.pdf`;

      void saveCachedFiles(
        'pdf-watermark-numbers',
        [{ filename, blob, meta: `${pages.length} pages · ${formatBytes(blob.size)}` }],
        settings.fileCacheMinutes
      );

      triggerDownload(blob, filename);
      setResult({ filename, size: blob.size, pages: pages.length });
      setProgress(100);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to stamp this PDF.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <DropZone
        accept="application/pdf,.pdf"
        acceptLabel="PDF document (.pdf)"
        quotaTier="always_free"
        toolKind="pdf-watermark-numbers"
        allowMultipleOverride={false}
        onFilesAccepted={(files) => {
          if (files[0]) {
            setSourceFile(files[0]);
            setError(null);
            setResult(null);
          }
        }}
        helperText="Stamp custom text or logo watermarks and automatic page numbers on every page locally."
      />

      {sourceFile && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Watermark Card */}
          <div className="space-y-4 rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-5">
            <div className="flex items-center justify-between">
              <h3 className="inline-flex items-center gap-2 text-sm font-semibold text-[#18191B] dark:text-white">
                <Stamp className="h-4 w-4" aria-hidden="true" />
                Watermark
              </h3>
              <div className="flex gap-1.5">
                {(['text', 'image', 'none'] as WatermarkType[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setWmType(t)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize cursor-pointer ${
                      wmType === t
                        ? 'bg-[#222325] text-white dark:bg-white dark:text-[#0E0F12]'
                        : 'border border-[#E4E5E7] dark:border-[#2A2C30] bg-white dark:bg-[#1A1B1E] text-[#2E3035] dark:text-[#E4E5E7]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {wmType === 'text' && (
              <div className="space-y-3">
                <div>
                  <label htmlFor="wm-text" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                    Watermark Text
                  </label>
                  <input
                    id="wm-text"
                    type="text"
                    value={wmText}
                    onChange={(e) => setWmText(e.target.value)}
                    placeholder="e.g. CONFIDENTIAL, DRAFT, or your company name"
                    className="rz-input mt-1"
                  />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label htmlFor="wm-size" className="block text-xs text-[#5F6268] dark:text-[#95979D]">
                      Font Size ({wmSize}pt)
                    </label>
                    <input
                      id="wm-size"
                      type="range"
                      min={16}
                      max={88}
                      value={wmSize}
                      onChange={(e) => setWmSize(Number(e.target.value))}
                      className="mt-2 w-full accent-white"
                    />
                  </div>
                  <div>
                    <label htmlFor="wm-angle" className="block text-xs text-[#5F6268] dark:text-[#95979D]">
                      Angle ({wmAngle}°)
                    </label>
                    <input
                      id="wm-angle"
                      type="range"
                      min={-60}
                      max={60}
                      value={wmAngle}
                      onChange={(e) => setWmAngle(Number(e.target.value))}
                      className="mt-2 w-full accent-white"
                    />
                  </div>
                  <div>
                    <label htmlFor="wm-color" className="block text-xs text-[#5F6268] dark:text-[#95979D]">
                      Color
                    </label>
                    <input
                      id="wm-color"
                      type="color"
                      value={wmColor}
                      onChange={(e) => setWmColor(e.target.value)}
                      className="mt-1 h-8 w-full cursor-pointer rounded border border-[#E4E5E7] dark:border-[#2A2C30] bg-transparent"
                    />
                  </div>
                </div>
                <label className="inline-flex items-center gap-2 text-xs text-[#2E3035] dark:text-[#E4E5E7] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={wmTiled}
                    onChange={(e) => setWmTiled(e.target.checked)}
                    className="h-4 w-4 accent-white"
                  />
                  Tile watermark across entire page
                </label>
              </div>
            )}

            {wmType === 'image' && (
              <div className="space-y-3">
                <label htmlFor="wm-logo" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                  Upload PNG or JPG Logo
                </label>
                <input
                  id="wm-logo"
                  type="file"
                  accept="image/png,image/jpeg"
                  onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                  className="rz-input text-xs file:mr-3 file:rounded-full file:border-0 file:bg-[#222325] file:px-3 file:py-1 file:text-xs file:font-semibold file:text-white dark:file:bg-white dark:file:text-[#0E0F12]"
                />
                <div>
                  <label htmlFor="wm-logo-scale" className="block text-xs text-[#5F6268] dark:text-[#95979D]">
                    Logo Width ({logoScale}% of page)
                  </label>
                  <input
                    id="wm-logo-scale"
                    type="range"
                    min={10}
                    max={80}
                    value={logoScale}
                    onChange={(e) => setLogoScale(Number(e.target.value))}
                    className="mt-2 w-full accent-white"
                  />
                </div>
              </div>
            )}

            {wmType !== 'none' && (
              <div>
                <div className="flex justify-between text-xs text-[#5F6268] dark:text-[#95979D]">
                  <label htmlFor="wm-opacity">Opacity</label>
                  <span className="tabular-nums text-[#18191B] dark:text-white">{wmOpacity}%</span>
                </div>
                <input
                  id="wm-opacity"
                  type="range"
                  min={5}
                  max={85}
                  value={wmOpacity}
                  onChange={(e) => setWmOpacity(Number(e.target.value))}
                  className="mt-1.5 w-full accent-white"
                />
              </div>
            )}
          </div>

          {/* Page Numbers Card */}
          <div className="space-y-4 rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-5">
            <div className="flex items-center justify-between">
              <h3 className="inline-flex items-center gap-2 text-sm font-semibold text-[#18191B] dark:text-white">
                <Hash className="h-4 w-4" aria-hidden="true" />
                Page Numbers
              </h3>
              <label className="inline-flex items-center gap-2 text-xs text-[#2E3035] dark:text-[#E4E5E7] cursor-pointer">
                <input
                  type="checkbox"
                  checked={addPageNumbers}
                  onChange={(e) => setAddPageNumbers(e.target.checked)}
                  className="h-4 w-4 accent-white"
                />
                Enable
              </label>
            </div>

            {addPageNumbers && (
              <div className="space-y-3">
                <div>
                  <label htmlFor="pn-pos" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                    Position
                  </label>
                  <select
                    id="pn-pos"
                    value={numPos}
                    onChange={(e) => setNumPos(e.target.value as PageNumPosition)}
                    className="rz-input mt-1 text-sm"
                  >
                    <option value="bottom-center" className="bg-white dark:bg-[#1A1B1E]">Bottom Center</option>
                    <option value="bottom-right" className="bg-white dark:bg-[#1A1B1E]">Bottom Right</option>
                    <option value="top-right" className="bg-white dark:bg-[#1A1B1E]">Top Right</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="pn-fmt" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                      Format
                    </label>
                    <select
                      id="pn-fmt"
                      value={numFormat}
                      onChange={(e) => setNumFormat(e.target.value as PageNumFormat)}
                      className="rz-input mt-1 text-sm"
                    >
                      <option value="page-of" className="bg-white dark:bg-[#1A1B1E]">Page 1 of 10</option>
                      <option value="slash" className="bg-white dark:bg-[#1A1B1E]">1 / 10</option>
                      <option value="plain" className="bg-white dark:bg-[#1A1B1E]">1, 2, 3...</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="pn-start" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                      Starting Number
                    </label>
                    <input
                      id="pn-start"
                      type="number"
                      min={1}
                      value={startNum}
                      onChange={(e) => setStartNum(Math.max(1, Number(e.target.value) || 1))}
                      placeholder="1"
                      className="rz-input mt-1 tabular-nums"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="pt-2">
              <button
                type="button"
                onClick={handleApply}
                disabled={busy}
                className="btn-primary w-full"
              >
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Download className="h-4 w-4" aria-hidden="true" />
                )}
                Apply &amp; Download Stamped PDF
              </button>
            </div>

            {busy && (
              <div className="rz-progress">
                <div className="rz-progress-fill" style={{ width: `${progress}%` }} />
              </div>
            )}

            {error && (
              <p role="alert" className="text-xs text-amber-900 dark:text-amber-200">
                {error}
              </p>
            )}

            {result && (
              <p className="text-xs text-[#2E3035] dark:text-[#E4E5E7]">
                Saved <span className="font-semibold text-[#18191B] dark:text-white">{result.filename}</span> ({result.pages} pages, {formatBytes(result.size)}).
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
