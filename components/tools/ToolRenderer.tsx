'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { Loader2 } from 'lucide-react';
import type { ToolKind } from '@/data/toolsCatalog';
import { CachedDownloadsTray } from '@/components/tools/CachedDownloadsTray';

function ToolLoadingState() {
  return (
    <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 rounded-2xl border border-[#E4E5E7] bg-[#F7F7F7] p-8 text-center dark:border-[#2A2C30] dark:bg-[#0E0F12]">
      <Loader2 className="h-6 w-6 animate-spin text-[#18191B] dark:text-white" aria-hidden="true" />
      <p className="text-xs font-medium text-[#5F6268] dark:text-[#95979D]">Loading tool workspace…</p>
    </div>
  );
}

// Strict dynamic code-splitting: every tool chunk loads ONLY when opened.
const ImageConverterTool = dynamic(
  () => import('@/components/tools/ImageConverterTool').then((m) => m.ImageConverterTool),
  { loading: ToolLoadingState }
);
const GifConverterTool = dynamic(
  () => import('@/components/tools/GifConverterTool').then((m) => m.GifConverterTool),
  { loading: ToolLoadingState }
);
const SvgConverterTool = dynamic(
  () => import('@/components/tools/SvgConverterTool').then((m) => m.SvgConverterTool),
  { loading: ToolLoadingState }
);
const HeicAvifConverterTool = dynamic(
  () => import('@/components/tools/HeicAvifConverterTool').then((m) => m.HeicAvifConverterTool),
  { loading: ToolLoadingState }
);
const ImageToPdfTool = dynamic(
  () => import('@/components/tools/ImageToPdfTool').then((m) => m.ImageToPdfTool),
  { loading: ToolLoadingState }
);
const PdfToImageTool = dynamic(
  () => import('@/components/tools/PdfToImageTool').then((m) => m.PdfToImageTool),
  { loading: ToolLoadingState }
);
const MergePdfTool = dynamic(
  () => import('@/components/tools/MergePdfTool').then((m) => m.MergePdfTool),
  { loading: ToolLoadingState }
);
const SplitPdfTool = dynamic(
  () => import('@/components/tools/SplitPdfTool').then((m) => m.SplitPdfTool),
  { loading: ToolLoadingState }
);
const CompressPdfTool = dynamic(
  () => import('@/components/tools/CompressPdfTool').then((m) => m.CompressPdfTool),
  { loading: ToolLoadingState }
);
const PdfPageOrganizerTool = dynamic(
  () => import('@/components/tools/PdfPageOrganizerTool').then((m) => m.PdfPageOrganizerTool),
  { loading: ToolLoadingState }
);
const PdfProtectUnlockTool = dynamic(
  () => import('@/components/tools/PdfProtectUnlockTool').then((m) => m.PdfProtectUnlockTool),
  { loading: ToolLoadingState }
);
const PdfWatermarkNumbersTool = dynamic(
  () => import('@/components/tools/PdfWatermarkNumbersTool').then((m) => m.PdfWatermarkNumbersTool),
  { loading: ToolLoadingState }
);
const PdfSignAnnotateTool = dynamic(
  () => import('@/components/tools/PdfSignAnnotateTool').then((m) => m.PdfSignAnnotateTool),
  { loading: ToolLoadingState }
);
const PdfToTextTool = dynamic(
  () => import('@/components/tools/PdfToTextTool').then((m) => m.PdfToTextTool),
  { loading: ToolLoadingState }
);
const PdfOfficeConverterTool = dynamic(
  () => import('@/components/tools/PdfOfficeConverterTool').then((m) => m.PdfOfficeConverterTool),
  { loading: ToolLoadingState }
);
const CompressImageTool = dynamic(
  () => import('@/components/tools/CompressImageTool').then((m) => m.CompressImageTool),
  { loading: ToolLoadingState }
);
const ResizeImageTool = dynamic(
  () => import('@/components/tools/ResizeImageTool').then((m) => m.ResizeImageTool),
  { loading: ToolLoadingState }
);
const FaviconGeneratorTool = dynamic(
  () => import('@/components/tools/FaviconGeneratorTool').then((m) => m.FaviconGeneratorTool),
  { loading: ToolLoadingState }
);
const ImageCropRotateTool = dynamic(
  () => import('@/components/tools/ImageCropRotateTool').then((m) => m.ImageCropRotateTool),
  { loading: ToolLoadingState }
);
const BackgroundRemoverTool = dynamic(
  () => import('@/components/tools/BackgroundRemoverTool').then((m) => m.BackgroundRemoverTool),
  { loading: ToolLoadingState }
);
const ExifViewerRemoverTool = dynamic(
  () => import('@/components/tools/ExifViewerRemoverTool').then((m) => m.ExifViewerRemoverTool),
  { loading: ToolLoadingState }
);
const ImageWatermarkRedactMemeTool = dynamic(
  () => import('@/components/tools/ImageWatermarkRedactMemeTool').then((m) => m.ImageWatermarkRedactMemeTool),
  { loading: ToolLoadingState }
);
const ImageColorPickerTool = dynamic(
  () => import('@/components/tools/ImageColorPickerTool').then((m) => m.ImageColorPickerTool),
  { loading: ToolLoadingState }
);
const QrCodeGeneratorTool = dynamic(
  () => import('@/components/tools/QrCodeGeneratorTool').then((m) => m.QrCodeGeneratorTool),
  { loading: ToolLoadingState }
);
const QrCodeScannerTool = dynamic(
  () => import('@/components/tools/QrCodeScannerTool').then((m) => m.QrCodeScannerTool),
  { loading: ToolLoadingState }
);
const BarcodeGeneratorTool = dynamic(
  () => import('@/components/tools/BarcodeGeneratorTool').then((m) => m.BarcodeGeneratorTool),
  { loading: ToolLoadingState }
);
const OcrImagePdfTool = dynamic(
  () => import('@/components/tools/OcrImagePdfTool').then((m) => m.OcrImagePdfTool),
  { loading: ToolLoadingState }
);
const DevSeoUtilitiesTool = dynamic(
  () => import('@/components/tools/DevSeoUtilitiesTool').then((m) => m.DevSeoUtilitiesTool),
  { loading: ToolLoadingState }
);
const CalculatorTool = dynamic(
  () => import('@/components/tools/CalculatorTool').then((m) => m.CalculatorTool),
  { loading: ToolLoadingState }
);
const LoanEmiCalculatorTool = dynamic(
  () => import('@/components/tools/LoanEmiCalculatorTool').then((m) => m.LoanEmiCalculatorTool),
  { loading: ToolLoadingState }
);
const TaxGstCalculatorTool = dynamic(
  () => import('@/components/tools/TaxGstCalculatorTool').then((m) => m.TaxGstCalculatorTool),
  { loading: ToolLoadingState }
);
const DateAgeCalculatorTool = dynamic(
  () => import('@/components/tools/DateAgeCalculatorTool').then((m) => m.DateAgeCalculatorTool),
  { loading: ToolLoadingState }
);
const BmiCalculatorTool = dynamic(
  () => import('@/components/tools/BmiCalculatorTool').then((m) => m.BmiCalculatorTool),
  { loading: ToolLoadingState }
);
const PomodoroTimerTool = dynamic(
  () => import('@/components/tools/PomodoroTimerTool').then((m) => m.PomodoroTimerTool),
  { loading: ToolLoadingState }
);
const InvoiceGeneratorTool = dynamic(
  () => import('@/components/tools/InvoiceGeneratorTool').then((m) => m.InvoiceGeneratorTool),
  { loading: ToolLoadingState }
);
const CurrencyConverterTool = dynamic(
  () => import('@/components/tools/CurrencyConverterTool').then((m) => m.CurrencyConverterTool),
  { loading: ToolLoadingState }
);
const UnitConverterTool = dynamic(
  () => import('@/components/tools/UnitConverterTool').then((m) => m.UnitConverterTool),
  { loading: ToolLoadingState }
);
const PixelsToCmTool = dynamic(
  () => import('@/components/tools/PixelsToCmTool').then((m) => m.PixelsToCmTool),
  { loading: ToolLoadingState }
);
const ColorContrastConverterTool = dynamic(
  () => import('@/components/tools/ColorContrastConverterTool').then((m) => m.ColorContrastConverterTool),
  { loading: ToolLoadingState }
);
const ZipUnzipTool = dynamic(
  () => import('@/components/tools/ZipUnzipTool').then((m) => m.ZipUnzipTool),
  { loading: ToolLoadingState }
);
const SpeechTextStudioTool = dynamic(
  () => import('@/components/tools/SpeechTextStudioTool').then((m) => m.SpeechTextStudioTool),
  { loading: ToolLoadingState }
);

const FILE_TOOL_KINDS = new Set<ToolKind>([
  'jpg-to-png',
  'png-to-jpg',
  'webp-converter',
  'gif-converter',
  'svg-converter',
  'heic-avif-converter',
  'image-to-pdf',
  'pdf-to-image',
  'merge-pdf',
  'split-pdf',
  'compress-pdf',
  'pdf-page-organizer',
  'pdf-protect-unlock',
  'pdf-watermark-numbers',
  'pdf-sign-annotate',
  'pdf-to-text',
  'pdf-office-converter',
  'compress-image',
  'resize-image',
  'favicon-generator',
  'image-crop-rotate',
  'background-remover',
  'exif-viewer-remover',
  'image-watermark-redact-meme',
  'qr-code-generator',
  'barcode-generator',
  'ocr-image-pdf',
  'zip-unzip-archive',
]);

export function ToolRenderer({ kind }: { kind: ToolKind }) {
  let toolNode: React.ReactNode;
  switch (kind) {
    case 'jpg-to-png':
    case 'png-to-jpg':
    case 'webp-converter':
      toolNode = <ImageConverterTool mode={kind} />;
      break;
    case 'gif-converter':
      toolNode = <GifConverterTool />;
      break;
    case 'svg-converter':
      toolNode = <SvgConverterTool />;
      break;
    case 'heic-avif-converter':
      toolNode = <HeicAvifConverterTool />;
      break;
    case 'image-to-pdf':
      toolNode = <ImageToPdfTool />;
      break;
    case 'pdf-to-image':
      toolNode = <PdfToImageTool />;
      break;
    case 'merge-pdf':
      toolNode = <MergePdfTool />;
      break;
    case 'split-pdf':
      toolNode = <SplitPdfTool />;
      break;
    case 'compress-pdf':
      toolNode = <CompressPdfTool />;
      break;
    case 'pdf-page-organizer':
      toolNode = <PdfPageOrganizerTool />;
      break;
    case 'pdf-protect-unlock':
      toolNode = <PdfProtectUnlockTool />;
      break;
    case 'pdf-watermark-numbers':
      toolNode = <PdfWatermarkNumbersTool />;
      break;
    case 'pdf-sign-annotate':
      toolNode = <PdfSignAnnotateTool />;
      break;
    case 'pdf-to-text':
      toolNode = <PdfToTextTool />;
      break;
    case 'pdf-office-converter':
      toolNode = <PdfOfficeConverterTool />;
      break;
    case 'compress-image':
      toolNode = <CompressImageTool />;
      break;
    case 'resize-image':
      toolNode = <ResizeImageTool />;
      break;
    case 'favicon-generator':
      toolNode = <FaviconGeneratorTool />;
      break;
    case 'image-crop-rotate':
      toolNode = <ImageCropRotateTool />;
      break;
    case 'background-remover':
      toolNode = <BackgroundRemoverTool />;
      break;
    case 'exif-viewer-remover':
      toolNode = <ExifViewerRemoverTool />;
      break;
    case 'image-watermark-redact-meme':
      toolNode = <ImageWatermarkRedactMemeTool />;
      break;
    case 'image-color-picker':
      toolNode = <ImageColorPickerTool />;
      break;
    case 'qr-code-generator':
      toolNode = <QrCodeGeneratorTool />;
      break;
    case 'qr-code-scanner':
      toolNode = <QrCodeScannerTool />;
      break;
    case 'barcode-generator':
      toolNode = <BarcodeGeneratorTool />;
      break;
    case 'ocr-image-pdf':
      toolNode = <OcrImagePdfTool />;
      break;
    case 'dev-seo-utilities':
      toolNode = <DevSeoUtilitiesTool />;
      break;
    case 'calculator':
      toolNode = <CalculatorTool />;
      break;
    case 'loan-emi-calculator':
      toolNode = <LoanEmiCalculatorTool />;
      break;
    case 'tax-gst-calculator':
      toolNode = <TaxGstCalculatorTool />;
      break;
    case 'date-age-calculator':
      toolNode = <DateAgeCalculatorTool />;
      break;
    case 'bmi-calculator':
      toolNode = <BmiCalculatorTool />;
      break;
    case 'pomodoro-timer':
      toolNode = <PomodoroTimerTool />;
      break;
    case 'invoice-generator':
      toolNode = <InvoiceGeneratorTool />;
      break;
    case 'currency-converter':
      toolNode = <CurrencyConverterTool />;
      break;
    case 'unit-converter':
      toolNode = <UnitConverterTool />;
      break;
    case 'pixels-to-cm':
      toolNode = <PixelsToCmTool />;
      break;
    case 'color-contrast-converter':
      toolNode = <ColorContrastConverterTool />;
      break;
    case 'zip-unzip-archive':
      toolNode = <ZipUnzipTool />;
      break;
    case 'speech-text-studio':
      toolNode = <SpeechTextStudioTool />;
      break;
  }

  return (
    <>
      {toolNode}
      {FILE_TOOL_KINDS.has(kind) && <CachedDownloadsTray toolSlug={kind} />}
    </>
  );
}
