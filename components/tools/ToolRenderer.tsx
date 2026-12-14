'use client';

import React from 'react';
import type { ToolKind } from '@/data/toolsCatalog';
import { ImageConverterTool } from '@/components/tools/ImageConverterTool';
import { GifConverterTool } from '@/components/tools/GifConverterTool';
import { SvgConverterTool } from '@/components/tools/SvgConverterTool';
import { ImageToPdfTool } from '@/components/tools/ImageToPdfTool';
import { PdfToImageTool } from '@/components/tools/PdfToImageTool';
import { MergePdfTool } from '@/components/tools/MergePdfTool';
import { SplitPdfTool } from '@/components/tools/SplitPdfTool';
import { CompressPdfTool } from '@/components/tools/CompressPdfTool';
import { CompressImageTool } from '@/components/tools/CompressImageTool';
import { ResizeImageTool } from '@/components/tools/ResizeImageTool';
import { FaviconGeneratorTool } from '@/components/tools/FaviconGeneratorTool';
import { InvoiceGeneratorTool } from '@/components/tools/InvoiceGeneratorTool';
import { CurrencyConverterTool } from '@/components/tools/CurrencyConverterTool';
import { UnitConverterTool } from '@/components/tools/UnitConverterTool';
import { PixelsToCmTool } from '@/components/tools/PixelsToCmTool';
import { CalculatorTool } from '@/components/tools/CalculatorTool';
import { QrCodeGeneratorTool } from '@/components/tools/QrCodeGeneratorTool';
import { ColorContrastConverterTool } from '@/components/tools/ColorContrastConverterTool';
import { DevSeoUtilitiesTool } from '@/components/tools/DevSeoUtilitiesTool';
import { CachedDownloadsTray } from '@/components/tools/CachedDownloadsTray';

const FILE_TOOL_KINDS = new Set<ToolKind>([
  'jpg-to-png',
  'png-to-jpg',
  'webp-converter',
  'gif-converter',
  'svg-converter',
  'image-to-pdf',
  'pdf-to-image',
  'merge-pdf',
  'split-pdf',
  'compress-pdf',
  'compress-image',
  'resize-image',
  'favicon-generator',
  'qr-code-generator',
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
    case 'compress-image':
      toolNode = <CompressImageTool />;
      break;
    case 'resize-image':
      toolNode = <ResizeImageTool />;
      break;
    case 'favicon-generator':
      toolNode = <FaviconGeneratorTool />;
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
    case 'calculator':
      toolNode = <CalculatorTool />;
      break;
    case 'qr-code-generator':
      toolNode = <QrCodeGeneratorTool />;
      break;
    case 'color-contrast-converter':
      toolNode = <ColorContrastConverterTool />;
      break;
    case 'dev-seo-utilities':
      toolNode = <DevSeoUtilitiesTool />;
      break;
  }

  return (
    <>
      {toolNode}
      {FILE_TOOL_KINDS.has(kind) && <CachedDownloadsTray toolSlug={kind} />}
    </>
  );
}
