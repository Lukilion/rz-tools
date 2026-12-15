'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  CameraOff,
  Check,
  Copy,
  ExternalLink,
  ImageUp,
  Lock,
  ScanLine,
} from 'lucide-react';
import { DropZone } from './DropZone';

type ScanTab = 'image' | 'webcam';

interface ScannedResult {
  id: string;
  raw: string;
  kind: 'url' | 'wifi' | 'vcard' | 'email' | 'text';
  timestamp: string;
}

function classifyPayload(text: string): ScannedResult['kind'] {
  const trimmed = text.trim();
  if (/^https?:\/\//i.test(trimmed)) return 'url';
  if (/^WIFI:/i.test(trimmed)) return 'wifi';
  if (/^BEGIN:VCARD/i.test(trimmed)) return 'vcard';
  if (/^mailto:/i.test(trimmed)) return 'email';
  return 'text';
}

function isSafeHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function QrCodeScannerTool() {
  const [tab, setTab] = useState<ScanTab>('image');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [results, setResults] = useState<ScannedResult[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastCodeRef = useRef<string>('');

  const recordResult = useCallback((raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    setResults((prev) => {
      if (prev[0]?.raw === trimmed) return prev;
      return [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          raw: trimmed,
          kind: classifyPayload(trimmed),
          timestamp: new Date().toLocaleTimeString(),
        },
        ...prev.slice(0, 9),
      ];
    });
  }, []);

  const decodeBlob = useCallback(
    async (fileOrBlob: Blob) => {
      setImageError(null);
      const url = URL.createObjectURL(fileOrBlob);
      setPreviewUrl((old) => {
        if (old) URL.revokeObjectURL(old);
        return url;
      });

      try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
          const el = new Image();
          el.onload = () => resolve(el);
          el.onerror = () => reject(new Error('Could not decode this image.'));
          el.src = url;
        });

        const canvas = document.createElement('canvas');
        const maxSide = 1600;
        const scale = Math.min(1, maxSide / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
        canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) throw new Error('Canvas unavailable.');

        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const jsQR = (await import('jsqr')).default;
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'attemptBoth',
        });

        if (!code || !code.data) {
          setImageError(
            'No QR code was detected in that image. Try cropping closer to the QR code or ensuring good contrast.'
          );
          return;
        }
        recordResult(code.data);
      } catch (err) {
        setImageError(err instanceof Error ? err.message : 'Unable to scan QR code.');
      }
    },
    [recordResult]
  );

  // Support Ctrl+V / Cmd+V clipboard image paste
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith('image/')) {
          const blob = items[i].getAsFile();
          if (blob) {
            setTab('image');
            void decodeBlob(blob);
            break;
          }
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [decodeBlob]);

  const stopCamera = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const startCamera = async () => {
    setCameraError(null);
    lastCodeRef.current = '';

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Webcam access is not supported in this browser or requires HTTPS.');
      return;
    }

    try {
      const jsQR = (await import('jsqr')).default;
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);

      const video = videoRef.current;
      if (video) {
        video.srcObject = stream;
        await video.play();
      }

      const workCanvas = document.createElement('canvas');
      const workCtx = workCanvas.getContext('2d', { willReadFrequently: true });

      const tick = () => {
        const v = videoRef.current;
        if (!v || !streamRef.current) return;
        if (v.readyState === v.HAVE_ENOUGH_DATA && workCtx && v.videoWidth > 0) {
          workCanvas.width = v.videoWidth;
          workCanvas.height = v.videoHeight;
          workCtx.drawImage(v, 0, 0, workCanvas.width, workCanvas.height);
          const imgData = workCtx.getImageData(0, 0, workCanvas.width, workCanvas.height);
          const decoded = jsQR(imgData.data, imgData.width, imgData.height, {
            inversionAttempts: 'dontInvert',
          });
          if (decoded?.data && decoded.data !== lastCodeRef.current) {
            lastCodeRef.current = decoded.data;
            recordResult(decoded.data);
          }
        }
        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    } catch (err) {
      stopCamera();
      setCameraError(
        err instanceof Error
          ? err.message
          : 'Camera permission was denied or no camera device was found.'
      );
    }
  };

  const copyPayload = async (item: ScannedResult) => {
    await navigator.clipboard.writeText(item.raw);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId((curr) => (curr === item.id ? null : curr)), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            stopCamera();
            setTab('image');
          }}
          className={tab === 'image' ? 'btn-primary !px-4 !py-2 !text-xs' : 'btn-secondary !px-4 !py-2 !text-xs'}
        >
          <ImageUp className="h-3.5 w-3.5" aria-hidden="true" />
          Scan from Image / Clipboard
        </button>
        <button
          type="button"
          onClick={() => setTab('webcam')}
          className={tab === 'webcam' ? 'btn-primary !px-4 !py-2 !text-xs' : 'btn-secondary !px-4 !py-2 !text-xs'}
        >
          <Camera className="h-3.5 w-3.5" aria-hidden="true" />
          Live Webcam Scanner
        </button>
      </div>

      {tab === 'image' ? (
        <div className="space-y-4">
          <DropZone
            accept="image/png,image/jpeg,image/webp,image/gif,image/bmp"
            acceptLabel="PNG, JPG, WebP, GIF — or press Ctrl+V / Cmd+V to paste a screenshot"
            quotaTier="always_free"
            toolKind="qr-code-scanner"
            allowMultipleOverride={false}
            onFilesAccepted={(files) => {
              if (files[0]) void decodeBlob(files[0]);
            }}
          />

          {previewUrl && (
            <div className="flex justify-center rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-4">
              <img
                src={previewUrl}
                alt="Uploaded QR code preview"
                className="max-h-56 rounded-lg object-contain"
              />
            </div>
          )}

          {imageError && (
            <p role="alert" className="rounded-xl border border-amber-300/35 bg-amber-500/10 px-4 py-3 text-sm text-amber-900 dark:text-amber-100">
              {imageError}
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-4 rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-[#2E3035] dark:text-[#E4E5E7]">
              Point your webcam or phone rear camera at any QR code to decode instantly.
            </p>
            {cameraActive ? (
              <button type="button" onClick={stopCamera} className="btn-secondary !text-xs">
                <CameraOff className="h-3.5 w-3.5" aria-hidden="true" />
                Stop Camera
              </button>
            ) : (
              <button type="button" onClick={startCamera} className="btn-primary !text-xs">
                <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                Start Live Camera
              </button>
            )}
          </div>

          <div className="relative flex aspect-video w-full max-w-xl mx-auto items-center justify-center overflow-hidden rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#141519]">
            <video
              ref={videoRef}
              playsInline
              muted
              className={`h-full w-full object-cover ${cameraActive ? 'block' : 'hidden'}`}
            />
            {!cameraActive && (
              <div className="flex flex-col items-center gap-2 text-xs text-[#5F6268] dark:text-[#95979D]">
                <ScanLine className="h-8 w-8 text-[#5F6268] dark:text-[#95979D]" aria-hidden="true" />
                <span>Camera preview appears here when started</span>
              </div>
            )}
            {cameraActive && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="h-48 w-48 rounded-2xl border-2 border-[#222325] dark:border-white/80 shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]" />
              </div>
            )}
          </div>

          {cameraError && (
            <p role="alert" className="rounded-xl border border-amber-300/35 bg-amber-500/10 px-4 py-3 text-sm text-amber-900 dark:text-amber-100">
              {cameraError}
            </p>
          )}
        </div>
      )}

      {/* Decoded Results */}
      {results.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-[#18191B] dark:text-white">Decoded QR Content</h3>
          <div className="space-y-3">
            {results.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5F6268] dark:text-[#95979D]">
                  <span className="uppercase tracking-wider text-[#18191B] dark:text-white font-semibold">
                    {item.kind}
                  </span>
                  <span className="tabular-nums">{item.timestamp}</span>
                </div>
                <pre className="mt-2 whitespace-pre-wrap break-all rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#141519] p-3 font-mono text-xs text-[#2E3035] dark:text-[#E4E5E7]">
                  {item.raw}
                </pre>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void copyPayload(item)}
                    className="btn-primary !px-3.5 !py-1.5 !text-xs"
                  >
                    {copiedId === item.id ? (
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
                  {item.kind === 'url' && isSafeHttpUrl(item.raw) && (
                    <a
                      href={item.raw}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary !px-3.5 !py-1.5 !text-xs"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      Open Link
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <p className="flex items-center gap-1.5 text-xs text-[#5F6268] dark:text-[#95979D]">
        <Lock className="h-3.5 w-3.5 text-[#18191B] dark:text-white" aria-hidden="true" />
        Webcam frames and uploaded QR images are decoded 100% locally in memory and never transmitted.
      </p>
    </div>
  );
}
