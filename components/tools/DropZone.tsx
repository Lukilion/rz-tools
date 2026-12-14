'use client';

import React, { useRef, useState } from 'react';
import { AlertCircle, Clock, Lock, Upload } from 'lucide-react';
import type { QuotaTier, ToolKind } from '@/data/toolsCatalog';
import { useQuota } from '@/context/QuotaContext';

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
  const { getMaxFilesForTool, validateFiles } = useQuota();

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
            ? 'border-white/70 bg-[#222327]'
            : 'border-[#2A2C30] bg-[#0E0F12] hover:border-white/40 hover:bg-[#14161A]'
        }`}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#2A2C30] bg-[#1A1B1E]">
          <Upload className="h-5 w-5 text-white" aria-hidden="true" />
        </div>

        <p className="mt-4 text-base font-semibold text-white">
          Drop {allowMultiple ? 'files' : 'a file'} here, or click to browse
        </p>
        <p className="mt-1.5 text-xs text-[#95979D]">
          {acceptLabel}
          {allowMultiple && ' · Multi-file batch supported (ZIP download)'}
        </p>
        {helperText && (
          <p className="mt-1 text-xs text-[#E4E5E7]">{helperText}</p>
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
          <p className="flex-1">{error}</p>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#95979D]">
        <span className="inline-flex items-center gap-1.5">
          <Lock className="h-3.5 w-3.5 shrink-0 text-white" aria-hidden="true" />
          Files are processed locally inside your browser and never leave your device.
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 shrink-0 text-white" aria-hidden="true" />
          Outputs stay cached locally for 15 minutes even if you refresh.
        </span>
      </div>
    </div>
  );
}
