'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Pipette } from 'lucide-react';
import { DropZone } from './DropZone';

interface SampledColor {
  hex: string;
  rgb: string;
  hsl: string;
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function rgbToHsl(r: number, g: number, b: number): string {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h *= 60;
  }
  return `hsl(${Math.round(h)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
}

function makeColor(r: number, g: number, b: number): SampledColor {
  return {
    hex: rgbToHex(r, g, b),
    rgb: `rgb(${r}, ${g}, ${b})`,
    hsl: rgbToHsl(r, g, b),
  };
}

function extractDominantPalette(ctx: CanvasRenderingContext2D, w: number, h: number): SampledColor[] {
  const stepX = Math.max(1, Math.floor(w / 64));
  const stepY = Math.max(1, Math.floor(h / 64));
  const data = ctx.getImageData(0, 0, w, h).data;
  const buckets = new Map<string, { r: number; g: number; b: number; count: number }>();

  for (let y = 0; y < h; y += stepY) {
    for (let x = 0; x < w; x += stepX) {
      const idx = (y * w + x) * 4;
      const a = data[idx + 3];
      if (a < 128) continue;
      // Quantize into 24-unit color bins
      const qr = Math.round(data[idx] / 24) * 24;
      const qg = Math.round(data[idx + 1] / 24) * 24;
      const qb = Math.round(data[idx + 2] / 24) * 24;
      const key = `${qr},${qg},${qb}`;
      const existing = buckets.get(key);
      if (existing) {
        existing.r += data[idx];
        existing.g += data[idx + 1];
        existing.b += data[idx + 2];
        existing.count += 1;
      } else {
        buckets.set(key, { r: data[idx], g: data[idx + 1], b: data[idx + 2], count: 1 });
      }
    }
  }

  return Array.from(buckets.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 8)
    .map((b) =>
      makeColor(Math.round(b.r / b.count), Math.round(b.g / b.count), Math.round(b.b / b.count))
    );
}

export function ImageColorPickerTool() {
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [picked, setPicked] = useState<SampledColor | null>(null);
  const [hoverColor, setHoverColor] = useState<SampledColor | null>(null);
  const [palette, setPalette] = useState<SampledColor[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!imgEl || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const maxW = 1000;
    const scale = Math.min(1, maxW / (imgEl.naturalWidth || 1));
    canvas.width = Math.max(1, Math.round((imgEl.naturalWidth || 1) * scale));
    canvas.height = Math.max(1, Math.round((imgEl.naturalHeight || 1) * scale));
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    ctx.drawImage(imgEl, 0, 0, canvas.width, canvas.height);

    const dominant = extractDominantPalette(ctx, canvas.width, canvas.height);
    setPalette(dominant);
    if (dominant[0]) setPicked(dominant[0]);
  }, [imgEl]);

  const handleFileAccepted = (files: File[]) => {
    const file = files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      setImgEl(img);
    };
    img.src = url;
  };

  const sampleAtEvent = (e: React.MouseEvent<HTMLCanvasElement>): SampledColor | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * canvas.width);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * canvas.height);
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    const pixel = ctx.getImageData(
      Math.max(0, Math.min(canvas.width - 1, x)),
      Math.max(0, Math.min(canvas.height - 1, y)),
      1,
      1
    ).data;
    return makeColor(pixel[0], pixel[1], pixel[2]);
  };

  const copyValue = async (key: string, val: string) => {
    await navigator.clipboard.writeText(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey((c) => (c === key ? null : c)), 1600);
  };

  const activeColor = hoverColor || picked;

  return (
    <div className="space-y-6">
      <DropZone
        accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
        acceptLabel="PNG, JPG, WebP, GIF, AVIF"
        quotaTier="always_free"
        toolKind="image-color-picker"
        allowMultipleOverride={false}
        onFilesAccepted={handleFileAccepted}
        helperText="Hover and click any pixel to sample exact HEX, RGB, and HSL values — plus auto-extract the dominant color palette."
      />

      {imgEl && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-4 lg:col-span-7">
            <canvas
              ref={canvasRef}
              onMouseMove={(e) => {
                const c = sampleAtEvent(e);
                if (c) setHoverColor(c);
              }}
              onMouseLeave={() => setHoverColor(null)}
              onClick={(e) => {
                const c = sampleAtEvent(e);
                if (c) setPicked(c);
              }}
              className="max-h-[440px] max-w-full cursor-crosshair rounded-lg border border-[#E4E5E7] dark:border-[#2A2C30] object-contain"
            />
            <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs text-[#5F6268] dark:text-[#95979D]">
              <Pipette className="h-3.5 w-3.5 text-[#18191B] dark:text-white" aria-hidden="true" />
              Hover to preview live pixel · Click to lock swatch
            </p>
          </div>

          <div className="space-y-5 rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-5 lg:col-span-5">
            {activeColor && (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div
                    style={{ backgroundColor: activeColor.hex }}
                    className="h-14 w-14 shrink-0 rounded-xl border border-[#D0D2D6] dark:border-white/20 shadow"
                  />
                  <div>
                    <p className="text-xs text-[#5F6268] dark:text-[#95979D]">
                      {hoverColor ? 'Live Pixel' : 'Selected Swatch'}
                    </p>
                    <p className="font-mono text-lg font-bold text-[#18191B] dark:text-white">{activeColor.hex}</p>
                  </div>
                </div>

                {picked && (
                  <div className="space-y-2">
                    {[
                      { label: 'HEX', val: picked.hex },
                      { label: 'RGB', val: picked.rgb },
                      { label: 'HSL', val: picked.hsl },
                    ].map((row) => (
                      <div
                        key={row.label}
                        className="flex items-center justify-between rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#141519] px-3 py-2 text-xs"
                      >
                        <span className="text-[#5F6268] dark:text-[#95979D]">{row.label}</span>
                        <span className="font-mono text-[#18191B] dark:text-white">{row.val}</span>
                        <button
                          type="button"
                          onClick={() => void copyValue(row.label, row.val)}
                          className="text-[#5F6268] dark:text-[#95979D] hover:text-[#18191B] dark:hover:text-white cursor-pointer"
                          aria-label={`Copy ${row.label}`}
                        >
                          {copiedKey === row.label ? (
                            <Check className="h-3.5 w-3.5 text-[#18191B] dark:text-white" aria-hidden="true" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {palette.length > 0 && (
              <div className="space-y-3 border-t border-[#E4E5E7] dark:border-[#2A2C30] pt-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-[#18191B] dark:text-white">Dominant Color Palette</p>
                  <button
                    type="button"
                    onClick={() =>
                      void copyValue(
                        'css-vars',
                        `:root {\n${palette
                          .map((c, i) => `  --palette-${i + 1}: ${c.hex};`)
                          .join('\n')}\n}`
                      )
                    }
                    className="btn-secondary !px-2.5 !py-1 !text-[11px]"
                  >
                    {copiedKey === 'css-vars' ? 'Copied CSS' : 'Copy CSS Vars'}
                  </button>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {palette.map((swatch) => (
                    <button
                      key={swatch.hex}
                      type="button"
                      onClick={() => setPicked(swatch)}
                      className="group flex flex-col items-center rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#141519] p-1.5 hover:border-[#18191B]/40 dark:hover:border-white/40 cursor-pointer"
                    >
                      <span
                        style={{ backgroundColor: swatch.hex }}
                        className="h-10 w-full rounded-lg border border-[#D8DAE0] dark:border-white/15"
                      />
                      <span className="mt-1.5 font-mono text-[10px] text-[#2E3035] dark:text-[#E4E5E7]">
                        {swatch.hex}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
