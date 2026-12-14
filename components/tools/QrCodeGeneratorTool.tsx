'use client';

import React, { useEffect, useState } from 'react';
import { Download, Lock } from 'lucide-react';
import { useFirebase } from '@/context/FirebaseContext';
import { saveCachedFiles } from '@/lib/fileCache';
import { triggerDownload } from '@/lib/siteConfig';

type EcLevel = 'L' | 'M' | 'Q' | 'H';

export function QrCodeGeneratorTool() {
  const { settings } = useFirebase();
  const [content, setContent] = useState<string>('https://tools.reliablzz.com');
  const [fgColor, setFgColor] = useState<string>('#0E0F12');
  const [bgColor, setBgColor] = useState<string>('#ffffff');
  const [size, setSize] = useState<number>(512);
  const [margin, setMargin] = useState<number>(2);
  const [ecLevel, setEcLevel] = useState<EcLevel>('M');
  const [pngDataUrl, setPngDataUrl] = useState<string>('');
  const [svgMarkup, setSvgMarkup] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const trimmedContent = content.trim();

  useEffect(() => {
    let active = true;
    if (!trimmedContent) {
      return;
    }

    (async () => {
      try {
        const QRCode = await import('qrcode');
        const opts = {
          width: size,
          margin,
          errorCorrectionLevel: ecLevel,
          color: {
            dark: fgColor,
            light: bgColor,
          },
        };
        const [dataUrl, svg] = await Promise.all([
          QRCode.toDataURL(trimmedContent, opts),
          QRCode.toString(trimmedContent, { ...opts, type: 'svg' }),
        ]);
        if (!active) return;
        setPngDataUrl(dataUrl);
        setSvgMarkup(svg);
        setError(null);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to encode QR code.');
      }
    })();

    return () => {
      active = false;
    };
  }, [bgColor, trimmedContent, ecLevel, fgColor, margin, size]);

  const activePngUrl = trimmedContent ? pngDataUrl : '';
  const activeSvgMarkup = trimmedContent ? svgMarkup : '';

  const downloadPng = async () => {
    if (!activePngUrl) return;
    const res = await fetch(activePngUrl);
    const blob = await res.blob();
    void saveCachedFiles(
      'qr-code-generator',
      [{ filename: 'reliablz-qrcode.png', blob, meta: `${size}×${size} PNG` }],
      settings.fileCacheMinutes
    );
    triggerDownload(blob, 'reliablz-qrcode.png');
  };

  const downloadSvg = () => {
    if (!activeSvgMarkup) return;
    const blob = new Blob([activeSvgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    void saveCachedFiles(
      'qr-code-generator',
      [{ filename: 'reliablz-qrcode.svg', blob, meta: 'Vector SVG' }],
      settings.fileCacheMinutes
    );
    triggerDownload(blob, 'reliablz-qrcode.svg');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Controls */}
        <div className="space-y-4 lg:col-span-7">
          <div>
            <label htmlFor="qr-text" className="block text-xs font-medium text-[#e1e4e6]">
              URL, Text, Email, or Wi-Fi Payload
            </label>
            <textarea
              id="qr-text"
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Paste a website URL, email, text, or Wi-Fi string — e.g. https://reliablzz.com"
              className="rz-input mt-1.5 resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <label htmlFor="qr-fg" className="block text-xs font-medium text-[#e1e4e6]">
                Foreground
              </label>
              <div className="mt-1.5 flex items-center gap-2">
                <input
                  id="qr-fg"
                  type="color"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                  className="h-9 w-11 cursor-pointer rounded border border-white/20 bg-transparent"
                />
                <span className="font-mono text-xs text-[#e1e4e6] uppercase">{fgColor}</span>
              </div>
            </div>

            <div>
              <label htmlFor="qr-bg" className="block text-xs font-medium text-[#e1e4e6]">
                Background
              </label>
              <div className="mt-1.5 flex items-center gap-2">
                <input
                  id="qr-bg"
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="h-9 w-11 cursor-pointer rounded border border-white/20 bg-transparent"
                />
                <span className="font-mono text-xs text-[#e1e4e6] uppercase">{bgColor}</span>
              </div>
            </div>

            <div>
              <label htmlFor="qr-ec" className="block text-xs font-medium text-[#e1e4e6]">
                Error Correction
              </label>
              <select
                id="qr-ec"
                value={ecLevel}
                onChange={(e) => setEcLevel(e.target.value as EcLevel)}
                className="rz-input mt-1.5 text-sm"
              >
                <option value="L" className="bg-[#1A1B1E]">Low (7%)</option>
                <option value="M" className="bg-[#1A1B1E]">Medium (15%)</option>
                <option value="Q" className="bg-[#1A1B1E]">Quartile (25%)</option>
                <option value="H" className="bg-[#1A1B1E]">High (30%)</option>
              </select>
            </div>

            <div>
              <label htmlFor="qr-size" className="block text-xs font-medium text-[#e1e4e6]">
                PNG Size (px)
              </label>
              <select
                id="qr-size"
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
                className="rz-input mt-1.5 text-sm tabular-nums"
              >
                <option value={256} className="bg-[#1A1B1E]">256 × 256</option>
                <option value={512} className="bg-[#1A1B1E]">512 × 512</option>
                <option value={1024} className="bg-[#1A1B1E]">1024 × 1024</option>
              </select>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs">
              <label htmlFor="qr-margin" className="font-medium text-[#e1e4e6]">
                Quiet-Zone Margin
              </label>
              <span className="tabular-nums text-white">{margin} modules</span>
            </div>
            <input
              id="qr-margin"
              type="range"
              min={0}
              max={6}
              value={margin}
              onChange={(e) => setMargin(Number(e.target.value))}
              className="mt-2 w-full accent-white cursor-pointer"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-amber-200">
              {error}
            </p>
          )}
        </div>

        {/* Preview & Download */}
        <div className="flex flex-col items-center justify-between rounded-2xl border border-white/15 bg-black/25 p-6 lg:col-span-5">
          {activePngUrl ? (
            <img
              src={activePngUrl}
              alt="Generated custom QR code"
              className="h-56 w-56 rounded-xl border border-white/15 object-contain shadow-lg"
            />
          ) : (
            <div className="flex h-56 w-56 items-center justify-center rounded-xl border border-dashed border-white/20 text-xs text-[#9da7b3]">
              Enter text or a URL to preview
            </div>
          )}

          <div className="mt-5 flex w-full flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={downloadPng}
              disabled={!activePngUrl}
              className="btn-primary flex-1 !py-2.5 !text-xs"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download PNG
            </button>
            <button
              type="button"
              onClick={downloadSvg}
              disabled={!activeSvgMarkup}
              className="btn-secondary flex-1 !py-2.5 !text-xs"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download SVG
            </button>
          </div>
        </div>
      </div>

      <p className="flex items-center gap-1.5 text-xs text-[#9da7b3]">
        <Lock className="h-3.5 w-3.5 text-[#e1e4e6]" aria-hidden="true" />
        Always free · Static QR codes generated locally never expire and never track scans.
      </p>
    </div>
  );
}
