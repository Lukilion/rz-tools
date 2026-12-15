'use client';

import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Download, Loader2, ShieldOff } from 'lucide-react';
import { DropZone } from './DropZone';
import { useFirebase } from '@/context/FirebaseContext';
import { saveCachedFiles } from '@/lib/fileCache';
import { formatBytes, stripExtension, triggerDownload } from '@/lib/siteConfig';

interface ExifEntry {
  key: string;
  value: string;
}

function formatExifValue(val: unknown): string {
  if (val instanceof Date) return val.toISOString().replace('T', ' ').slice(0, 19);
  if (Array.isArray(val)) return val.slice(0, 6).join(', ');
  if (typeof val === 'number') return Number.isInteger(val) ? String(val) : val.toFixed(4);
  if (typeof val === 'string') return val;
  if (typeof val === 'boolean') return val ? 'Yes' : 'No';
  return '';
}

export function ExifViewerRemoverTool() {
  const { settings } = useFirebase();
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [entries, setEntries] = useState<ExifEntry[]>([]);
  const [gpsCoords, setGpsCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [stripping, setStripping] = useState(false);
  const [outputFormat, setOutputFormat] = useState<'image/jpeg' | 'image/png' | 'image/webp'>('image/jpeg');
  const [strippedInfo, setStrippedInfo] = useState<{ filename: string; size: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileAccepted = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setSourceFile(file);
    setStrippedInfo(null);
    setError(null);
    setEntries([]);
    setGpsCoords(null);
    setLoading(true);
    setPreviewUrl((old) => {
      if (old) URL.revokeObjectURL(old);
      return URL.createObjectURL(file);
    });

    try {
      const exifr = await import('exifr');
      const [parsed, gps] = await Promise.all([
        exifr.parse(file, true).catch(() => null),
        exifr.gps(file).catch(() => null),
      ]);

      if (gps && typeof gps.latitude === 'number' && typeof gps.longitude === 'number') {
        setGpsCoords({ lat: gps.latitude, lon: gps.longitude });
      }

      if (parsed && typeof parsed === 'object') {
        const list: ExifEntry[] = [];
        for (const [k, v] of Object.entries(parsed)) {
          if (v == null || v instanceof Uint8Array || typeof v === 'object' && !(v instanceof Date) && !Array.isArray(v)) {
            continue;
          }
          const formatted = formatExifValue(v);
          if (formatted) list.push({ key: k, value: formatted });
        }
        setEntries(list.slice(0, 80));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to parse EXIF tags.');
    } finally {
      setLoading(false);
    }
  };

  const stripExifAndDownload = async () => {
    if (!sourceFile) return;
    setStripping(true);
    setError(null);

    try {
      const url = URL.createObjectURL(sourceFile);
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => {
          URL.revokeObjectURL(url);
          resolve(el);
        };
        el.onerror = () => {
          URL.revokeObjectURL(url);
          reject(new Error('Could not decode image for metadata stripping.'));
        };
        el.src = url;
      });

      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || img.width;
      canvas.height = img.naturalHeight || img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable.');

      if (outputFormat === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, 0, 0);

      const cleanBlob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, outputFormat, outputFormat === 'image/png' ? undefined : 0.94)
      );
      if (!cleanBlob) throw new Error('Failed to create clean image.');

      const ext =
        outputFormat === 'image/png' ? 'png' : outputFormat === 'image/webp' ? 'webp' : 'jpg';
      const filename = `${stripExtension(sourceFile.name)}-clean.${ext}`;

      void saveCachedFiles(
        'exif-viewer-remover',
        [{ filename, blob: cleanBlob, meta: `EXIF Stripped · ${formatBytes(cleanBlob.size)}` }],
        settings.fileCacheMinutes
      );

      triggerDownload(cleanBlob, filename);
      setStrippedInfo({ filename, size: cleanBlob.size });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to strip metadata.');
    } finally {
      setStripping(false);
    }
  };

  return (
    <div className="space-y-6">
      <DropZone
        accept="image/jpeg,image/png,image/webp,image/tiff,.jpg,.jpeg,.png,.webp,.tif,.tiff"
        acceptLabel="JPG, PNG, WebP, TIFF photos"
        quotaTier="always_free"
        toolKind="exif-viewer-remover"
        allowMultipleOverride={false}
        onFilesAccepted={handleFileAccepted}
        helperText="Inspect hidden camera settings, timestamps, and GPS coordinates — then strip all metadata with one click."
      />

      {loading && (
        <div className="flex items-center gap-2 text-sm text-[#2E3035] dark:text-[#E4E5E7]">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Reading EXIF / GPS headers...
        </div>
      )}

      {sourceFile && !loading && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Preview & Strip Action */}
          <div className="space-y-4 rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-5 lg:col-span-5">
            {previewUrl && (
              <img
                src={previewUrl}
                alt={sourceFile.name}
                className="h-52 w-full rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#141519] object-contain"
              />
            )}

            <div>
              <p className="truncate text-sm font-semibold text-[#18191B] dark:text-white">{sourceFile.name}</p>
              <p className="text-xs text-[#5F6268] dark:text-[#95979D] tabular-nums">
                {formatBytes(sourceFile.size)} · {entries.length} metadata tag{entries.length === 1 ? '' : 's'} detected
              </p>
            </div>

            {gpsCoords ? (
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-300/35 bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-100">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-semibold">GPS Location Found</p>
                  <p className="mt-0.5 font-mono tabular-nums">
                    {gpsCoords.lat.toFixed(6)}, {gpsCoords.lon.toFixed(6)}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F5F6F8] dark:bg-[#141519] p-3 text-xs text-[#2E3035] dark:text-[#E4E5E7]">
                <CheckCircle2 className="h-4 w-4 text-[#18191B] dark:text-white" aria-hidden="true" />
                No GPS coordinates found in this photo.
              </div>
            )}

            <div>
              <label htmlFor="exif-fmt" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                Clean Export Format
              </label>
              <select
                id="exif-fmt"
                value={outputFormat}
                onChange={(e) => setOutputFormat(e.target.value as 'image/jpeg' | 'image/png' | 'image/webp')}
                className="rz-input mt-1.5 text-sm"
              >
                <option value="image/jpeg" className="bg-white dark:bg-[#1A1B1E]">JPG (No EXIF/GPS)</option>
                <option value="image/png" className="bg-white dark:bg-[#1A1B1E]">PNG (No EXIF/GPS)</option>
                <option value="image/webp" className="bg-white dark:bg-[#1A1B1E]">WebP (No EXIF/GPS)</option>
              </select>
            </div>

            <button
              type="button"
              onClick={stripExifAndDownload}
              disabled={stripping}
              className="btn-primary w-full"
            >
              {stripping ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <ShieldOff className="h-4 w-4" aria-hidden="true" />
              )}
              Strip All EXIF &amp; Download Clean Copy
            </button>

            {strippedInfo && (
              <p className="inline-flex items-center gap-1.5 text-xs text-[#2E3035] dark:text-[#E4E5E7]">
                <Download className="h-3.5 w-3.5 text-[#18191B] dark:text-white" aria-hidden="true" />
                Saved {strippedInfo.filename} ({formatBytes(strippedInfo.size)})
              </p>
            )}

            {error && (
              <p role="alert" className="text-xs text-amber-900 dark:text-amber-200">
                {error}
              </p>
            )}
          </div>

          {/* Right: Metadata Table */}
          <div className="rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-5 lg:col-span-7">
            <h3 className="text-sm font-semibold text-[#18191B] dark:text-white">Embedded EXIF &amp; Camera Tags</h3>
            {entries.length === 0 ? (
              <p className="mt-4 text-sm text-[#5F6268] dark:text-[#95979D]">
                This image does not contain readable EXIF camera headers (many messaging apps and screenshots already strip EXIF data).
              </p>
            ) : (
              <div className="mt-3 max-h-[420px] overflow-y-auto rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30]">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-white dark:bg-[#1A1B1E] text-[#5F6268] dark:text-[#95979D]">
                    <tr>
                      <th className="px-3 py-2 font-medium">Tag</th>
                      <th className="px-3 py-2 font-medium">Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E5E7] dark:divide-[#2A2C30]">
                    {entries.map((entry) => (
                      <tr key={entry.key} className="hover:bg-[#EFEFF2] dark:hover:bg-[#141519]">
                        <td className="px-3 py-2 font-mono text-[#2E3035] dark:text-[#E4E5E7]">{entry.key}</td>
                        <td className="px-3 py-2 break-all text-[#5F6268] dark:text-[#95979D]">{entry.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
