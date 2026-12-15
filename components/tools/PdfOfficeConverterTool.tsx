'use client';

import React, { useState } from 'react';
import { Download, FileSpreadsheet, FileText, Info, Loader2 } from 'lucide-react';
import { DropZone } from './DropZone';
import { useFirebase } from '@/context/FirebaseContext';
import { saveCachedFiles } from '@/lib/fileCache';
import { formatBytes, stripExtension, triggerDownload } from '@/lib/siteConfig';

type OfficeMode = 'pdf-to-docx' | 'pdf-to-xlsx' | 'docx-to-pdf';

export function PdfOfficeConverterTool() {
  const { settings } = useFirebase();
  const [mode, setMode] = useState<OfficeMode>('pdf-to-docx');
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusLabel, setStatusLabel] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [outputInfo, setOutputInfo] = useState<{ filename: string; size: number; summary: string } | null>(null);

  const handleConvert = async () => {
    if (!sourceFile) return;
    setBusy(true);
    setError(null);
    setOutputInfo(null);
    setProgress(12);

    try {
      if (mode === 'pdf-to-docx') {
        setStatusLabel('Extracting paragraphs from PDF...');
        const pdfjs = await import('pdfjs-dist');
        pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
        const { Document, Packer, Paragraph, HeadingLevel, TextRun } = await import('docx');

        const bytes = new Uint8Array(await sourceFile.arrayBuffer());
        const doc = await pdfjs.getDocument({ data: bytes }).promise;
        const children: InstanceType<typeof Paragraph>[] = [];

        for (let i = 1; i <= doc.numPages; i++) {
          const page = await doc.getPage(i);
          const content = await page.getTextContent();
          const lines: string[] = [];
          let lastY: number | null = null;
          let line = '';

          for (const item of content.items) {
            if (!('str' in item)) continue;
            const y = Math.round(item.transform[5]);
            if (lastY !== null && Math.abs(y - lastY) > 4) {
              if (line.trim()) lines.push(line.trim());
              line = item.str;
            } else {
              line += (line && !line.endsWith(' ') ? ' ' : '') + item.str;
            }
            lastY = y;
          }
          if (line.trim()) lines.push(line.trim());

          children.push(
            new Paragraph({
              text: `Page ${i}`,
              heading: HeadingLevel.HEADING_2,
              spacing: { before: i === 1 ? 0 : 280, after: 120 },
            })
          );

          for (const textLine of lines) {
            children.push(
              new Paragraph({
                children: [new TextRun({ text: textLine, size: 22 })],
                spacing: { after: 100 },
              })
            );
          }

          setProgress(15 + Math.round((i / doc.numPages) * 70));
        }

        setStatusLabel('Packaging Word (.docx) document...');
        const docxDoc = new Document({ sections: [{ children }] });
        const blob = await Packer.toBlob(docxDoc);
        const filename = `${stripExtension(sourceFile.name)}.docx`;

        void saveCachedFiles(
          'pdf-office-converter',
          [{ filename, blob, meta: `Word DOCX · ${doc.numPages} pages` }],
          settings.fileCacheMinutes
        );
        triggerDownload(blob, filename);
        setOutputInfo({
          filename,
          size: blob.size,
          summary: `Extracted ${doc.numPages} PDF page(s) into an editable Word (.docx) document.`,
        });
      } else if (mode === 'pdf-to-xlsx') {
        setStatusLabel('Parsing PDF rows & columns into Excel sheets...');
        const pdfjs = await import('pdfjs-dist');
        pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
        const XLSX = await import('xlsx');

        const bytes = new Uint8Array(await sourceFile.arrayBuffer());
        const doc = await pdfjs.getDocument({ data: bytes }).promise;
        const workbook = XLSX.utils.book_new();

        for (let i = 1; i <= doc.numPages; i++) {
          const page = await doc.getPage(i);
          const content = await page.getTextContent();
          const rowMap = new Map<number, { x: number; str: string }[]>();

          for (const item of content.items) {
            if (!('str' in item) || !item.str.trim()) continue;
            // Cluster items within 3pt vertically into the same table row
            const yBucket = Math.round(item.transform[5] / 3) * 3;
            const list = rowMap.get(yBucket) || [];
            list.push({ x: item.transform[4], str: item.str.trim() });
            rowMap.set(yBucket, list);
          }

          const sortedRows = Array.from(rowMap.entries())
            .sort((a, b) => b[0] - a[0]) // top-to-bottom PDF Y
            .map(([, cells]) =>
              cells.sort((a, b) => a.x - b.x).map((c) => c.str)
            );

          const sheet = XLSX.utils.aoa_to_sheet(
            sortedRows.length > 0 ? sortedRows : [['(No selectable text found on this page)']]
          );
          XLSX.utils.book_append_sheet(workbook, sheet, `Page_${i}`);
          setProgress(15 + Math.round((i / doc.numPages) * 75));
        }

        const wbBytes = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([wbBytes], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });
        const filename = `${stripExtension(sourceFile.name)}.xlsx`;

        void saveCachedFiles(
          'pdf-office-converter',
          [{ filename, blob, meta: `Excel XLSX · ${doc.numPages} sheets` }],
          settings.fileCacheMinutes
        );
        triggerDownload(blob, filename);
        setOutputInfo({
          filename,
          size: blob.size,
          summary: `Created an Excel (.xlsx) workbook with ${doc.numPages} sheet(s) grouped by visual row alignment.`,
        });
      } else {
        setStatusLabel('Reading Word (.docx) content...');
        const mammoth = await import('mammoth');
        const { jsPDF } = await import('jspdf');
        const arrayBuffer = await sourceFile.arrayBuffer();
        const { value: rawText } = await mammoth.extractRawText({ arrayBuffer });
        setProgress(55);
        setStatusLabel('Generating paginated PDF...');

        const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
        const margin = 48;
        const maxWidth = pdf.internal.pageSize.getWidth() - margin * 2;
        const pageHeight = pdf.internal.pageSize.getHeight();
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(11);

        const paragraphs = (rawText || '(Empty document)').split(/\r?\n/);
        let cursorY = margin;

        for (const para of paragraphs) {
          const wrapped: string[] = para.trim()
            ? pdf.splitTextToSize(para, maxWidth)
            : [''];
          for (const line of wrapped) {
            if (cursorY > pageHeight - margin) {
              pdf.addPage();
              cursorY = margin;
            }
            if (line) pdf.text(line, margin, cursorY);
            cursorY += 16;
          }
          cursorY += 4;
        }

        const blob = pdf.output('blob');
        const filename = `${stripExtension(sourceFile.name)}.pdf`;
        void saveCachedFiles(
          'pdf-office-converter',
          [{ filename, blob, meta: `PDF · ${formatBytes(blob.size)}` }],
          settings.fileCacheMinutes
        );
        triggerDownload(blob, filename);
        setOutputInfo({
          filename,
          size: blob.size,
          summary: 'Converted Word (.docx) text content into a clean paginated A4 PDF locally.',
        });
      }

      setProgress(100);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Conversion failed. Ensure the uploaded file matches the selected mode.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setMode('pdf-to-docx');
            setSourceFile(null);
            setOutputInfo(null);
            setError(null);
          }}
          className={mode === 'pdf-to-docx' ? 'btn-primary !px-4 !py-2 !text-xs' : 'btn-secondary !px-4 !py-2 !text-xs'}
        >
          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
          PDF → Word (.docx)
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('pdf-to-xlsx');
            setSourceFile(null);
            setOutputInfo(null);
            setError(null);
          }}
          className={mode === 'pdf-to-xlsx' ? 'btn-primary !px-4 !py-2 !text-xs' : 'btn-secondary !px-4 !py-2 !text-xs'}
        >
          <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
          PDF → Excel (.xlsx)
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('docx-to-pdf');
            setSourceFile(null);
            setOutputInfo(null);
            setError(null);
          }}
          className={mode === 'docx-to-pdf' ? 'btn-primary !px-4 !py-2 !text-xs' : 'btn-secondary !px-4 !py-2 !text-xs'}
        >
          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
          Word (.docx) → PDF
        </button>
      </div>

      {/* Honest Browser Layout Caveat Notice */}
      <div className="flex items-start gap-2.5 rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] px-4 py-3 text-xs text-[#5F6268] dark:text-[#95979D]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#18191B] dark:text-white" aria-hidden="true" />
        <p>
          <strong className="text-[#2E3035] dark:text-[#E4E5E7]">100% Browser-Side Note:</strong> Text, paragraphs, and table rows are extracted and rebuilt locally without uploading confidential documents. Complex multi-column magazines, embedded charts, or custom desktop fonts may simplify compared to desktop Microsoft Office.
        </p>
      </div>

      <DropZone
        accept={mode === 'docx-to-pdf' ? '.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document' : 'application/pdf,.pdf'}
        acceptLabel={mode === 'docx-to-pdf' ? 'Microsoft Word document (.docx)' : 'Text-based PDF document (.pdf)'}
        quotaTier="always_free"
        toolKind="pdf-office-converter"
        allowMultipleOverride={false}
        onFilesAccepted={(files) => {
          if (files[0]) {
            setSourceFile(files[0]);
            setError(null);
            setOutputInfo(null);
          }
        }}
      />

      {sourceFile && (
        <div className="space-y-4 rounded-2xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-[#F7F7F7] dark:bg-[#0E0F12] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-[#18191B] dark:text-white">{sourceFile.name}</p>
              <p className="text-xs text-[#5F6268] dark:text-[#95979D] tabular-nums">{formatBytes(sourceFile.size)}</p>
            </div>
            <button
              type="button"
              onClick={handleConvert}
              disabled={busy}
              className="btn-primary"
            >
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="h-4 w-4" aria-hidden="true" />
              )}
              Convert Now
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
            <p role="alert" className="text-sm text-amber-900 dark:text-amber-200">
              {error}
            </p>
          )}

          {outputInfo && (
            <div className="rounded-xl border border-[#E4E5E7] dark:border-[#2A2C30] bg-white dark:bg-[#1A1B1E] p-4">
              <p className="text-sm font-semibold text-[#18191B] dark:text-white">
                {outputInfo.filename} ({formatBytes(outputInfo.size)})
              </p>
              <p className="mt-1 text-xs text-[#5F6268] dark:text-[#95979D]">{outputInfo.summary}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
