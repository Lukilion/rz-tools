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

export function ToolRenderer({ kind }: { kind: ToolKind }) {
  switch (kind) {
    case 'jpg-to-png':
    case 'png-to-jpg':
    case 'webp-converter':
      return <ImageConverterTool mode={kind} />;
    case 'gif-converter':
      return <GifConverterTool />;
    case 'svg-converter':
      return <SvgConverterTool />;
    case 'image-to-pdf':
      return <ImageToPdfTool />;
    case 'pdf-to-image':
      return <PdfToImageTool />;
    case 'merge-pdf':
      return <MergePdfTool />;
    case 'split-pdf':
      return <SplitPdfTool />;
    case 'compress-pdf':
      return <CompressPdfTool />;
    case 'compress-image':
      return <CompressImageTool />;
    case 'resize-image':
      return <ResizeImageTool />;
    case 'favicon-generator':
      return <FaviconGeneratorTool />;
    case 'invoice-generator':
      return <InvoiceGeneratorTool />;
    case 'currency-converter':
      return <CurrencyConverterTool />;
    case 'unit-converter':
      return <UnitConverterTool />;
    case 'pixels-to-cm':
      return <PixelsToCmTool />;
    case 'calculator':
      return <CalculatorTool />;
    case 'qr-code-generator':
      return <QrCodeGeneratorTool />;
    case 'color-contrast-converter':
      return <ColorContrastConverterTool />;
    case 'dev-seo-utilities':
      return <DevSeoUtilitiesTool />;
  }
}
