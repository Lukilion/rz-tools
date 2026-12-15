'use client';

import React, { useState } from 'react';
import { Download, Eraser, Loader2 } from 'lucide-react';
import { DropZone } from './DropZone';
import { useFirebase } from '@/context/FirebaseContext';
import { saveCachedFiles } from '@/lib/fileCache';
import { formatBytes, stripExtension, triggerDownload } from '@/lib/siteConfig';

type BgChoice = 'transparent' | 'white' | 'dark' | 'custom';

export function BackgroundRemoverTool() {
  const { settings } = useFirebase();
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [cutoutBlob, setCutoutBlob] = useState<Blob | null>(null);
  const [cutoutUrl, setCutoutUrl] = useState<string | null>(null);

  const [bgChoice, setBgChoice] = useState<BgChoice>('transparent');
  const [customColor, setCustomColor] = useState('#E4E5E7');

  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusLabel, setStatusLabel] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleFileAccepted = (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setSourceFile(file);
    setCutoutBlob(null);
    setCutoutUrl((old) => {
      if (old) URL.revokeObjectURL(old);
      return null;
    });
    setOriginalUrl((old) => {
      if (old) URL.revokeObjectURL(old);
      return URL.createObjectURL(file);
    });
    setError(null);
  };

  const handleRemoveBackground = async () => {
    if (!sourceFile) return;
    setBusy(true);
    setError(null);
    setProgress(8);
    setStatusLabel('Loading on-device AI segmentation model...');

    try {
      const { removeBackground } = await import('@imgly/background-removal');
      const resultBlob = await removeBackground(sourceFile, {
        progress: (key, current, total) => {
          if (total > 0) {
            const pct = Math.min(98, Math.max(8, Math.round((current / total) * 100)));
            setProgress(pct);
          }
          setStatusLabel(
            key.includes('fetch')
              ? 'Downloading AI model to browser cache (first run only)...'
              : 'Removing background locally...'
          );
        },
      });

      const url = URL.createObjectURL(resultBlob);
      setCutoutBlob(resultBlob);
      setCutoutUrl((old) => {
        if (old) URL.revokeObjectURL(old);
        return url;
      });
      setProgress(100);

      const filename = `${stripExtension(sourceFile.name)}-nobg.png`;
      void saveCachedFiles(
        'background-remover',
        [{ filename, blob: resultBlob, meta: `Transparent PNG · ${formatBytes(resultBlob.size)}` }],
        settings.fileCacheMinutes
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Background removal failed. Please retry with a standard JPG, PNG, or WebP photo.'
      );
    } finally {
      setBusy(false);
    }
  };

  const exportWithBackground = async () => {
    if (!cutoutBlob || !sourceFile) return;

    if (bgChoice === 'transparent') {
      const filename = `${stripExtension(sourceFile.name)}-nobg.png`;
      triggerDownload(cutoutBlob, filename);
      return;
    }

    const fillHex =
      bgChoice === 'white' ? '#ffffff' : bgChoice === 'dark' ? '#0E0F12' : customColor;

    const url = URL.createObjectURL(cutoutBlob);
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => {
        URL.revokeObjectURL(url);
        resolve(el);
      };
      el.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Failed to render composite image.'));
      };
      el.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || img.width;
    canvas.height = img.naturalHeight || img.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = fillHex;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/png')
    );
    if (!blob) return;

    const filename = `${stripExtension(sourceFile.name)}-bg.png`;
    void saveCachedFiles(
      'background-remover',
      [{ filename, blob, meta: `Composite PNG · ${formatBytes(blob.size)}` }],
      settings.fileCacheMinutes
    );
    triggerDownload(blob, filename);
  };

  const previewBackdropStyle =
    bgChoice === 'transparent'
      ? {
          backgroundImage:
            'linear-gradient(45deg, #222327 25%, transparent 25%), linear-gradient(-45deg, #222327 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #222327 75%), linear-gradient(-45deg, transparent 75%, #222327 75%)',
          backgroundSize: '18px 18px',
          backgroundPosition: '0 0, 0 9px, 9px -9px, -9px 0px',
          backgroundColor: '#141519',
        }
      : {
          backgroundColor:
            bgChoice === 'white' ? '#ffffff' : bgChoice === 'dark' ? '#0E0F12' : customColor,
        };

  return (
    <div className="space-y-6">
      <DropZone
        accept="image/png,image/jpeg,image/webp"
        acceptLabel="PNG, JPG, or WebP photo"
        quotaTier="always_free"
        toolKind="background-remover"
        allowMultipleOverride={false}
        onFilesAccepted={handleFileAccepted}
        helperText="Runs an AI segmentation model directly in your browser. First run caches the model locally."
      />

      {sourceFile && (
        <div className="space-y-5 rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-[#18191B] dark:text-white">{sourceFile.name}</p>
              <p className="text-xs text-[#5F6268] dark:text-[#95979D] tabular-nums">{formatBytes(sourceFile.size)}</p>
            </div>

            <button
              type="button"
              onClick={handleRemoveBackground}
              disabled={busy}
              className="btn-primary"
            >
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Eraser className="h-4 w-4" aria-hidden="true" />
              )}
              {cutoutUrl ? 'Re-Run Background Removal' : 'Remove Background'}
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

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {originalUrl && (
              <div className="space-y-2">
                <p className="text-xs font-medium text-[#5F6268] dark:text-[#95979D]">Original Image</p>
                <div className="flex h-72 items-center justify-center overflow-hidden rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#141519] p-2">
                  <img src={originalUrl} alt="Original upload" className="max-h-full max-w-full object-contain" />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <p className="text-xs font-medium text-[#5F6268] dark:text-[#95979D]">Cutout Preview</p>
              <div
                style={previewBackdropStyle}
                className="flex h-72 items-center justify-center overflow-hidden rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] p-2"
              >
                {cutoutUrl ? (
                  <img src={cutoutUrl} alt="Background removed cutout" className="max-h-full max-w-full object-contain" />
                ) : (
                  <span className="text-xs text-[#5F6268] dark:text-[#95979D]">
                    Click &ldquo;Remove Background&rdquo; to generate cutout
                  </span>
                )}
              </div>
            </div>
          </div>

          {cutoutUrl && (
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E4E5E7] dark:border-[#2A2C30] pt-4">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-[#5F6268] dark:text-[#95979D]">Background Fill:</span>
                {(['transparent', 'white', 'dark', 'custom'] as BgChoice[]).map((choice) => (
                  <button
                    key={choice}
                    type="button"
                    onClick={() => setBgChoice(choice)}
                    className={`rounded-full px-3 py-1 font-semibold capitalize cursor-pointer ${
                      bgChoice === choice
                        ? 'bg-[#222325] text-white dark:bg-white dark:text-[#0E0F12]'
                        : 'border border-[#E4E5E7] dark:border-[#2A2C30] bg-white dark:bg-[#1A1B1E] text-[#2E3035] dark:text-[#E4E5E7]'
                    }`}
                  >
                    {choice}
                  </button>
                ))}
                {bgChoice === 'custom' && (
                  <input
                    type="color"
                    value={customColor}
                    onChange={(e) => setCustomColor(e.target.value)}
                    aria-label="Custom background fill color"
                    className="h-7 w-9 cursor-pointer rounded border border-[#E4E5E7] dark:border-[#2A2C30] bg-transparent"
                  />
                )}
              </div>

              <button type="button" onClick={exportWithBackground} className="btn-primary">
                <Download className="h-4 w-4" aria-hidden="true" />
                Download PNG
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
