'use client';

import React, { useState } from 'react';
import { Download, Eye, EyeOff, KeyRound, Loader2, Lock, Unlock } from 'lucide-react';
import { DropZone } from './DropZone';
import { useFirebase } from '@/context/FirebaseContext';
import { saveCachedFiles } from '@/lib/fileCache';
import { formatBytes, stripExtension, triggerDownload } from '@/lib/siteConfig';

type SecurityMode = 'protect' | 'unlock';

export function PdfProtectUnlockTool() {
  const { settings } = useFirebase();
  const [mode, setMode] = useState<SecurityMode>('protect');
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [userPassword, setUserPassword] = useState('');
  const [ownerPassword, setOwnerPassword] = useState('');
  const [unlockPassword, setUnlockPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);

  const [allowPrint, setAllowPrint] = useState(true);
  const [allowCopy, setAllowCopy] = useState(false);
  const [allowModify, setAllowModify] = useState(false);

  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusLabel, setStatusLabel] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ filename: string; size: number; note: string } | null>(null);

  const handleFilesAccepted = (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setSourceFile(file);
    setError(null);
    setResult(null);
  };

  const handleProtect = async () => {
    if (!sourceFile) return;
    if (!userPassword.trim()) {
      setError('Enter an open password to encrypt this PDF.');
      return;
    }

    setBusy(true);
    setError(null);
    setResult(null);
    setProgress(20);
    setStatusLabel('Loading encryption module...');

    try {
      const { PDFDocument } = await import('@cantoo/pdf-lib');
      const bytes = await sourceFile.arrayBuffer();
      setProgress(50);
      setStatusLabel('Encrypting PDF locally...');

      const pdfDoc = await PDFDocument.load(bytes, { ignoreEncryption: false });
      await pdfDoc.encrypt({
        userPassword: userPassword.trim(),
        ownerPassword: ownerPassword.trim() || userPassword.trim(),
        permissions: {
          printing: allowPrint ? 'highResolution' : undefined,
          copying: allowCopy,
          modifying: allowModify,
          annotating: allowModify,
          fillingForms: allowModify,
          contentAccessibility: true,
          documentAssembly: allowModify,
        },
      });

      setProgress(85);
      const encryptedBytes = await pdfDoc.save();
      const blob = new Blob([new Uint8Array(encryptedBytes)], { type: 'application/pdf' });
      const filename = `${stripExtension(sourceFile.name)}-protected.pdf`;

      void saveCachedFiles(
        'pdf-protect-unlock',
        [{ filename, blob, meta: `Encrypted PDF · ${formatBytes(blob.size)}` }],
        settings.fileCacheMinutes
      );

      triggerDownload(blob, filename);
      setProgress(100);
      setResult({
        filename,
        size: blob.size,
        note: 'Encrypted locally with password protection. Test opening the downloaded file with your password.',
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not encrypt this PDF. If it is already encrypted, unlock it first.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleUnlock = async () => {
    if (!sourceFile) return;
    setBusy(true);
    setError(null);
    setResult(null);
    setProgress(18);
    setStatusLabel('Decrypting PDF locally...');

    try {
      const srcBytes = new Uint8Array(await sourceFile.arrayBuffer());
      let outBlob: Blob | null = null;
      let methodNote = 'Unlocked losslessly while preserving original vectors and text.';

      try {
        const { PDFDocument } = await import('@cantoo/pdf-lib');
        const pdfDoc = await PDFDocument.load(srcBytes, {
          password: unlockPassword || undefined,
          ignoreEncryption: false,
        });
        setProgress(75);
        const unlockedBytes = await pdfDoc.save();
        outBlob = new Blob([new Uint8Array(unlockedBytes)], { type: 'application/pdf' });
      } catch {
        // Fallback: decrypt via pdfjs-dist and rebuild clean unlocked PDF pages
        setStatusLabel('Using deep decryption fallback via PDF renderer...');
        const pdfjs = await import('pdfjs-dist');
        pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
        const { PDFDocument } = await import('pdf-lib');

        const doc = await pdfjs.getDocument({
          data: srcBytes,
          password: unlockPassword || undefined,
        }).promise;
        const outDoc = await PDFDocument.create();

        for (let i = 1; i <= doc.numPages; i++) {
          setStatusLabel(`Unlocking page ${i} of ${doc.numPages}...`);
          const page = await doc.getPage(i);
          const viewport = page.getViewport({ scale: 2 });
          const canvas = document.createElement('canvas');
          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            await page.render({ canvasContext: ctx, viewport, canvas }).promise;
          }
          const jpgBytes = await new Promise<ArrayBuffer>((resolve, reject) => {
            canvas.toBlob(
              (b) => (b ? b.arrayBuffer().then(resolve, reject) : reject(new Error('Canvas render failed'))),
              'image/jpeg',
              0.92
            );
          });
          const img = await outDoc.embedJpg(jpgBytes);
          const pdfPage = outDoc.addPage([viewport.width / 2, viewport.height / 2]);
          pdfPage.drawImage(img, {
            x: 0,
            y: 0,
            width: viewport.width / 2,
            height: viewport.height / 2,
          });
          setProgress(25 + Math.round((i / doc.numPages) * 70));
        }

        const saved = await outDoc.save();
        outBlob = new Blob([new Uint8Array(saved)], { type: 'application/pdf' });
        methodNote = 'Unlocked by rendering decrypted pages into a clean password-free PDF.';
      }

      const filename = `${stripExtension(sourceFile.name)}-unlocked.pdf`;
      void saveCachedFiles(
        'pdf-protect-unlock',
        [{ filename, blob: outBlob, meta: `Unlocked PDF · ${formatBytes(outBlob.size)}` }],
        settings.fileCacheMinutes
      );

      triggerDownload(outBlob, filename);
      setProgress(100);
      setResult({ filename, size: outBlob.size, note: methodNote });
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (/password/i.test(msg)) {
        setError('Incorrect password. Please enter the exact password used to lock this PDF.');
      } else {
        setError(msg || 'Unable to unlock this PDF file.');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Mode Switcher */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setMode('protect');
            setError(null);
            setResult(null);
          }}
          className={mode === 'protect' ? 'btn-primary !px-4 !py-2 !text-xs' : 'btn-secondary !px-4 !py-2 !text-xs'}
        >
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          Protect PDF (Encrypt)
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('unlock');
            setError(null);
            setResult(null);
          }}
          className={mode === 'unlock' ? 'btn-primary !px-4 !py-2 !text-xs' : 'btn-secondary !px-4 !py-2 !text-xs'}
        >
          <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
          Unlock PDF (Remove Password)
        </button>
      </div>

      <DropZone
        accept="application/pdf,.pdf"
        acceptLabel="PDF document (.pdf)"
        quotaTier="always_free"
        toolKind="pdf-protect-unlock"
        allowMultipleOverride={false}
        onFilesAccepted={handleFilesAccepted}
        helperText={
          mode === 'protect'
            ? 'Add a password and permission restrictions completely offline.'
            : 'Remove password protection from a PDF you own locally.'
        }
      />

      {sourceFile && (
        <div className="space-y-5 rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-[#18191B] dark:text-white">{sourceFile.name}</p>
              <p className="text-xs text-[#5F6268] dark:text-[#95979D] tabular-nums">{formatBytes(sourceFile.size)}</p>
            </div>
            <button
              type="button"
              onClick={() => setShowPasswords((v) => !v)}
              className="btn-secondary !px-3 !py-1.5 !text-xs"
            >
              {showPasswords ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  Hide
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  Show Password
                </>
              )}
            </button>
          </div>

          {mode === 'protect' ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="pdf-user-pw" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                    Open Password (Required)
                  </label>
                  <input
                    id="pdf-user-pw"
                    type={showPasswords ? 'text' : 'password'}
                    value={userPassword}
                    onChange={(e) => setUserPassword(e.target.value)}
                    placeholder="e.g. ClientReport#2026"
                    className="rz-input mt-1.5"
                  />
                </div>
                <div>
                  <label htmlFor="pdf-owner-pw" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                    Permissions / Owner Password (Optional)
                  </label>
                  <input
                    id="pdf-owner-pw"
                    type={showPasswords ? 'text' : 'password'}
                    value={ownerPassword}
                    onChange={(e) => setOwnerPassword(e.target.value)}
                    placeholder="Leave blank to match open password"
                    className="rz-input mt-1.5"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-1 text-xs text-[#2E3035] dark:text-[#E4E5E7]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={allowPrint}
                    onChange={(e) => setAllowPrint(e.target.checked)}
                    className="h-4 w-4 accent-white"
                  />
                  Allow Printing
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={allowCopy}
                    onChange={(e) => setAllowCopy(e.target.checked)}
                    className="h-4 w-4 accent-white"
                  />
                  Allow Copying Text
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={allowModify}
                    onChange={(e) => setAllowModify(e.target.checked)}
                    className="h-4 w-4 accent-white"
                  />
                  Allow Editing & Annotations
                </label>
              </div>

              <button
                type="button"
                onClick={handleProtect}
                disabled={busy}
                className="btn-primary"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Lock className="h-4 w-4" aria-hidden="true" />}
                Encrypt & Download Protected PDF
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label htmlFor="pdf-unlock-pw" className="block text-xs font-medium text-[#2E3035] dark:text-[#E4E5E7]">
                  Current PDF Password (leave blank if only owner-restricted)
                </label>
                <input
                  id="pdf-unlock-pw"
                  type={showPasswords ? 'text' : 'password'}
                  value={unlockPassword}
                  onChange={(e) => setUnlockPassword(e.target.value)}
                  placeholder="Enter the password to decrypt this PDF"
                  className="rz-input mt-1.5 max-w-md"
                />
              </div>

              <button
                type="button"
                onClick={handleUnlock}
                disabled={busy}
                className="btn-primary"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <KeyRound className="h-4 w-4" aria-hidden="true" />}
                Unlock & Download Clean PDF
              </button>
            </div>
          )}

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

          {result && (
            <div className="rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-white dark:bg-[#1A1B1E] p-4 text-sm text-[#2E3035] dark:text-[#E4E5E7]">
              <p className="inline-flex items-center gap-2 font-semibold text-[#18191B] dark:text-white">
                <Download className="h-4 w-4" aria-hidden="true" />
                {result.filename} ({formatBytes(result.size)})
              </p>
              <p className="mt-1 text-xs text-[#5F6268] dark:text-[#95979D]">{result.note}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
