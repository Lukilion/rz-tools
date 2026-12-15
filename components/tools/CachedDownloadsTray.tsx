'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Clock, Download, Package, Trash2, X } from 'lucide-react';
import {
  clearCachedFilesForTool,
  DEFAULT_CACHE_TTL_MS,
  deleteCachedFile,
  getCachedFilesForTool,
  type CachedFileRecord,
} from '@/lib/fileCache';
import { downloadFilesAsZip } from '@/lib/imageUtils';
import { formatBytes, triggerDownload } from '@/lib/siteConfig';

interface CachedDownloadsTrayProps {
  toolSlug: string;
}

function formatCountdown(msRemaining: number): string {
  const totalSec = Math.max(0, Math.floor(msRemaining / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}m ${String(secs).padStart(2, '0')}s`;
}

export function CachedDownloadsTray({ toolSlug }: CachedDownloadsTrayProps) {
  const [records, setRecords] = useState<CachedFileRecord[]>([]);
  const [now, setNow] = useState<number>(() => Date.now());

  useEffect(() => {
    let active = true;

    const load = () => {
      getCachedFilesForTool(toolSlug)
        .then((items) => {
          if (active) setRecords(items);
        })
        .catch(() => {
          // Ignore storage read errors
        });
    };

    load();

    const onUpdated = (e: Event) => {
      const detail = (e as CustomEvent<{ toolSlug?: string }>).detail;
      if (!detail?.toolSlug || detail.toolSlug === toolSlug) {
        load();
      }
    };

    window.addEventListener('rz-file-cache-updated', onUpdated);
    const interval = window.setInterval(() => {
      const tick = Date.now();
      setNow(tick);
      setRecords((prev) => prev.filter((item) => item.expiresAt > tick));
    }, 1000);

    return () => {
      active = false;
      window.removeEventListener('rz-file-cache-updated', onUpdated);
      window.clearInterval(interval);
    };
  }, [toolSlug]);

  const previewMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const rec of records) {
      if (rec.mimeType.startsWith('image/')) {
        map.set(rec.id, URL.createObjectURL(rec.blob));
      }
    }
    return map;
  }, [records]);

  useEffect(() => {
    return () => {
      previewMap.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previewMap]);

  if (records.length === 0) return null;

  const freshestExpiry = Math.max(...records.map((r) => r.expiresAt));
  const maxRemaining = Math.max(0, freshestExpiry - now);
  const pctLeft = Math.min(100, Math.max(0, (maxRemaining / DEFAULT_CACHE_TTL_MS) * 100));

  return (
    <div className="mt-6 rounded-2xl border border-[#E4E5E7] bg-[#F7F7F7] p-5 dark:border-[#2A2C30] dark:bg-[#121317]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-sm font-semibold text-[#18191B] dark:text-white">
            <Clock className="h-4 w-4 text-[#5F6268] dark:text-[#95979D]" aria-hidden="true" />
            Saved Downloads — Available for 15 Minutes ({records.length})
          </h2>
          <p className="mt-1 text-xs text-[#5F6268] dark:text-[#95979D]">
            Stored locally in your browser cache &amp; cookies so you can re-download even after refreshing.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {records.length > 1 && (
            <button
              type="button"
              onClick={() =>
                downloadFilesAsZip(
                  records.map((r) => ({ filename: r.filename, blob: r.blob })),
                  `reliablz-${toolSlug}-saved.zip`
                )
              }
              className="btn-secondary !px-3.5 !py-1.5 !text-xs"
            >
              <Package className="h-3.5 w-3.5" aria-hidden="true" />
              ZIP All ({records.length})
            </button>
          )}
          <button
            type="button"
            onClick={() => void clearCachedFilesForTool(toolSlug)}
            className="btn-secondary !px-3.5 !py-1.5 !text-xs"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear Cache
          </button>
        </div>
      </div>

      {/* 3% Surgical Purple Gradient Retention Bar */}
      <div className="mt-3 rz-progress" aria-hidden="true">
        <div className="rz-progress-fill" style={{ width: `${pctLeft}%` }} />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {records.map((rec) => {
          const remainingMs = Math.max(0, rec.expiresAt - now);
          const thumbUrl = previewMap.get(rec.id);
          return (
            <div
              key={rec.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-[#E4E5E7] bg-white p-3 dark:border-[#2A2C30] dark:bg-[#1A1B1E]"
            >
              <div className="flex min-w-0 items-center gap-3">
                {thumbUrl ? (
                  <img
                    src={thumbUrl}
                    alt={`Cached preview of ${rec.filename}`}
                    className="h-11 w-11 shrink-0 rounded-lg border border-[#E4E5E7] bg-[#F7F7F7] object-contain dark:border-[#2A2C30] dark:bg-[#0E0F12]"
                  />
                ) : (
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#E4E5E7] bg-[#F7F7F7] font-mono text-[10px] font-semibold uppercase text-[#5F6268] dark:border-[#2A2C30] dark:bg-[#0E0F12] dark:text-[#95979D]">
                    {rec.filename.split('.').pop()?.slice(0, 4) || 'FILE'}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#18191B] dark:text-white">
                    {rec.filename}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5F6268] dark:text-[#95979D] tabular-nums">
                    {formatBytes(rec.size)} · {formatCountdown(remainingMs)} left
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => triggerDownload(rec.blob, rec.filename)}
                  className="btn-primary !px-3 !py-1.5 !text-xs"
                  aria-label={`Download ${rec.filename}`}
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => void deleteCachedFile(rec.id, toolSlug)}
                  aria-label={`Remove ${rec.filename} from cache`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#5F6268] hover:bg-black/5 hover:text-[#18191B] dark:text-[#95979D] dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
