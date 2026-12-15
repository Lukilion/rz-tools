'use client';

import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, Loader2, Package, Sparkles, Trash2 } from 'lucide-react';
import { DropZone } from '@/components/tools/DropZone';
import { useFirebase } from '@/context/FirebaseContext';
import { useQuota } from '@/context/QuotaContext';
import { saveCachedFiles } from '@/lib/fileCache';
import { canvasToBlob, downloadFilesAsZip, loadImageFromBlob } from '@/lib/imageUtils';
import { formatBytes, triggerDownload } from '@/lib/siteConfig';

const FAVICON_SPECS = [
  { size: 16, filename: 'favicon-16x16.png', label: 'Browser Tab' },
  { size: 32, filename: 'favicon-32x32.png', label: 'Retina Tab' },
  { size: 180, filename: 'apple-touch-icon.png', label: 'Apple Touch' },
  { size: 192, filename: 'android-chrome-192x192.png', label: 'Android PWA' },
  { size: 512, filename: 'android-chrome-512x512.png', label: 'PWA Splash' },
] as const;

interface GeneratedIcon {
  size: number;
  filename: string;
  label: string;
  blob: Blob;
  previewUrl: string;
}

const HTML_SNIPPET = `<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">`;

export function FaviconGeneratorTool() {
  const { settings } = useFirebase();
  const { canRunSession, consumeSession, openUpgradeModal } = useQuota();
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [rounded, setRounded] = useState<boolean>(true);
  const [siteName, setSiteName] = useState<string>('Reliablz');
  const [processing, setProcessing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [icons, setIcons] = useState<GeneratedIcon[]>([]);

  useEffect(() => {
    return () => {
      icons.forEach((icon) => URL.revokeObjectURL(icon.previewUrl));
    };
  }, [icons]);

  const resetIcons = () => {
    icons.forEach((icon) => URL.revokeObjectURL(icon.previewUrl));
    setIcons([]);
    setError(null);
  };

  const handleGenerate = async () => {
    if (!sourceFile) return;
    if (!canRunSession('freemium')) {
      openUpgradeModal(
        'You have used all 3 free sessions today. Upgrade to Pro for unlimited favicon builds.'
      );
      return;
    }

    resetIcons();
    setProcessing(true);

    try {
      const img = await loadImageFromBlob(sourceFile);
      const generated: GeneratedIcon[] = [];

      for (const spec of FAVICON_SPECS) {
        const canvas = document.createElement('canvas');
        canvas.width = spec.size;
        canvas.height = spec.size;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas unavailable.');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        if (rounded) {
          const r = spec.size * 0.2;
          ctx.beginPath();
          ctx.moveTo(r, 0);
          ctx.lineTo(spec.size - r, 0);
          ctx.quadraticCurveTo(spec.size, 0, spec.size, r);
          ctx.lineTo(spec.size, spec.size - r);
          ctx.quadraticCurveTo(spec.size, spec.size, spec.size - r, spec.size);
          ctx.lineTo(r, spec.size);
          ctx.quadraticCurveTo(0, spec.size, 0, spec.size - r);
          ctx.lineTo(0, r);
          ctx.quadraticCurveTo(0, 0, r, 0);
          ctx.closePath();
          ctx.clip();
        }

        // Cover-fit center crop into square
        const side = Math.min(img.naturalWidth, img.naturalHeight);
        const sx = (img.naturalWidth - side) / 2;
        const sy = (img.naturalHeight - side) / 2;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, spec.size, spec.size);

        const blob = await canvasToBlob(canvas, 'image/png');
        generated.push({
          size: spec.size,
          filename: spec.filename,
          label: spec.label,
          blob,
          previewUrl: URL.createObjectURL(blob),
        });
      }

      setIcons(generated);
      void saveCachedFiles(
        'favicon-generator',
        generated.map((icon) => ({
          filename: icon.filename,
          blob: icon.blob,
          meta: `${icon.size}×${icon.size}`,
        })),
        settings.fileCacheMinutes
      );
      consumeSession('freemium');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Favicon generation failed.');
    } finally {
      setProcessing(false);
    }
  };

  const handleDownloadZip = async () => {
    if (icons.length === 0) return;
    const manifest = JSON.stringify(
      {
        name: siteName.trim() || 'Website',
        short_name: siteName.trim() || 'Website',
        icons: [
          { src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' },
        ],
        theme_color: '#0E0F12',
        background_color: '#0E0F12',
        display: 'standalone',
      },
      null,
      2
    );
    const manifestBlob = new Blob([manifest], { type: 'application/manifest+json' });
    await downloadFilesAsZip(
      [
        ...icons.map((i) => ({ filename: i.filename, blob: i.blob })),
        { filename: 'site.webmanifest', blob: manifestBlob },
      ],
      'reliablz-favicons.zip'
    );
  };

  const handleCopySnippet = async () => {
    await navigator.clipboard.writeText(HTML_SNIPPET);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-6">
      <DropZone
        accept="image/png,image/jpeg,image/webp,image/svg+xml,.png,.jpg,.jpeg,.webp,.svg"
        acceptLabel="Square PNG, SVG, JPG, or WebP logo"
        quotaTier="freemium"
        toolKind="favicon-generator"
        allowMultipleOverride={false}
        onFilesAccepted={(accepted) => {
          resetIcons();
          setSourceFile(accepted[0] ?? null);
        }}
      />

      {sourceFile && (
        <div className="space-y-5 border-t border-[#E4E5E7] dark:border-white/12 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium text-[#18191B] dark:text-white truncate max-w-md">
              Source: {sourceFile.name} ({formatBytes(sourceFile.size)})
            </p>
            <button
              type="button"
              onClick={() => {
                setSourceFile(null);
                resetIcons();
              }}
              className="btn-secondary !px-3.5 !py-1.5 !text-xs"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="fav-site-name" className="block text-xs font-medium text-[#2E3035] dark:text-[#e1e4e6]">
                App / Site Name (for site.webmanifest)
              </label>
              <input
                id="fav-site-name"
                type="text"
                placeholder="e.g. Reliablz Studio"
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                className="rz-input mt-1.5"
              />
            </div>
            <div className="flex items-end pb-2.5">
              <label className="flex items-center gap-2 text-xs text-[#2E3035] dark:text-[#e1e4e6] cursor-pointer">
                <input
                  type="checkbox"
                  checked={rounded}
                  onChange={(e) => setRounded(e.target.checked)}
                  className="h-4 w-4 accent-white"
                />
                Apply soft rounded corners (20% radius)
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={processing}
              className="btn-primary"
            >
              {processing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Generating Icons…
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Generate Favicon Pack
                </>
              )}
            </button>

            {icons.length > 0 && (
              <button
                type="button"
                onClick={handleDownloadZip}
                className="btn-secondary"
              >
                <Package className="h-4 w-4" aria-hidden="true" />
                Download All as ZIP
              </button>
            )}
          </div>

          {error && (
            <p role="alert" className="text-sm text-amber-900 dark:text-amber-200">
              {error}
            </p>
          )}
        </div>
      )}

      {icons.length > 0 && (
        <div className="space-y-6 border-t border-[#E4E5E7] dark:border-white/12 pt-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {icons.map((icon) => (
              <div
                key={icon.filename}
                className="flex flex-col items-center justify-between rounded-2xl border border-[#E4E5E7] dark:border-white/12 bg-[#F5F6F8] dark:bg-black/20 p-4 text-center"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-[#F3F4F6] dark:bg-white/[0.06]">
                  <img
                    src={icon.previewUrl}
                    alt={`${icon.size}x${icon.size} favicon preview`}
                    style={{
                      width: Math.min(48, Math.max(16, icon.size)),
                      height: Math.min(48, Math.max(16, icon.size)),
                    }}
                  />
                </div>
                <div className="mt-3">
                  <p className="text-xs font-semibold text-[#18191B] dark:text-white tabular-nums">
                    {icon.size}×{icon.size}
                  </p>
                  <p className="text-[11px] text-[#5F6268] dark:text-[#9da7b3]">{icon.label}</p>
                </div>
                <button
                  type="button"
                  onClick={() => triggerDownload(icon.blob, icon.filename)}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#18191B] dark:text-white hover:underline cursor-pointer"
                >
                  <Download className="h-3 w-3" aria-hidden="true" />
                  PNG
                </button>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-[#E4E5E7] dark:border-white/12 bg-[#EFEFF2] dark:bg-black/25 p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#18191B] dark:text-white">
                HTML &lt;head&gt; Tags
              </p>
              <button
                type="button"
                onClick={handleCopySnippet}
                className="inline-flex items-center gap-1.5 text-xs text-[#2E3035] dark:text-[#e1e4e6] hover:text-[#18191B] dark:hover:text-white cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-300" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy HTML
                  </>
                )}
              </button>
            </div>
            <pre className="mt-3 overflow-x-auto font-mono text-xs leading-relaxed text-[#2E3035] dark:text-[#e1e4e6]">
              {HTML_SNIPPET}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
