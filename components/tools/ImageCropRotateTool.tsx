'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Crop,
  Download,
  FlipHorizontal2,
  FlipVertical2,
  RotateCcw,
  RotateCw,
  Undo2,
} from 'lucide-react';
import { DropZone } from './DropZone';
import { useFirebase } from '@/context/FirebaseContext';
import { saveCachedFiles } from '@/lib/fileCache';
import { formatBytes, stripExtension, triggerDownload } from '@/lib/siteConfig';

type AspectPreset = 'free' | '1:1' | '16:9' | '4:3' | '4:5' | '9:16';
type ExportFormat = 'image/png' | 'image/jpeg' | 'image/webp';

interface CropRect {
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  w: number; // normalized 0.05..1
  h: number; // normalized 0.05..1
}

const ASPECT_RATIOS: Record<AspectPreset, number | null> = {
  free: null,
  '1:1': 1,
  '16:9': 16 / 9,
  '4:3': 4 / 3,
  '4:5': 4 / 5,
  '9:16': 9 / 16,
};

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

export function ImageCropRotateTool() {
  const { settings } = useFirebase();
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [baseRotation, setBaseRotation] = useState(0); // 0, 90, 180, 270
  const [fineAngle, setFineAngle] = useState(0); // -45..45
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [aspect, setAspect] = useState<AspectPreset>('free');
  const [crop, setCrop] = useState<CropRect>({ x: 0.08, y: 0.08, w: 0.84, h: 0.84 });
  const [exportFormat, setExportFormat] = useState<ExportFormat>('image/png');
  const [quality, setQuality] = useState(92);
  const [lastExport, setLastExport] = useState<{ filename: string; size: number; dims: string } | null>(null);

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    mode: 'move' | 'se' | null;
    startX: number;
    startY: number;
    startCrop: CropRect;
  }>({ mode: null, startX: 0, startY: 0, startCrop: { x: 0, y: 0, w: 1, h: 1 } });

  const renderTransformedCanvas = useCallback(
    (targetCanvas: HTMLCanvasElement, image: HTMLImageElement) => {
      const totalRad = ((baseRotation + fineAngle) * Math.PI) / 180;
      const absCos = Math.abs(Math.cos(totalRad));
      const absSin = Math.abs(Math.sin(totalRad));
      const natW = image.naturalWidth || image.width;
      const natH = image.naturalHeight || image.height;
      const outW = Math.max(1, Math.round(natW * absCos + natH * absSin));
      const outH = Math.max(1, Math.round(natW * absSin + natH * absCos));

      targetCanvas.width = outW;
      targetCanvas.height = outH;
      const ctx = targetCanvas.getContext('2d');
      if (!ctx) return { width: outW, height: outH };

      ctx.clearRect(0, 0, outW, outH);
      ctx.save();
      ctx.translate(outW / 2, outH / 2);
      ctx.rotate(totalRad);
      ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
      ctx.drawImage(image, -natW / 2, -natH / 2);
      ctx.restore();
      return { width: outW, height: outH };
    },
    [baseRotation, fineAngle, flipH, flipV]
  );

  useEffect(() => {
    if (!imgEl || !previewCanvasRef.current) return;
    renderTransformedCanvas(previewCanvasRef.current, imgEl);
  }, [imgEl, renderTransformedCanvas]);

  const handleFileAccepted = (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setSourceFile(file);
    setLastExport(null);
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      setImgEl(img);
      setBaseRotation(0);
      setFineAngle(0);
      setFlipH(false);
      setFlipV(false);
      setAspect('free');
      setCrop({ x: 0.05, y: 0.05, w: 0.9, h: 0.9 });
    };
    img.src = url;
  };

  const applyAspectPreset = (preset: AspectPreset) => {
    setAspect(preset);
    const ratio = ASPECT_RATIOS[preset];
    if (!ratio || !previewCanvasRef.current) return;
    const cw = previewCanvasRef.current.width || 1;
    const ch = previewCanvasRef.current.height || 1;
    const canvasRatio = cw / ch;

    // Fit centered box matching requested pixel aspect ratio inside normalized [0..1]
    let w = 0.8;
    let h = (w * canvasRatio) / ratio;
    if (h > 0.85) {
      h = 0.85;
      w = (h * ratio) / canvasRatio;
    }
    w = clamp(w, 0.1, 1);
    h = clamp(h, 0.1, 1);
    setCrop({
      x: (1 - w) / 2,
      y: (1 - h) / 2,
      w,
      h,
    });
  };

  const handlePointerDown = (e: React.PointerEvent, mode: 'move' | 'se') => {
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragStateRef.current = {
      mode,
      startX: e.clientX,
      startY: e.clientY,
      startCrop: { ...crop },
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const state = dragStateRef.current;
    if (!state.mode || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const dx = (e.clientX - state.startX) / rect.width;
    const dy = (e.clientY - state.startY) / rect.height;

    if (state.mode === 'move') {
      const nextX = clamp(state.startCrop.x + dx, 0, 1 - state.startCrop.w);
      const nextY = clamp(state.startCrop.y + dy, 0, 1 - state.startCrop.h);
      setCrop({ ...state.startCrop, x: nextX, y: nextY });
    } else if (state.mode === 'se') {
      let nextW = clamp(state.startCrop.w + dx, 0.08, 1 - state.startCrop.x);
      let nextH = clamp(state.startCrop.h + dy, 0.08, 1 - state.startCrop.y);
      const ratio = ASPECT_RATIOS[aspect];
      if (ratio && previewCanvasRef.current) {
        const canvasRatio =
          (previewCanvasRef.current.width || 1) / (previewCanvasRef.current.height || 1);
        nextH = (nextW * canvasRatio) / ratio;
        if (state.startCrop.y + nextH > 1) {
          nextH = 1 - state.startCrop.y;
          nextW = (nextH * ratio) / canvasRatio;
        }
      }
      setCrop({
        ...state.startCrop,
        w: clamp(nextW, 0.08, 1 - state.startCrop.x),
        h: clamp(nextH, 0.08, 1 - state.startCrop.y),
      });
    }
  };

  const handlePointerUp = () => {
    dragStateRef.current.mode = null;
  };

  const handleExport = async () => {
    if (!imgEl || !sourceFile) return;
    const fullCanvas = document.createElement('canvas');
    const { width, height } = renderTransformedCanvas(fullCanvas, imgEl);

    const sx = Math.round(crop.x * width);
    const sy = Math.round(crop.y * height);
    const sw = Math.max(1, Math.round(crop.w * width));
    const sh = Math.max(1, Math.round(crop.h * height));

    const outCanvas = document.createElement('canvas');
    outCanvas.width = sw;
    outCanvas.height = sh;
    const ctx = outCanvas.getContext('2d');
    if (!ctx) return;

    if (exportFormat === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, sw, sh);
    }
    ctx.drawImage(fullCanvas, sx, sy, sw, sh, 0, 0, sw, sh);

    const blob = await new Promise<Blob | null>((resolve) =>
      outCanvas.toBlob(
        resolve,
        exportFormat,
        exportFormat === 'image/png' ? undefined : quality / 100
      )
    );
    if (!blob) return;

    const ext =
      exportFormat === 'image/png' ? 'png' : exportFormat === 'image/webp' ? 'webp' : 'jpg';
    const filename = `${stripExtension(sourceFile.name)}-cropped.${ext}`;

    void saveCachedFiles(
      'image-crop-rotate',
      [{ filename, blob, meta: `${sw}×${sh} · ${formatBytes(blob.size)}` }],
      settings.fileCacheMinutes
    );

    triggerDownload(blob, filename);
    setLastExport({ filename, size: blob.size, dims: `${sw}×${sh}` });
  };

  return (
    <div className="space-y-6">
      <DropZone
        accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
        acceptLabel="PNG, JPG, WebP, GIF, AVIF"
        quotaTier="always_free"
        toolKind="image-crop-rotate"
        allowMultipleOverride={false}
        onFilesAccepted={handleFileAccepted}
        helperText="Drag the crop frame or corner handle, rotate 90° or freely, and flip horizontally or vertically."
      />

      {imgEl && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Interactive Crop Canvas Stage */}
          <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-4 lg:col-span-8">
            <div
              ref={stageRef}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="relative inline-block max-w-full select-none overflow-hidden rounded-lg border border-[#E4E5E7] dark:border-[#2A2C30]"
            >
              <canvas
                ref={previewCanvasRef}
                className="block max-h-[480px] max-w-full object-contain"
              />

              {/* Dimmed overlay + movable crop frame */}
              <div
                onPointerDown={(e) => handlePointerDown(e, 'move')}
                style={{
                  left: `${crop.x * 100}%`,
                  top: `${crop.y * 100}%`,
                  width: `${crop.w * 100}%`,
                  height: `${crop.h * 100}%`,
                  boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.58)',
                }}
                className="absolute cursor-move border-2 border-white"
              >
                {/* Rule-of-thirds gridlines */}
                <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
                  <div className="border-r border-b border-[#C4C7CE] dark:border-white/30" />
                  <div className="border-r border-b border-[#C4C7CE] dark:border-white/30" />
                  <div className="border-b border-[#C4C7CE] dark:border-white/30" />
                  <div className="border-r border-b border-[#C4C7CE] dark:border-white/30" />
                  <div className="border-r border-b border-[#C4C7CE] dark:border-white/30" />
                  <div className="border-b border-[#C4C7CE] dark:border-white/30" />
                  <div className="border-r border-[#C4C7CE] dark:border-white/30" />
                  <div className="border-r border-[#C4C7CE] dark:border-white/30" />
                  <div />
                </div>

                {/* Bottom-right resize handle */}
                <button
                  type="button"
                  aria-label="Drag to resize crop area"
                  onPointerDown={(e) => handlePointerDown(e, 'se')}
                  className="absolute -right-2.5 -bottom-2.5 h-5 w-5 cursor-nwse-resize rounded-full border-2 border-[#0E0F12] bg-white shadow"
                />
              </div>
            </div>
            <p className="mt-3 text-xs text-[#5F6268] dark:text-[#95979D]">
              Drag inside the white frame to reposition, or drag the bottom-right corner dot to resize.
            </p>
          </div>

          {/* Transform Controls */}
          <div className="space-y-5 rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-5 lg:col-span-4">
            <div>
              <p className="text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">Aspect Ratio</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(['free', '1:1', '16:9', '4:3', '4:5', '9:16'] as AspectPreset[]).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => applyAspectPreset(preset)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      aspect === preset
                        ? 'border-[#222325] bg-[#222325] text-white dark:border-white dark:bg-white dark:text-[#0E0F12]'
                        : 'border-[#E4E5E7] dark:border-[#2A2C30] bg-white dark:bg-[#1A1B1E] text-[#2E3035] dark:text-[#E4E5E7] hover:border-[#18191B]/40 dark:hover:border-white/40'
                    }`}
                  >
                    {preset === 'free' ? 'Free' : preset}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">Rotate &amp; Flip</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setBaseRotation((r) => (r - 90 + 360) % 360)}
                  className="btn-secondary !px-3 !py-2 !text-xs"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  -90°
                </button>
                <button
                  type="button"
                  onClick={() => setBaseRotation((r) => (r + 90) % 360)}
                  className="btn-secondary !px-3 !py-2 !text-xs"
                >
                  <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                  +90°
                </button>
                <button
                  type="button"
                  onClick={() => setFlipH((v) => !v)}
                  className={flipH ? 'btn-primary !px-3 !py-2 !text-xs' : 'btn-secondary !px-3 !py-2 !text-xs'}
                >
                  <FlipHorizontal2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Flip H
                </button>
                <button
                  type="button"
                  onClick={() => setFlipV((v) => !v)}
                  className={flipV ? 'btn-primary !px-3 !py-2 !text-xs' : 'btn-secondary !px-3 !py-2 !text-xs'}
                >
                  <FlipVertical2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Flip V
                </button>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs">
                <label htmlFor="crop-fine-angle" className="font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                  Straighten / Free Angle
                </label>
                <span className="tabular-nums text-[#18191B] dark:text-white">{fineAngle}°</span>
              </div>
              <input
                id="crop-fine-angle"
                type="range"
                min={-45}
                max={45}
                step={1}
                value={fineAngle}
                onChange={(e) => setFineAngle(Number(e.target.value))}
                className="mt-2 w-full accent-white cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="crop-fmt" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                  Format
                </label>
                <select
                  id="crop-fmt"
                  value={exportFormat}
                  onChange={(e) => setExportFormat(e.target.value as ExportFormat)}
                  className="rz-input mt-1.5 text-xs"
                >
                  <option value="image/png" className="bg-white dark:bg-[#1A1B1E]">PNG</option>
                  <option value="image/jpeg" className="bg-white dark:bg-[#1A1B1E]">JPG</option>
                  <option value="image/webp" className="bg-white dark:bg-[#1A1B1E]">WebP</option>
                </select>
              </div>

              {exportFormat !== 'image/png' && (
                <div>
                  <label htmlFor="crop-qual" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                    Quality ({quality}%)
                  </label>
                  <input
                    id="crop-qual"
                    type="range"
                    min={50}
                    max={100}
                    value={quality}
                    onChange={(e) => setQuality(Number(e.target.value))}
                    className="mt-3.5 w-full accent-white cursor-pointer"
                  />
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <button type="button" onClick={handleExport} className="btn-primary w-full">
                <Crop className="h-4 w-4" aria-hidden="true" />
                Export Cropped Image
              </button>
              <button
                type="button"
                onClick={() => {
                  setBaseRotation(0);
                  setFineAngle(0);
                  setFlipH(false);
                  setFlipV(false);
                  setAspect('free');
                  setCrop({ x: 0, y: 0, w: 1, h: 1 });
                }}
                className="btn-secondary w-full !text-xs"
              >
                <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                Reset Transform &amp; Full Frame
              </button>
            </div>

            {lastExport && (
              <p className="flex items-center gap-1.5 text-xs text-[#2E3035] dark:text-[#E4E5E7]">
                <Download className="h-3.5 w-3.5 text-[#18191B] dark:text-white" aria-hidden="true" />
                Saved {lastExport.filename} ({lastExport.dims} · {formatBytes(lastExport.size)})
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
