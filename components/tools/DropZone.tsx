'use client';

import React, { useRef, useState } from 'react';
import { AlertCircle, Lock, Upload } from 'lucide-react';
import type { QuotaTier, ToolKind } from '@/data/toolsCatalog';
import { useQuota } from '@/context/QuotaContext';
import { formatBytes } from '@/lib/siteConfig';

interface DropZoneProps {
  accept: string;
  acceptLabel: string;
  quotaTier: QuotaTier;
  toolKind: ToolKind;
  onFilesAccepted: (files: File[]) => void;
  allowMultipleOverride?: boolean;
  helperText?: string;
}

export function DropZone({
  accept,
  acceptLabel,
  quotaTier,
  toolKind,
  onFilesAccepted,
  allowMultipleOverride,
  helperText,
}: DropZoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const {
    isPro,
    maxFileBytes,
    getMaxFilesForTool,
    validateFiles,
    openUpgradeModal,
  } = useQuota();

  const maxFiles = getMaxFilesForTool(toolKind);
  const allowMultiple =
    allowMultipleOverride !== undefined ? allowMultipleOverride : maxFiles > 1;

  const processSelection = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setError(null);
    const files = Array.from(fileList);

    const validation = validateFiles(files, quotaTier, toolKind);
    if (!validation.valid) {
      setError(validation.error || 'Selected files cannot be processed.');
      if (
        validation.limitType === 'session' ||
        validation.limitType === 'file_count' ||
        validation.limitType === 'file_size'
      ) {
        if (!isPro) {
          openUpgradeModal(validation.error);
        }
      }
      return;
    }

    onFilesAccepted(files);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    processSelection(e.dataTransfer.files);
  };

  return (
    <div className="space-y-3">
      <div
        role="button"
        tabIndex={0}
        aria-label={`Upload files: ${acceptLabel}`}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragEnter={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setDragActive(false);
        }}
        onDrop={handleDrop}
        className={`flex flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-10 text-center transition-colors cursor-pointer ${
          dragActive
            ? 'border-white/70 bg-white/[0.12]'
            : 'border-white/25 bg-black/15 hover:border-white/45 hover:bg-white/[0.06]'
        }`}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-white/[0.08]">
          <Upload className="h-5 w-5 text-white" aria-hidden="true" />
        </div>

        <p className="mt-4 text-base font-medium text-white">
          Drop {allowMultiple ? 'files' : 'a file'} here, or click to browse
        </p>
        <p className="mt-1.5 text-xs text-[#9da7b3]">
          {acceptLabel}
          {quotaTier === 'freemium' && (
            <>
              {' '}
              · Max{' '}
              <span className="tabular-nums">{formatBytes(maxFileBytes)}</span>{' '}
              per file · Up to{' '}
              <span className="tabular-nums">{maxFiles}</span>{' '}
              {maxFiles === 1 ? 'file' : 'files'} ({isPro ? 'Pro' : 'Free'})
            </>
          )}
        </p>
        {helperText && (
          <p className="mt-1 text-xs text-[#e1e4e6]/80">{helperText}</p>
        )}

        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={allowMultiple}
          className="sr-only"
          onChange={(e) => {
            processSelection(e.target.files);
            e.target.value = '';
          }}
        />
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-amber-300/35 bg-amber-500/10 px-4 py-3 text-sm text-amber-100"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div className="flex-1">
            <p>{error}</p>
            {!isPro && quotaTier === 'freemium' && (
              <button
                type="button"
                onClick={() => openUpgradeModal(error)}
                className="mt-2 text-xs font-semibold text-white underline underline-offset-4 cursor-pointer"
              >
                View Pro limits (Unlimited sessions · 20 files · 100 MB)
              </button>
            )}
          </div>
        </div>
      )}

      <p className="flex items-center gap-1.5 text-xs text-[#9da7b3]">
        <Lock className="h-3.5 w-3.5 shrink-0 text-[#e1e4e6]" aria-hidden="true" />
        Private by design: your files are processed locally inside your browser and never leave your device.
      </p>
    </div>
  );
}
