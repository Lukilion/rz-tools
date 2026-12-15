'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Download, EyeOff, MessageSquareQuote, Stamp, Trash2, Undo2 } from 'lucide-react';
import { DropZone } from './DropZone';
import { useFirebase } from '@/context/FirebaseContext';
import { saveCachedFiles } from '@/lib/fileCache';
import { formatBytes, stripExtension, triggerDownload } from '@/lib/siteConfig';

type StudioTab = 'watermark' | 'redact' | 'meme';
type RedactStyle = 'pixelate' | 'blur' | 'solid';
type WmPosition = 'bottom-right' | 'center' | 'tiled';

interface RedactBox {
  x: number; // normalized 0..1
  y: number;
  w: number;
  h: number;
  style: RedactStyle;
}

export function ImageWatermarkRedactMemeTool() {
  const { settings } = useFirebase();
  const [tab, setTab] = useState<StudioTab>('watermark');
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);

  // Watermark
  const [wmText, setWmText] = useState('© Reliablz Studio');
  const [wmOpacity, setWmOpacity] = useState(55);
  const [wmSize, setWmSize] = useState(32);
  const [wmColor, setWmColor] = useState('#ffffff');
  const [wmPos, setWmPos] = useState<WmPosition>('bottom-right');

  // Redact
  const [redactStyle, setRedactStyle] = useState<RedactStyle>('pixelate');
  const [boxes, setBoxes] = useState<RedactBox[]>([]);
  const [draftBox, setDraftBox] = useState<RedactBox | null>(null);

  // Meme
  const [topText, setTopText] = useState('');
  const [bottomText, setBottomText] = useState('');
  const [memeSize, setMemeSize] = useState(44);

  const [lastSaved, setLastSaved] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragOriginRef = useRef<{ x: number; y: number } | null>(null);

  const drawComposite = useCallback(
    (canvas: HTMLCanvasElement, image: HTMLImageElement, activeBoxes: RedactBox[]) => {
      const w = image.naturalWidth || image.width;
      const h = image.naturalHeight || image.height;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(image, 0, 0, w, h);

      // 1. Apply redaction / blur boxes
      for (const box of activeBoxes) {
        const bx = Math.round(box.x * w);
        const by = Math.round(box.y * h);
        const bw = Math.max(2, Math.round(box.w * w));
        const bh = Math.max(2, Math.round(box.h * h));

        if (box.style === 'solid') {
          ctx.fillStyle = '#0E0F12';
          ctx.fillRect(bx, by, bw, bh);
        } else if (box.style === 'blur') {
          ctx.save();
          ctx.beginPath();
          ctx.rect(bx, by, bw, bh);
          ctx.clip();
          ctx.filter = `blur(${Math.max(8, Math.round(Math.min(w, h) * 0.025))}px)`;
          ctx.drawImage(image, 0, 0, w, h);
          ctx.restore();
        } else {
          // Pixelate block effect
          const blockSize = Math.max(8, Math.round(Math.min(w, h) * 0.02));
          const temp = document.createElement('canvas');
          const smallW = Math.max(1, Math.floor(bw / blockSize));
          const smallH = Math.max(1, Math.floor(bh / blockSize));
          temp.width = smallW;
          temp.height = smallH;
          const tctx = temp.getContext('2d');
          if (tctx) {
            tctx.drawImage(canvas, bx, by, bw, bh, 0, 0, smallW, smallH);
            ctx.save();
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(temp, 0, 0, smallW, smallH, bx, by, bw, bh);
            ctx.restore();
          }
        }
      }

      // 2. Apply Watermark if text present
      if (wmText.trim() && tab === 'watermark') {
        const scaledFont = Math.round((wmSize / 800) * Math.max(w, 600));
        ctx.save();
        ctx.globalAlpha = wmOpacity / 100;
        ctx.fillStyle = wmColor;
        ctx.font = `700 ${scaledFont}px "Plus Jakarta Sans", sans-serif`;
        ctx.shadowColor = 'rgba(0,0,0,0.45)';
        ctx.shadowBlur = 4;

        if (wmPos === 'tiled') {
          const textW = ctx.measureText(wmText.trim()).width;
          const stepX = Math.max(textW + 120, 260);
          const stepY = Math.max(scaledFont * 4, 180);
          for (let x = -w * 0.2; x < w * 1.2; x += stepX) {
            for (let y = 0; y < h * 1.2; y += stepY) {
              ctx.save();
              ctx.translate(x, y);
              ctx.rotate((-28 * Math.PI) / 180);
              ctx.fillText(wmText.trim(), 0, 0);
              ctx.restore();
            }
          }
        } else if (wmPos === 'center') {
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(wmText.trim(), w / 2, h / 2);
        } else {
          ctx.textAlign = 'right';
          ctx.textBaseline = 'bottom';
          ctx.fillText(wmText.trim(), w - Math.max(20, w * 0.03), h - Math.max(20, h * 0.03));
        }
        ctx.restore();
      }

      // 3. Apply Meme Captions
      if (topText.trim() || bottomText.trim()) {
        const fontPx = Math.round((memeSize / 700) * Math.max(w, 550));
        ctx.save();
        ctx.font = `900 ${fontPx}px Impact, "Arial Black", sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = Math.max(3, Math.round(fontPx * 0.1));
        ctx.lineJoin = 'round';

        if (topText.trim()) {
          ctx.textBaseline = 'top';
          const up = topText.trim().toUpperCase();
          ctx.strokeText(up, w / 2, Math.max(16, h * 0.03), w * 0.92);
          ctx.fillText(up, w / 2, Math.max(16, h * 0.03), w * 0.92);
        }
        if (bottomText.trim()) {
          ctx.textBaseline = 'bottom';
          const low = bottomText.trim().toUpperCase();
          ctx.strokeText(low, w / 2, h - Math.max(16, h * 0.03), w * 0.92);
          ctx.fillText(low, w / 2, h - Math.max(16, h * 0.03), w * 0.92);
        }
        ctx.restore();
      }
    },
    [bottomText, memeSize, tab, topText, wmColor, wmOpacity, wmPos, wmSize, wmText]
  );

  useEffect(() => {
    if (!imgEl || !canvasRef.current) return;
    const allBoxes = draftBox ? [...boxes, draftBox] : boxes;
    drawComposite(canvasRef.current, imgEl, allBoxes);
  }, [boxes, draftBox, drawComposite, imgEl]);

  const handleFileAccepted = (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setSourceFile(file);
    setBoxes([]);
    setLastSaved(null);
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      setImgEl(img);
    };
    img.src = url;
  };

  const getNormalizedPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
    };
  };

  const handleCanvasDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (tab !== 'redact') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getNormalizedPoint(e);
    dragOriginRef.current = pt;
    setDraftBox({ x: pt.x, y: pt.y, w: 0.01, h: 0.01, style: redactStyle });
  };

  const handleCanvasMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (tab !== 'redact' || !dragOriginRef.current) return;
    const pt = getNormalizedPoint(e);
    const origin = dragOriginRef.current;
    setDraftBox({
      x: Math.min(origin.x, pt.x),
      y: Math.min(origin.y, pt.y),
      w: Math.abs(pt.x - origin.x),
      h: Math.abs(pt.y - origin.y),
      style: redactStyle,
    });
  };

  const handleCanvasUp = () => {
    if (!dragOriginRef.current) return;
    dragOriginRef.current = null;
    if (draftBox && draftBox.w > 0.01 && draftBox.h > 0.01) {
      setBoxes((prev) => [...prev, draftBox]);
    }
    setDraftBox(null);
  };

  const handleExport = async () => {
    if (!canvasRef.current || !sourceFile) return;
    const blob = await new Promise<Blob | null>((resolve) =>
      canvasRef.current?.toBlob(resolve, 'image/png')
    );
    if (!blob) return;
    const filename = `${stripExtension(sourceFile.name)}-${tab}.png`;
    void saveCachedFiles(
      'image-watermark-redact-meme',
      [{ filename, blob, meta: `Edited PNG · ${formatBytes(blob.size)}` }],
      settings.fileCacheMinutes
    );
    triggerDownload(blob, filename);
    setLastSaved(`${filename} (${formatBytes(blob.size)})`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('watermark')}
          className={tab === 'watermark' ? 'btn-primary !px-4 !py-2 !text-xs' : 'btn-secondary !px-4 !py-2 !text-xs'}
        >
          <Stamp className="h-3.5 w-3.5" aria-hidden="true" />
          Watermark
        </button>
        <button
          type="button"
          onClick={() => setTab('redact')}
          className={tab === 'redact' ? 'btn-primary !px-4 !py-2 !text-xs' : 'btn-secondary !px-4 !py-2 !text-xs'}
        >
          <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
          Blur / Pixelate Redact
        </button>
        <button
          type="button"
          onClick={() => setTab('meme')}
          className={tab === 'meme' ? 'btn-primary !px-4 !py-2 !text-xs' : 'btn-secondary !px-4 !py-2 !text-xs'}
        >
          <MessageSquareQuote className="h-3.5 w-3.5" aria-hidden="true" />
          Meme Maker
        </button>
      </div>

      <DropZone
        accept="image/png,image/jpeg,image/webp"
        acceptLabel="PNG, JPG, or WebP image"
        quotaTier="always_free"
        toolKind="image-watermark-redact-meme"
        allowMultipleOverride={false}
        onFilesAccepted={handleFileAccepted}
      />

      {imgEl && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-4 lg:col-span-8">
            <canvas
              ref={canvasRef}
              onPointerDown={handleCanvasDown}
              onPointerMove={handleCanvasMove}
              onPointerUp={handleCanvasUp}
              className={`max-h-[480px] max-w-full rounded-lg border border-[#E4E5E7] dark:border-[#2A2C30] object-contain ${
                tab === 'redact' ? 'cursor-crosshair touch-none' : ''
              }`}
            />
            {tab === 'redact' && (
              <p className="mt-2.5 text-xs text-[#5F6268] dark:text-[#95979D]">
                Click and drag directly over faces, emails, license plates, or numbers to redact them.
              </p>
            )}
          </div>

          <div className="space-y-4 rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-5 lg:col-span-4">
            {tab === 'watermark' && (
              <div className="space-y-3">
                <div>
                  <label htmlFor="img-wm-txt" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                    Watermark Text
                  </label>
                  <input
                    id="img-wm-txt"
                    type="text"
                    value={wmText}
                    onChange={(e) => setWmText(e.target.value)}
                    placeholder="e.g. © Your Brand 2026"
                    className="rz-input mt-1"
                  />
                </div>
                <div>
                  <label htmlFor="img-wm-pos" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                    Placement
                  </label>
                  <select
                    id="img-wm-pos"
                    value={wmPos}
                    onChange={(e) => setWmPos(e.target.value as WmPosition)}
                    className="rz-input mt-1 text-sm"
                  >
                    <option value="bottom-right" className="bg-white dark:bg-[#1A1B1E]">Bottom Right</option>
                    <option value="center" className="bg-white dark:bg-[#1A1B1E]">Centered</option>
                    <option value="tiled" className="bg-white dark:bg-[#1A1B1E]">Tiled Diagonal</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="img-wm-sz" className="block text-xs text-[#5F6268] dark:text-[#95979D]">
                      Size ({wmSize})
                    </label>
                    <input
                      id="img-wm-sz"
                      type="range"
                      min={14}
                      max={96}
                      value={wmSize}
                      onChange={(e) => setWmSize(Number(e.target.value))}
                      className="mt-2 w-full accent-white"
                    />
                  </div>
                  <div>
                    <label htmlFor="img-wm-op" className="block text-xs text-[#5F6268] dark:text-[#95979D]">
                      Opacity ({wmOpacity}%)
                    </label>
                    <input
                      id="img-wm-op"
                      type="range"
                      min={10}
                      max={100}
                      value={wmOpacity}
                      onChange={(e) => setWmOpacity(Number(e.target.value))}
                      className="mt-2 w-full accent-white"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="img-wm-clr" className="block text-xs text-[#5F6268] dark:text-[#95979D]">
                    Text Color
                  </label>
                  <input
                    id="img-wm-clr"
                    type="color"
                    value={wmColor}
                    onChange={(e) => setWmColor(e.target.value)}
                    className="mt-1 h-9 w-16 cursor-pointer rounded border border-[#E4E5E7] dark:border-[#2A2C30] bg-transparent"
                  />
                </div>
              </div>
            )}

            {tab === 'redact' && (
              <div className="space-y-3">
                <p className="text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">Redaction Brush Style</p>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['pixelate', 'blur', 'solid'] as RedactStyle[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setRedactStyle(st)}
                      className={`rounded-lg border py-1.5 text-xs font-semibold capitalize cursor-pointer ${
                        redactStyle === st
                          ? 'border-[#222325] bg-[#222325] text-white dark:border-white dark:bg-white dark:text-[#0E0F12]'
                          : 'border-[#E4E5E7] dark:border-[#2A2C30] bg-white dark:bg-[#1A1B1E] text-[#2E3035] dark:text-[#E4E5E7]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    disabled={boxes.length === 0}
                    onClick={() => setBoxes((prev) => prev.slice(0, -1))}
                    className="btn-secondary flex-1 !px-3 !py-1.5 !text-xs"
                  >
                    <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Undo ({boxes.length})
                  </button>
                  <button
                    type="button"
                    disabled={boxes.length === 0}
                    onClick={() => setBoxes([])}
                    className="btn-secondary !px-3 !py-1.5 !text-xs"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Clear
                  </button>
                </div>
              </div>
            )}

            {tab === 'meme' && (
              <div className="space-y-3">
                <div>
                  <label htmlFor="meme-top" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                    Top Caption
                  </label>
                  <input
                    id="meme-top"
                    type="text"
                    value={topText}
                    onChange={(e) => setTopText(e.target.value)}
                    placeholder="e.g. WHEN THE BUILD PASSES"
                    className="rz-input mt-1"
                  />
                </div>
                <div>
                  <label htmlFor="meme-bottom" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                    Bottom Caption
                  </label>
                  <input
                    id="meme-bottom"
                    type="text"
                    value={bottomText}
                    onChange={(e) => setBottomText(e.target.value)}
                    placeholder="e.g. ON THE VERY FIRST TRY"
                    className="rz-input mt-1"
                  />
                </div>
                <div>
                  <label htmlFor="meme-size" className="block text-xs text-[#5F6268] dark:text-[#95979D]">
                    Caption Size ({memeSize})
                  </label>
                  <input
                    id="meme-size"
                    type="range"
                    min={22}
                    max={84}
                    value={memeSize}
                    onChange={(e) => setMemeSize(Number(e.target.value))}
                    className="mt-2 w-full accent-white"
                  />
                </div>
              </div>
            )}

            <button type="button" onClick={handleExport} className="btn-primary w-full">
              <Download className="h-4 w-4" aria-hidden="true" />
              Export Edited PNG
            </button>

            {lastSaved && <p className="text-xs text-[#5F6268] dark:text-[#95979D]">Saved {lastSaved}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
