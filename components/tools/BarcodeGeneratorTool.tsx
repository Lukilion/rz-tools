'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Download, Lock } from 'lucide-react';
import { useFirebase } from '@/context/FirebaseContext';
import { saveCachedFiles } from '@/lib/fileCache';
import { triggerDownload } from '@/lib/siteConfig';

type BarcodeFormat = 'CODE128' | 'EAN13' | 'UPC' | 'CODE39' | 'ITF14';

const FORMAT_META: Record<
  BarcodeFormat,
  { label: string; sample: string; hint: string }
> = {
  CODE128: {
    label: 'Code 128 (Universal)',
    sample: 'RZ-2026-0091',
    hint: 'Supports letters, numbers, and ASCII symbols.',
  },
  EAN13: {
    label: 'EAN-13 (Retail Global)',
    sample: '5901234123457',
    hint: 'Enter 12 or 13 digits (check digit auto-validated).',
  },
  UPC: {
    label: 'UPC-A (North America Retail)',
    sample: '012345678905',
    hint: 'Enter 11 or 12 numeric digits.',
  },
  CODE39: {
    label: 'Code 39 (Inventory / Logistics)',
    sample: 'SKU-4821A',
    hint: 'Uppercase A–Z, 0–9, and - . $ / + % space.',
  },
  ITF14: {
    label: 'ITF-14 (Shipping Cartons)',
    sample: '10012345678902',
    hint: 'Enter 13 or 14 numeric digits.',
  },
};

export function BarcodeGeneratorTool() {
  const { settings } = useFirebase();
  const [format, setFormat] = useState<BarcodeFormat>('CODE128');
  const [value, setValue] = useState<string>(FORMAT_META.CODE128.sample);
  const [barWidth, setBarWidth] = useState<number>(2);
  const [barHeight, setBarHeight] = useState<number>(96);
  const [displayValue, setDisplayValue] = useState<boolean>(true);
  const [lineColor, setLineColor] = useState<string>('#0E0F12');
  const [bgColor, setBgColor] = useState<string>('#ffffff');
  const [error, setError] = useState<string | null>(null);

  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    let active = true;
    const trimmed = value.trim();
    if (!trimmed || !svgRef.current) return;

    (async () => {
      try {
        const JsBarcode = (await import('jsbarcode')).default;
        if (!active || !svgRef.current) return;
        JsBarcode(svgRef.current, trimmed, {
          format,
          width: barWidth,
          height: barHeight,
          displayValue,
          lineColor,
          background: bgColor,
          margin: 14,
          fontOptions: 'bold',
          fontSize: 15,
        });
        setError(null);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : `Invalid input for ${format}. ${FORMAT_META[format].hint}`
        );
      }
    })();

    return () => {
      active = false;
    };
  }, [barHeight, barWidth, bgColor, displayValue, format, lineColor, value]);

  const handleFormatChange = (nextFmt: BarcodeFormat) => {
    setFormat(nextFmt);
    setValue(FORMAT_META[nextFmt].sample);
    setError(null);
  };

  const downloadSvg = () => {
    if (!svgRef.current || error) return;
    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(svgRef.current);
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const filename = `reliablz-barcode-${format.toLowerCase()}.svg`;
    void saveCachedFiles(
      'barcode-generator',
      [{ filename, blob, meta: `${format} Vector SVG` }],
      settings.fileCacheMinutes
    );
    triggerDownload(blob, filename);
  };

  const downloadPng = async () => {
    if (!svgRef.current || error) return;
    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(svgRef.current);
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => {
        URL.revokeObjectURL(url);
        resolve(el);
      };
      el.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Failed to rasterize barcode.'));
      };
      el.src = url;
    });

    const scale = 2;
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, img.width * scale);
    canvas.height = Math.max(1, img.height * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/png')
    );
    if (!blob) return;

    const filename = `reliablz-barcode-${format.toLowerCase()}.png`;
    void saveCachedFiles(
      'barcode-generator',
      [{ filename, blob, meta: `${format} High-DPI PNG` }],
      settings.fileCacheMinutes
    );
    triggerDownload(blob, filename);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          <div>
            <label htmlFor="bc-format" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
              Barcode Symbology
            </label>
            <select
              id="bc-format"
              value={format}
              onChange={(e) => handleFormatChange(e.target.value as BarcodeFormat)}
              className="rz-input mt-1.5 text-sm"
            >
              {(Object.keys(FORMAT_META) as BarcodeFormat[]).map((key) => (
                <option key={key} value={key} className="bg-white dark:bg-[#1A1B1E]">
                  {FORMAT_META[key].label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="bc-value" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
              Barcode Value
            </label>
            <input
              id="bc-value"
              type="text"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={`e.g. ${FORMAT_META[format].sample}`}
              className="rz-input mt-1.5 font-mono"
            />
            <p className="mt-1 text-xs text-[#5F6268] dark:text-[#95979D]">{FORMAT_META[format].hint}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between text-xs text-[#5F6268] dark:text-[#95979D]">
                <label htmlFor="bc-width">Bar Width</label>
                <span className="tabular-nums text-[#18191B] dark:text-white">{barWidth}px</span>
              </div>
              <input
                id="bc-width"
                type="range"
                min={1}
                max={4}
                step={0.5}
                value={barWidth}
                onChange={(e) => setBarWidth(Number(e.target.value))}
                className="mt-2 w-full accent-white"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs text-[#5F6268] dark:text-[#95979D]">
                <label htmlFor="bc-height">Bar Height</label>
                <span className="tabular-nums text-[#18191B] dark:text-white">{barHeight}px</span>
              </div>
              <input
                id="bc-height"
                type="range"
                min={40}
                max={160}
                step={4}
                value={barHeight}
                onChange={(e) => setBarHeight(Number(e.target.value))}
                className="mt-2 w-full accent-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 pt-1">
            <label className="flex items-center gap-2 text-xs text-[#2E3035] dark:text-[#E4E5E7]">
              <span>Bars</span>
              <input
                type="color"
                value={lineColor}
                onChange={(e) => setLineColor(e.target.value)}
                className="h-8 w-10 cursor-pointer rounded border border-[#E4E5E7] dark:border-[#2A2C30] bg-transparent"
              />
            </label>
            <label className="flex items-center gap-2 text-xs text-[#2E3035] dark:text-[#E4E5E7]">
              <span>Background</span>
              <input
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="h-8 w-10 cursor-pointer rounded border border-[#E4E5E7] dark:border-[#2A2C30] bg-transparent"
              />
            </label>
            <label className="inline-flex items-center gap-2 text-xs text-[#2E3035] dark:text-[#E4E5E7] cursor-pointer">
              <input
                type="checkbox"
                checked={displayValue}
                onChange={(e) => setDisplayValue(e.target.checked)}
                className="h-4 w-4 accent-white"
              />
              Show Human-Readable Text
            </label>
          </div>

          {error && (
            <p role="alert" className="rounded-xl border border-amber-300/35 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-900 dark:text-amber-100">
              {error}
            </p>
          )}
        </div>

        {/* Live Preview & Export */}
        <div className="flex flex-col items-center justify-between rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-6 lg:col-span-6">
          <div className="flex min-h-[190px] w-full items-center justify-center overflow-x-auto rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-white p-4">
            <svg ref={svgRef} className="max-w-full" />
          </div>

          <div className="mt-5 flex w-full flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={downloadPng}
              disabled={Boolean(error) || !value.trim()}
              className="btn-primary flex-1 !py-2.5 !text-xs"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download PNG (2× Print)
            </button>
            <button
              type="button"
              onClick={downloadSvg}
              disabled={Boolean(error) || !value.trim()}
              className="btn-secondary flex-1 !py-2.5 !text-xs"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download Vector SVG
            </button>
          </div>
        </div>
      </div>

      <p className="flex items-center gap-1.5 text-xs text-[#5F6268] dark:text-[#95979D]">
        <Lock className="h-3.5 w-3.5 text-[#18191B] dark:text-white" aria-hidden="true" />
        Print-ready retail and warehouse barcodes rendered locally as crisp SVG &amp; 2× PNG.
      </p>
    </div>
  );
}
