export type ToolCategory =
  | 'PDF Tools'
  | 'Image Tools'
  | 'QR, OCR & Code'
  | 'Calculators'
  | 'Utilities';

export type QuotaTier = 'freemium' | 'always_free';

export type ToolKind =
  // Image Converters (6)
  | 'jpg-to-png'
  | 'png-to-jpg'
  | 'webp-converter'
  | 'gif-converter'
  | 'svg-converter'
  | 'heic-avif-converter'
  // PDF Suite (11)
  | 'image-to-pdf'
  | 'pdf-to-image'
  | 'merge-pdf'
  | 'split-pdf'
  | 'compress-pdf'
  | 'pdf-page-organizer'
  | 'pdf-protect-unlock'
  | 'pdf-watermark-numbers'
  | 'pdf-sign-annotate'
  | 'pdf-to-text'
  | 'pdf-office-converter'
  // Image Studio (8)
  | 'compress-image'
  | 'resize-image'
  | 'favicon-generator'
  | 'image-crop-rotate'
  | 'background-remover'
  | 'exif-viewer-remover'
  | 'image-watermark-redact-meme'
  | 'image-color-picker'
  // QR, OCR & Code (5)
  | 'qr-code-generator'
  | 'qr-code-scanner'
  | 'barcode-generator'
  | 'ocr-image-pdf'
  | 'dev-seo-utilities'
  // Everyday Calculators (6)
  | 'calculator'
  | 'loan-emi-calculator'
  | 'tax-gst-calculator'
  | 'date-age-calculator'
  | 'bmi-calculator'
  | 'pomodoro-timer'
  // Utilities & Archive (7)
  | 'invoice-generator'
  | 'currency-converter'
  | 'unit-converter'
  | 'pixels-to-cm'
  | 'color-contrast-converter'
  | 'zip-unzip-archive'
  | 'speech-text-studio';

export interface ToolFaq {
  question: string;
  answer: string;
}

export interface ToolDefinition {
  slug: ToolKind;
  name: string;
  shortTitle: string;
  category: ToolCategory;
  quotaTier: QuotaTier;
  kind: ToolKind;
  badge: string;
  tagline: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  steps: string[];
  faqs: ToolFaq[];
}

export function slugifyCategory(cat: ToolCategory): string {
  return cat
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const TOOL_CATEGORIES: {
  id: ToolCategory;
  title: string;
  subtitle: string;
}[] = [
  {
    id: 'PDF Tools',
    title: 'PDF Tools',
    subtitle: 'Organize, protect, sign, watermark, extract, merge, split, compress, and convert PDFs offline.',
  },
  {
    id: 'Image Tools',
    title: 'Image Tools',
    subtitle: 'Convert HEIC/AVIF/JPG/PNG/WebP/GIF/SVG, remove backgrounds, crop, scrub EXIF, compress, and resize.',
  },
  {
    id: 'QR, OCR & Code',
    title: 'QR, OCR & Code',
    subtitle: 'Generate & scan QR codes, create retail barcodes, extract text via local OCR, and run Dev/SEO checks.',
  },
  {
    id: 'Calculators',
    title: 'Calculators',
    subtitle: 'Scientific & margin math, loan EMIs, GST/VAT tax, date/age intervals, BMI, and Pomodoro timing.',
  },
  {
    id: 'Utilities',
    title: 'Utilities',
    subtitle: 'Invoicing, live world currency rates, unit & DPI conversion, color contrast, ZIP archives, and speech.',
  },
];

export const TOOLS_CATALOG: ToolDefinition[] = [
  /* =========================================================================
   * 1. PDF SUITE (11 TOOLS)
   * ========================================================================= */
  {
    slug: 'pdf-page-organizer',
    name: 'PDF Page Organizer',
    shortTitle: 'Organize PDF',
    category: 'PDF Tools',
    quotaTier: 'always_free',
    kind: 'pdf-page-organizer',
    badge: 'Rotate & Reorder',
    tagline: 'Drag-and-drop reorder pages, rotate individual or all pages, and delete unwanted pages with live thumbnails.',
    seoTitle: 'PDF Page Organizer — Rotate, Delete & Reorder Pages | Reliablz',
    seoDescription:
      'Reorder, rotate, and delete PDF pages visually in your browser with live thumbnail previews. Zero file uploads, 100% private.',
    keywords: ['organize pdf', 'reorder pdf pages', 'rotate pdf', 'delete pdf pages'],
    steps: [
      'Drop your PDF file to render live thumbnail previews of every page.',
      'Drag cards to reorder, click rotate on individual or all pages, or remove unwanted pages.',
      'Click Save Organized PDF to rebuild and download your clean document locally.',
    ],
    faqs: [
      {
        question: 'Does organizing PDF pages keep text selectable?',
        answer: 'Yes. Pages are copied structurally with pdf-lib, preserving original vector fonts, links, and selectable text.',
      },
      {
        question: 'Can I rotate just one sideways scanned page?',
        answer: 'Yes—each page thumbnail has its own 90° clockwise rotation control alongside Rotate All buttons.',
      },
      {
        question: 'Do my confidential PDFs upload to a server?',
        answer: 'Never. Both thumbnail rendering and PDF assembly run completely inside local browser memory.',
      },
    ],
  },
  {
    slug: 'pdf-protect-unlock',
    name: 'PDF Protect & Unlock',
    shortTitle: 'Protect / Unlock PDF',
    category: 'PDF Tools',
    quotaTier: 'always_free',
    kind: 'pdf-protect-unlock',
    badge: 'Local Encryption',
    tagline: 'Encrypt sensitive PDFs with password & permission controls, or unlock password-protected PDFs locally.',
    seoTitle: 'Protect & Unlock PDF Offline — Password Encryptor | Reliablz',
    seoDescription:
      'Password-protect PDF files or remove passwords from PDFs you own directly in your browser. Zero uploads, complete document privacy.',
    keywords: ['protect pdf', 'password protect pdf', 'unlock pdf', 'remove pdf password'],
    steps: [
      'Select Protect PDF (Encrypt) or Unlock PDF (Remove Password).',
      'Upload your PDF and enter the password plus printing, copying, or editing permissions.',
      'Download your newly encrypted or unlocked PDF immediately.',
    ],
    faqs: [
      {
        question: 'Are my PDF passwords sent over the internet?',
        answer: 'No. Both encryption and decryption happen locally inside your browser tab with zero network transmission.',
      },
      {
        question: 'Can I restrict printing or text copying?',
        answer: 'Yes. Protect mode includes checkboxes for printing, copying text, and editing permissions with optional owner password.',
      },
      {
        question: 'What if I do not know the password of a locked PDF?',
        answer: 'Unlock mode requires the valid password for user-encrypted documents and removes protection cleanly for future convenience.',
      },
    ],
  },
  {
    slug: 'pdf-watermark-numbers',
    name: 'PDF Watermark & Page Numbers',
    shortTitle: 'Watermark & Numbers',
    category: 'PDF Tools',
    quotaTier: 'always_free',
    kind: 'pdf-watermark-numbers',
    badge: 'Text / Logo Stamp',
    tagline: 'Stamp custom text or logo watermarks (opacity, angle, tiled) and automatic page numbers on every page.',
    seoTitle: 'Add Watermark & Page Numbers to PDF Privately | Reliablz',
    seoDescription:
      'Add diagonal text or logo watermarks and formatted page numbers to any PDF completely inside your browser.',
    keywords: ['watermark pdf', 'add page numbers to pdf', 'stamp pdf', 'confidential pdf watermark'],
    steps: [
      'Drop a PDF document into the workspace.',
      'Configure a text or PNG/JPG logo watermark and optional page numbering format.',
      'Click Apply & Download Stamped PDF to save the updated file locally.',
    ],
    faqs: [
      {
        question: 'Can I tile a watermark across the whole page?',
        answer: 'Yes. Toggle Tile watermark to repeat your stamp diagonally across every page at customizable opacity.',
      },
      {
        question: 'Which page numbering styles are supported?',
        answer: 'Choose plain numbers (1, 2, 3), slash style (1 / 10), or full label (Page 1 of 10) with custom starting page number.',
      },
      {
        question: 'Can I add page numbers without a watermark?',
        answer: 'Yes—set Watermark to None and enable Page Numbers to stamp clean pagination only.',
      },
    ],
  },
  {
    slug: 'pdf-sign-annotate',
    name: 'Sign & Annotate PDF',
    shortTitle: 'Sign & Annotate',
    category: 'PDF Tools',
    quotaTier: 'always_free',
    kind: 'pdf-sign-annotate',
    badge: 'Draw / Type Sign',
    tagline: 'Draw, type, or upload your signature, place text notes or highlights on PDF pages, and export flattened PDFs.',
    seoTitle: 'Sign & Annotate PDF Online — Private Browser eSign | Reliablz',
    seoDescription:
      'Sign PDFs by drawing, typing, or uploading your signature plus add highlights and text notes directly in your browser. Zero uploads.',
    keywords: ['sign pdf', 'annotate pdf', 'draw signature on pdf', 'fill and sign pdf locally'],
    steps: [
      'Open any PDF to preview its pages interactively.',
      'Draw, type, or upload a signature—or pick Text Note / Highlight—then click anywhere on the page to place it.',
      'Click Flatten & Download Signed PDF to embed all annotations permanently.',
    ],
    faqs: [
      {
        question: 'Is my handwritten signature stored on any server?',
        answer: 'No. Your drawn or uploaded signature lives strictly in temporary browser memory and is flattened straight into your downloaded PDF.',
      },
      {
        question: 'Can I sign multiple pages in the same document?',
        answer: 'Yes. Navigate between pages with the page switcher and place signatures, dates, or highlights on any page before exporting.',
      },
      {
        question: 'Can I remove an annotation placed in the wrong spot?',
        answer: 'Yes—click the trash icon next to any placed item in the Placed Annotations list before exporting.',
      },
    ],
  },
  {
    slug: 'pdf-to-text',
    name: 'PDF to Text Extractor',
    shortTitle: 'PDF to Text',
    category: 'PDF Tools',
    quotaTier: 'always_free',
    kind: 'pdf-to-text',
    badge: 'Instant Extract',
    tagline: 'Pull clean, searchable plain text from multi-page PDFs with keyword filtering and instant .TXT export.',
    seoTitle: 'PDF to Text Extractor — Copy & Download TXT | Reliablz',
    seoDescription:
      'Extract selectable text from any PDF document directly in your browser with page-by-page search and instant TXT download.',
    keywords: ['pdf to text', 'extract text from pdf', 'pdf to txt', 'copy pdf text'],
    steps: [
      'Drop any text-based PDF file into the extractor.',
      'Browse extracted pages, filter by keyword, and inspect word counts.',
      'Copy all text to your clipboard or download a clean .txt file.',
    ],
    faqs: [
      {
        question: 'What if my PDF is a scanned image with no selectable text?',
        answer: 'Use our OCR Image & Scanned PDF to Text tool, which runs local Tesseract OCR to recognize text inside scanned images.',
      },
      {
        question: 'Does it preserve page breaks?',
        answer: 'Yes. Multi-page PDFs are clearly separated by page markers both in the viewer and the exported .txt file.',
      },
      {
        question: 'Are documents uploaded anywhere?',
        answer: 'No. Text extraction runs locally using a self-hosted PDF.js worker.',
      },
    ],
  },
  {
    slug: 'pdf-office-converter',
    name: 'PDF ↔ Word & Excel Converter',
    shortTitle: 'PDF ↔ Office',
    category: 'PDF Tools',
    quotaTier: 'always_free',
    kind: 'pdf-office-converter',
    badge: 'DOCX / XLSX / PDF',
    tagline: 'Convert PDFs into editable Word (.docx) or Excel (.xlsx) files, or turn .docx documents into clean PDFs locally.',
    seoTitle: 'PDF to Word, PDF to Excel & DOCX to PDF Offline | Reliablz',
    seoDescription:
      'Convert PDF to Word DOCX, PDF tables to Excel XLSX, and Word DOCX to PDF locally inside your browser without uploading files.',
    keywords: ['pdf to word', 'pdf to docx', 'pdf to excel', 'pdf to xlsx', 'word to pdf', 'docx to pdf'],
    steps: [
      'Pick your conversion mode: PDF → Word (.docx), PDF → Excel (.xlsx), or Word (.docx) → PDF.',
      'Drop your PDF or .docx document into the local workspace.',
      'Click Convert Now to generate and download your converted Office file immediately.',
    ],
    faqs: [
      {
        question: 'Does browser-side PDF to Word preserve complex magazine layouts?',
        answer: 'Browser conversion accurately extracts paragraphs, headings, and tabular rows without uploading confidential files; complex multi-column graphic layouts or custom desktop fonts may simplify compared to desktop Office suites.',
      },
      {
        question: 'How does PDF to Excel group rows?',
        answer: 'Text coordinates on each PDF page are clustered by vertical line alignment and sorted left-to-right into separate Excel worksheets per page.',
      },
      {
        question: 'Is there any limit on file conversions?',
        answer: 'No. Convert as many documents as you need completely free with zero uploads.',
      },
    ],
  },
  {
    slug: 'image-to-pdf',
    name: 'Image to PDF Converter',
    shortTitle: 'Image to PDF',
    category: 'PDF Tools',
    quotaTier: 'freemium',
    kind: 'image-to-pdf',
    badge: 'A4 / Letter / Fit',
    tagline: 'Package JPG, PNG, or WebP visuals into clean, print-ready PDF documents in-browser.',
    seoTitle: 'Image to PDF Converter — Private Browser Tool | Reliablz',
    seoDescription:
      'Convert JPG, PNG, and WebP images into a clean PDF document in your browser. Choose A4, Letter, or Fit-to-Image sizing with zero uploads.',
    keywords: ['image to pdf', 'jpg to pdf', 'png to pdf', 'convert photos to pdf'],
    steps: [
      'Drop one or more images into the converter to build a multi-page PDF.',
      'Select page format (A4, US Letter, or Fit to Image), orientation, and margin.',
      'Generate and download your print-ready PDF locally.',
    ],
    faqs: [
      {
        question: 'Which image formats can be converted to PDF?',
        answer:
          'JPG, PNG, and WebP are all supported. WebP images are automatically transcoded to lossless PNG before embedding into the PDF.',
      },
      {
        question: 'Will my image be cropped or stretched?',
        answer:
          'No. Images are proportionally fitted inside the chosen page size and margin, or you can select Fit to Image to match the exact image aspect ratio.',
      },
      {
        question: 'Can I combine multiple scans into a single PDF?',
        answer:
          'Yes—you can drop up to 20 images, reorder pages, and export one consolidated PDF file.',
      },
    ],
  },
  {
    slug: 'pdf-to-image',
    name: 'PDF to Image Converter',
    shortTitle: 'PDF to Image',
    category: 'PDF Tools',
    quotaTier: 'freemium',
    kind: 'pdf-to-image',
    badge: 'High-DPI PNG/JPG',
    tagline: 'Render every page of a PDF document into sharp PNG or JPG images completely locally.',
    seoTitle: 'PDF to Image Converter — PDF to PNG & JPG | Reliablz',
    seoDescription:
      'Convert PDF pages to sharp PNG or JPG images inside your browser using a self-hosted PDF engine. Download individual pages or a ZIP bundle.',
    keywords: ['pdf to image', 'pdf to png', 'pdf to jpg', 'export pdf pages'],
    steps: [
      'Drop your PDF file into the browser workspace.',
      'Choose PNG or JPG output format and rendering resolution (1×, 2×, or 3× DPI).',
      'Preview rendered pages and download individually or together as a ZIP archive.',
    ],
    faqs: [
      {
        question: 'Does PDF rendering send my contracts or invoices online?',
        answer:
          'No. Rendering runs locally via a self-hosted PDF.js worker right inside your browser tab.',
      },
      {
        question: 'What DPI scale is best for crisp typography?',
        answer:
          '2× scale produces crisp 144–192 DPI pages ideal for presentations and client review; use 3× for detailed architectural or design proofs.',
      },
      {
        question: 'Can I download all pages at once?',
        answer:
          'Yes. Multi-page PDFs provide both single-page download buttons and a one-click Download All as ZIP button.',
      },
    ],
  },
  {
    slug: 'merge-pdf',
    name: 'Merge PDF Documents',
    shortTitle: 'Merge PDF',
    category: 'PDF Tools',
    quotaTier: 'freemium',
    kind: 'merge-pdf',
    badge: 'Reorder Files',
    tagline: 'Combine multiple PDF contracts, briefs, or invoices into one ordered file privately.',
    seoTitle: 'Merge PDF Online — Private Client-Side Combiner | Reliablz',
    seoDescription:
      'Combine and reorder multiple PDF files into a single document directly in your browser. Zero uploads, instant download.',
    keywords: ['merge pdf', 'combine pdf files', 'join pdf online', 'private pdf merger'],
    steps: [
      'Add two or more PDF files (up to 20 PDFs per merge).',
      'Use the up/down controls to arrange documents in your preferred sequence.',
      'Click Merge PDFs to assemble and download the unified file immediately.',
    ],
    faqs: [
      {
        question: 'Does merging reduce PDF text sharpness or vector quality?',
        answer:
          'No. Pages are copied structurally at the PDF object level using pdf-lib, preserving original selectable text and vectors.',
      },
      {
        question: 'How many PDFs can I merge?',
        answer:
          'You can merge up to 20 PDFs per session (up to 100 MB each) completely free with no daily limits.',
      },
      {
        question: 'Can I merge password-protected PDFs?',
        answer:
          'Unlock encrypted PDFs first with our PDF Protect & Unlock tool so the browser can copy their pages cleanly.',
      },
    ],
  },
  {
    slug: 'split-pdf',
    name: 'Split & Extract PDF Pages',
    shortTitle: 'Split PDF',
    category: 'PDF Tools',
    quotaTier: 'freemium',
    kind: 'split-pdf',
    badge: 'Ranges or All',
    tagline: 'Extract specific page ranges or burst every page into individual PDFs inside a ZIP.',
    seoTitle: 'Split PDF Online — Extract Pages Privately | Reliablz',
    seoDescription:
      'Extract exact page ranges or split every page of a PDF into separate documents locally in your browser. Zero server uploads.',
    keywords: ['split pdf', 'extract pdf pages', 'pdf page splitter', 'separate pdf pages'],
    steps: [
      'Drop your PDF file to inspect its total page count.',
      'Choose Extract Range (e.g., 1-3, 5) or Split Every Page into separate PDFs.',
      'Click Split PDF and download your extracted PDF or ZIP archive.',
    ],
    faqs: [
      {
        question: 'How do I format custom page ranges?',
        answer:
          'Enter comma-separated page numbers and ranges like "1-3, 5, 8-10". Out-of-bounds numbers are validated automatically.',
      },
      {
        question: 'What format do I receive when splitting every page?',
        answer:
          'Each page becomes its own cleanly named PDF file bundled together into a single ZIP archive for effortless downloading.',
      },
      {
        question: 'Are confidential documents kept private?',
        answer:
          'Yes. All PDF parsing and reconstruction occurs entirely inside local browser memory.',
      },
    ],
  },
  {
    slug: 'compress-pdf',
    name: 'Compress PDF Size',
    shortTitle: 'Compress PDF',
    category: 'PDF Tools',
    quotaTier: 'freemium',
    kind: 'compress-pdf',
    badge: 'Smart Optimize',
    tagline: 'Strip redundant metadata and optimize PDF structure—or downscale heavy scanned pages.',
    seoTitle: 'Compress PDF Online — Reduce Size Privately | Reliablz',
    seoDescription:
      'Reduce PDF file size right in your browser with structural object-stream optimization or optional raster compression. No uploads.',
    keywords: ['compress pdf', 'reduce pdf size', 'shrink pdf', 'optimize pdf in browser'],
    steps: [
      'Upload the PDF document you want to slim down.',
      'Select Structural Optimization (preserves selectable text) or Balanced Scan Compression.',
      'Compare original vs compressed size and download your lighter PDF.',
    ],
    faqs: [
      {
        question: 'What is the difference between Structural and Balanced compression?',
        answer:
          'Structural mode strips bloated metadata and re-packs PDF object streams while keeping text selectable. Balanced mode re-renders heavy image-based PDFs at optimized JPEG quality for maximum size reduction.',
      },
      {
        question: 'Why did my already-optimized PDF shrink only slightly?',
        answer:
          'Text-only PDFs that already use compressed object streams have very little overhead left; switching to Balanced mode can shrink scan-heavy documents dramatically.',
      },
      {
        question: 'Is my PDF ever uploaded for compression?',
        answer:
          'No. Both structural optimization and scan compression execute 100% locally in your browser.',
      },
    ],
  },

  /* =========================================================================
   * 2. IMAGE CONVERTERS (6 TOOLS)
   * ========================================================================= */
  {
    slug: 'heic-avif-converter',
    name: 'HEIC to JPG & AVIF Converter',
    shortTitle: 'HEIC & AVIF',
    category: 'Image Tools',
    quotaTier: 'always_free',
    kind: 'heic-avif-converter',
    badge: 'iPhone HEIC / AVIF',
    tagline: 'Convert Apple iPhone .HEIC/.HEIF photos to JPG, PNG, or WebP and encode/decode next-gen AVIF images locally.',
    seoTitle: 'HEIC to JPG & AVIF Converter Online — Private | Reliablz',
    seoDescription:
      'Convert iPhone HEIC/HEIF photos to JPG, PNG, WebP, or AVIF directly inside your browser. Batch ZIP export with zero server uploads.',
    keywords: ['heic to jpg', 'heic converter', 'avif converter', 'avif to jpg', 'iphone photo converter'],
    steps: [
      'Drop one or more .heic, .heif, .avif, JPG, PNG, or WebP photos.',
      'Pick your target output format (JPG, PNG, WebP, or AVIF) and quality.',
      'Click Convert and save individual photos or download all as a ZIP archive.',
    ],
    faqs: [
      {
        question: 'Can I batch convert dozens of iPhone HEIC photos at once?',
        answer: 'Yes. Select multiple .heic files, convert them locally via heic2any, and download every converted JPG in one ZIP archive.',
      },
      {
        question: 'Does AVIF export work in every browser?',
        answer: 'Modern Chromium and Firefox versions support AVIF natively; if your browser lacks native AVIF canvas encoding, the tool notifies you and exports high-efficiency WebP automatically.',
      },
      {
        question: 'Are my personal iPhone photos uploaded anywhere?',
        answer: 'Never. HEIC decoding and format conversion run strictly inside your browser tab.',
      },
    ],
  },
  {
    slug: 'jpg-to-png',
    name: 'JPG to PNG Converter',
    shortTitle: 'JPG to PNG',
    category: 'Image Tools',
    quotaTier: 'freemium',
    kind: 'jpg-to-png',
    badge: 'Lossless PNG',
    tagline: 'Convert JPEG photos into crisp lossless PNG images locally in your browser.',
    seoTitle: 'JPG to PNG Converter Online — Private & Free | Reliablz',
    seoDescription:
      'Convert JPG images to lossless PNG instantly in your browser. Zero uploads, full privacy, and batch ZIP export.',
    keywords: ['jpg to png', 'jpeg to png converter', 'browser image converter', 'lossless png'],
    steps: [
      'Drop one or more JPG/JPEG files into the upload zone.',
      'Review image dimensions and click Convert to PNG.',
      'Download your lossless PNG immediately—or a ZIP archive for batch conversions.',
    ],
    faqs: [
      {
        question: 'Are my JPG photos uploaded to a server?',
        answer:
          'Never. All conversion happens inside your browser using the HTML5 Canvas API, so files never leave your device.',
      },
      {
        question: 'Why convert JPG to PNG?',
        answer:
          'PNG uses lossless compression, preventing further generational artifacts when editing graphics, screenshots, or design deliverables.',
      },
      {
        question: 'Can I convert multiple JPG files at once?',
        answer:
          'Yes. You can convert up to 20 JPG files at once (up to 100 MB each) and download them together as a ZIP archive—completely free with zero daily limits.',
      },
    ],
  },
  {
    slug: 'png-to-jpg',
    name: 'PNG to JPG Converter',
    shortTitle: 'PNG to JPG',
    category: 'Image Tools',
    quotaTier: 'freemium',
    kind: 'png-to-jpg',
    badge: 'Custom Matte',
    tagline: 'Turn heavy PNGs into lightweight JPGs with adjustable quality and custom background fill.',
    seoTitle: 'PNG to JPG Converter — Fast & Private | Reliablz Tools',
    seoDescription:
      'Convert PNG to compact JPG in seconds directly inside your browser. Choose background matte color and JPEG quality with zero server uploads.',
    keywords: ['png to jpg', 'png to jpeg', 'reduce png size', 'transparent png background fill'],
    steps: [
      'Select or drag a PNG file into the converter.',
      'Choose a background matte color for transparent areas and set your target JPEG quality.',
      'Click Convert to JPG and save your optimized file instantly.',
    ],
    faqs: [
      {
        question: 'What happens to transparent areas in my PNG?',
        answer:
          'Because JPG does not support transparency, Reliablz Tools lets you select any custom matte color (defaulting to crisp white) to fill transparent regions cleanly.',
      },
      {
        question: 'What JPEG quality setting should I pick?',
        answer:
          'A quality setting between 82% and 90% typically delivers dramatic file-size savings while keeping photographic detail sharp.',
      },
      {
        question: 'Is there a file size limit?',
        answer:
          'Reliablz Tools supports files up to 100 MB each and up to 20 files per batch with zero daily limits.',
      },
    ],
  },
  {
    slug: 'webp-converter',
    name: 'WebP Image Converter',
    shortTitle: 'WebP Converter',
    category: 'Image Tools',
    quotaTier: 'freemium',
    kind: 'webp-converter',
    badge: 'PNG / JPG / WebP',
    tagline: 'Convert PNG, JPG, and WebP images seamlessly in any direction with quality control.',
    seoTitle: 'WebP Converter — PNG, JPG & WebP Online | Reliablz',
    seoDescription:
      'Convert images to WebP for faster websites or convert WebP back to PNG and JPG right in your browser. Private, instant, and no uploads.',
    keywords: ['webp converter', 'webp to png', 'webp to jpg', 'jpg to webp', 'png to webp'],
    steps: [
      'Drop any PNG, JPG, or WebP file into the converter.',
      'Pick your target output format (WebP, PNG, or JPG) and adjust compression quality.',
      'Click Convert and download your ready-to-publish image.',
    ],
    faqs: [
      {
        question: 'Why use WebP for websites and portfolios?',
        answer:
          'WebP typically reduces file sizes by 25–35% compared to JPG and PNG at equivalent visual quality, improving Core Web Vitals and page speed.',
      },
      {
        question: 'Can I convert WebP back to PNG or JPG?',
        answer:
          'Yes. Drop any .webp file, pick PNG or JPG as the output format, and download a universally compatible copy immediately.',
      },
      {
        question: 'Does WebP conversion preserve transparency?',
        answer:
          'Converting between PNG and WebP preserves alpha transparency automatically. When exporting to JPG, a customizable background fill is applied.',
      },
    ],
  },
  {
    slug: 'gif-converter',
    name: 'GIF Image Converter',
    shortTitle: 'GIF Converter',
    category: 'Image Tools',
    quotaTier: 'freemium',
    kind: 'gif-converter',
    badge: 'GIF ↔ PNG/JPG',
    tagline: 'Encode PNG, JPG, or WebP into GIF—or extract crisp PNG/JPG/WebP frames from GIFs.',
    seoTitle: 'GIF Converter — PNG, JPG & WebP to GIF | Reliablz Tools',
    seoDescription:
      'Convert PNG, JPG, and WebP images to GIF or turn GIF files into PNG, JPG, or WebP completely in-browser with zero file uploads.',
    keywords: ['gif converter', 'png to gif', 'jpg to gif', 'gif to png', 'gif to jpg'],
    steps: [
      'Select your conversion mode: Image to GIF or GIF to PNG/JPG/WebP.',
      'Drop your file (or multiple images to build an animated GIF sequence).',
      'Customize frame delay or output format, convert, and download locally.',
    ],
    faqs: [
      {
        question: 'How does in-browser GIF encoding work?',
        answer:
          'We dynamically load the lightweight gifenc encoder directly in your browser to quantize colors and write valid GIF89a binaries locally.',
      },
      {
        question: 'Can I combine multiple images into an animated GIF?',
        answer:
          'Yes—you can drop up to 20 images at once, set the frame delay in milliseconds, and export a smooth animated GIF.',
      },
      {
        question: 'Do my GIF files stay private?',
        answer:
          'Yes. Every frame is decoded and encoded inside browser memory without touching external servers.',
      },
    ],
  },
  {
    slug: 'svg-converter',
    name: 'SVG to Raster Converter',
    shortTitle: 'SVG Converter',
    category: 'Image Tools',
    quotaTier: 'freemium',
    kind: 'svg-converter',
    badge: '1× – 4× Retina',
    tagline: 'Rasterize vector SVG artwork into crisp 1×, 2×, 3×, or 4× PNG, JPG, or WebP assets.',
    seoTitle: 'SVG Converter — SVG to PNG, JPG & WebP (1x–4x) | Reliablz',
    seoDescription:
      'Convert SVG vector files to high-resolution PNG, JPG, or WebP at 1x to 4x retina scale directly in your browser. 100% private.',
    keywords: ['svg to png', 'svg converter', 'svg to jpg', 'svg to webp', 'retina svg export'],
    steps: [
      'Upload an .svg file from your computer.',
      'Select output format (PNG, JPG, or WebP), scale multiplier (1× to 4×), and optional background.',
      'Render and download crisp high-DPI raster imagery immediately.',
    ],
    faqs: [
      {
        question: 'What scale factor should I choose for retina screens?',
        answer:
          'Use 2× for standard HiDPI web graphics, or 3×–4× when exporting logos for print presentations, slide decks, or app stores.',
      },
      {
        question: 'Is SVG rendering safe in the browser?',
        answer:
          'Yes. SVGs are rendered strictly as sandboxed image blobs onto an offscreen canvas, so embedded scripts inside untrusted SVGs cannot execute.',
      },
      {
        question: 'Can I keep a transparent background?',
        answer:
          'Yes—select PNG or WebP with Transparent background enabled to preserve crisp alpha edges around your vector paths.',
      },
    ],
  },

  /* =========================================================================
   * 3. IMAGE STUDIO (8 TOOLS)
   * ========================================================================= */
  {
    slug: 'image-crop-rotate',
    name: 'Image Crop, Rotate & Flip',
    shortTitle: 'Crop & Rotate',
    category: 'Image Tools',
    quotaTier: 'always_free',
    kind: 'image-crop-rotate',
    badge: 'Aspect Presets',
    tagline: 'Interactive drag-to-crop frame with 1:1 / 16:9 / 4:5 presets, 90° or free-angle straightening, and H/V flip.',
    seoTitle: 'Image Crop, Rotate & Flip Studio — Private | Reliablz',
    seoDescription:
      'Crop images with aspect-ratio presets, straighten with free rotation, and flip horizontally or vertically right inside your browser.',
    keywords: ['crop image', 'rotate image', 'flip image', 'aspect ratio cropper', 'straighten photo'],
    steps: [
      'Drop any PNG, JPG, WebP, or AVIF image into the studio.',
      'Pick an aspect ratio preset, drag or resize the crop frame, and apply 90°/free rotation or flips.',
      'Choose PNG, JPG, or WebP and click Export Cropped Image.',
    ],
    faqs: [
      {
        question: 'Does the cropper lock exact social media aspect ratios?',
        answer: 'Yes. Built-in presets lock 1:1 square, 16:9 widescreen, 4:3, 4:5 portrait, and 9:16 vertical story dimensions automatically.',
      },
      {
        question: 'Can I straighten a slightly tilted horizon?',
        answer: 'Yes—use the Straighten / Free Angle slider from -45° to +45° for degree-by-degree precision.',
      },
      {
        question: 'Is image quality preserved?',
        answer: 'Crops are computed directly from full-resolution source pixels and exported losslessly as PNG or high-quality JPG/WebP.',
      },
    ],
  },
  {
    slug: 'background-remover',
    name: 'AI Background Remover',
    shortTitle: 'Remove Background',
    category: 'Image Tools',
    quotaTier: 'always_free',
    kind: 'background-remover',
    badge: 'On-Device AI',
    tagline: 'Cut out portraits, products, and logos 100% locally in-browser—export transparent PNG or solid color fill.',
    seoTitle: 'AI Background Remover Offline — Free Transparent PNG | Reliablz',
    seoDescription:
      'Remove image backgrounds directly inside your browser using on-device AI segmentation. Zero uploads, transparent PNG or custom backdrop export.',
    keywords: ['background remover', 'remove background', 'transparent png maker', 'ai cutout browser'],
    steps: [
      'Upload a portrait, product photo, or graphic.',
      'Click Remove Background to run the on-device AI segmentation model.',
      'Download a transparent PNG or swap in a white, dark, or custom solid background.',
    ],
    faqs: [
      {
        question: 'Why does the first run take a few extra seconds?',
        answer: 'The AI segmentation weights are downloaded once into your browser cache so every cutout runs privately on your own hardware without cloud uploads.',
      },
      {
        question: 'Are cutouts full resolution with no watermarks?',
        answer: 'Yes. Reliablz Tools exports clean cutouts with zero watermarks and zero daily credit restrictions.',
      },
      {
        question: 'Can I replace the removed background with white for e-commerce?',
        answer: 'Yes—select White, Dark, or Custom color fill right below the preview before clicking Download PNG.',
      },
    ],
  },
  {
    slug: 'exif-viewer-remover',
    name: 'EXIF Metadata Viewer & Remover',
    shortTitle: 'EXIF Viewer / Strip',
    category: 'Image Tools',
    quotaTier: 'always_free',
    kind: 'exif-viewer-remover',
    badge: 'Privacy Scrubber',
    tagline: 'Inspect hidden camera model, lens, timestamps, and GPS coordinates—then strip all EXIF metadata in one click.',
    seoTitle: 'EXIF Metadata Viewer & GPS Remover — Privacy Tool | Reliablz',
    seoDescription:
      'View embedded EXIF camera tags and GPS coordinates in photos, then strip all hidden metadata locally before sharing online.',
    keywords: ['exif viewer', 'remove exif data', 'strip gps from photo', 'image metadata remover'],
    steps: [
      'Drop any JPG, PNG, WebP, or TIFF photo into the inspector.',
      'Review detected camera settings, timestamps, and GPS location alerts.',
      'Click Strip All EXIF & Download Clean Copy to export a metadata-free file.',
    ],
    faqs: [
      {
        question: 'Why should I strip EXIF metadata before posting photos?',
        answer: 'Smartphone photos often embed exact GPS latitude/longitude coordinates, device serial details, and capture timestamps that reveal where and when a photo was taken.',
      },
      {
        question: 'How does the remover guarantee metadata is gone?',
        answer: 'It re-renders raw pixel data onto a fresh browser Canvas and encodes a brand-new image binary with zero EXIF, IPTC, or XMP headers.',
      },
      {
        question: 'Does inspecting a photo upload it anywhere?',
        answer: 'No. Header parsing via exifr and canvas stripping happen 100% locally in your browser.',
      },
    ],
  },
  {
    slug: 'image-watermark-redact-meme',
    name: 'Watermark, Blur/Redact & Meme Maker',
    shortTitle: 'Watermark / Redact',
    category: 'Image Tools',
    quotaTier: 'always_free',
    kind: 'image-watermark-redact-meme',
    badge: '3-in-1 Canvas',
    tagline: 'Stamp custom watermarks, drag to pixelate or blur sensitive areas, or add classic bold meme captions locally.',
    seoTitle: 'Image Watermark, Blur Redact & Meme Maker | Reliablz Tools',
    seoDescription:
      'Add custom image watermarks, pixelate or blur sensitive info on screenshots, and create classic memes directly in your browser.',
    keywords: ['blur part of image', 'pixelate image', 'redact screenshot', 'add watermark to photo', 'meme maker'],
    steps: [
      'Choose Watermark, Blur / Pixelate Redact, or Meme Maker and drop your image.',
      'Configure text stamps, drag boxes over sensitive areas to pixelate/blur, or add top/bottom captions.',
      'Click Export Edited PNG to save your finished image locally.',
    ],
    faqs: [
      {
        question: 'Is pixelation or solid redaction irreversible in the exported PNG?',
        answer: 'Yes. Redaction areas are baked directly into the exported PNG pixels so original text or faces cannot be recovered from the output file.',
      },
      {
        question: 'Can I undo a redaction box?',
        answer: 'Yes—click Undo or Clear anytime before exporting to adjust your redaction boxes.',
      },
      {
        question: 'Can I tile a copyright watermark across a portfolio preview?',
        answer: 'Yes. Pick Tiled Diagonal placement and dial opacity to protect proofs cleanly.',
      },
    ],
  },
  {
    slug: 'image-color-picker',
    name: 'Color Picker from Image',
    shortTitle: 'Image Color Picker',
    category: 'Image Tools',
    quotaTier: 'always_free',
    kind: 'image-color-picker',
    badge: 'Eyedropper & Palette',
    tagline: 'Sample exact HEX, RGB, and HSL values from any pixel and automatically extract an 8-color dominant palette.',
    seoTitle: 'Color Picker from Image — HEX, RGB & Palette | Reliablz',
    seoDescription:
      'Pick exact HEX, RGB, and HSL colors from any uploaded image and auto-extract the dominant color palette with one-click CSS variables.',
    keywords: ['color picker from image', 'image eyedropper', 'extract color palette', 'hex from image'],
    steps: [
      'Upload any screenshot, brand asset, or photograph.',
      'Hover over the image to inspect live pixels and click to lock any swatch.',
      'Copy HEX, RGB, HSL, or export the auto-extracted dominant palette as CSS variables.',
    ],
    faqs: [
      {
        question: 'How is the dominant color palette generated?',
        answer: 'Pixels are sampled and quantized locally into color clusters, returning the 8 most prominent swatches in the image.',
      },
      {
        question: 'Can I copy the extracted palette straight into CSS?',
        answer: 'Yes—click Copy CSS Vars to copy a ready-to-paste :root block containing all 8 dominant HEX variables.',
      },
      {
        question: 'Are uploaded design mockups kept private?',
        answer: 'Yes. Pixel sampling happens locally via Canvas ImageData with zero server transfers.',
      },
    ],
  },
  {
    slug: 'compress-image',
    name: 'Compress Image Optimizer',
    shortTitle: 'Compress Image',
    category: 'Image Tools',
    quotaTier: 'freemium',
    kind: 'compress-image',
    badge: 'Live Savings',
    tagline: 'Shrink JPG, WebP, and PNG image weights with live quality tuning and savings metrics.',
    seoTitle: 'Compress Image Online — JPG, WebP & PNG | Reliablz Tools',
    seoDescription:
      'Compress JPG, PNG, and WebP images right in your browser with instant before/after file size savings. Zero uploads, private by default.',
    keywords: ['compress image', 'image optimizer', 'reduce image file size', 'shrink jpg'],
    steps: [
      'Drop one or more images into the optimizer.',
      'Choose target format (WebP or JPG for highest savings) and dial in the quality slider.',
      'Inspect exact KB/MB savings and download your optimized asset.',
    ],
    faqs: [
      {
        question: 'Which output format achieves the smallest file size?',
        answer:
          'WebP typically achieves the best quality-to-size ratio for modern web publishing, followed closely by JPEG at 75–85% quality.',
      },
      {
        question: 'Can I compress multiple portfolio images at once?',
        answer:
          'Yes. You can compress up to 20 images per batch and download them together in one ZIP file.',
      },
      {
        question: 'Does compression strip EXIF location data?',
        answer:
          'Yes. Re-encoding through the browser canvas naturally removes camera EXIF and GPS metadata for stronger privacy.',
      },
    ],
  },
  {
    slug: 'resize-image',
    name: 'Resize Image Dimensions',
    shortTitle: 'Resize Image',
    category: 'Image Tools',
    quotaTier: 'freemium',
    kind: 'resize-image',
    badge: 'Aspect Lock',
    tagline: 'Scale images to exact pixel dimensions, percentages, or social media presets locally.',
    seoTitle: 'Resize Image Online — Exact Pixels & Presets | Reliablz',
    seoDescription:
      'Resize PNG, JPG, and WebP images by exact pixels, percentage, or social presets directly in your browser with aspect-ratio locking.',
    keywords: ['resize image', 'image resizer', 'change image dimensions', 'pixel resizer'],
    steps: [
      'Drop your image into the studio to inspect its original pixel dimensions.',
      'Enter custom width/height (with aspect lock), scale %, or pick a ready-made preset.',
      'Click Resize Image and download the sharply resampled file.',
    ],
    faqs: [
      {
        question: 'Does aspect ratio lock prevent distortion?',
        answer:
          'Yes. When Lock Aspect Ratio is active, changing width automatically computes the proportional height (and vice versa).',
      },
      {
        question: 'What presets are included?',
        answer:
          'Quick presets include 1920×1080 Full HD, 1200×630 OpenGraph, 1080×1080 Square Social, and 800px Web Thumbnail.',
      },
      {
        question: 'Can I change file format while resizing?',
        answer:
          'Yes—you can export your resized image as PNG, JPG, or WebP in one pass.',
      },
    ],
  },
  {
    slug: 'favicon-generator',
    name: 'Favicon & App Icon Generator',
    shortTitle: 'Favicon Generator',
    category: 'Image Tools',
    quotaTier: 'freemium',
    kind: 'favicon-generator',
    badge: '16–512px ZIP',
    tagline: 'Generate 16, 32, 180, 192, and 512px PNG icons, manifest, and HTML tags in one ZIP.',
    seoTitle: 'Favicon Generator — 16/32/180/512 PNG + ZIP | Reliablz',
    seoDescription:
      'Generate a complete website favicon package (16px, 32px, 180px Apple Touch, 512px PWA) plus site.webmanifest and HTML code in your browser.',
    keywords: ['favicon generator', 'apple touch icon', 'png favicon zip', 'website icon maker'],
    steps: [
      'Upload a square logo or brand mark (PNG, SVG, JPG, or WebP).',
      'Adjust optional corner rounding or background padding and inspect all generated icon sizes.',
      'Download the complete ZIP bundle and copy the ready-to-paste HTML head snippet.',
    ],
    faqs: [
      {
        question: 'Which icon sizes are included in the ZIP?',
        answer:
          'The bundle exports favicon-16x16.png, favicon-32x32.png, apple-touch-icon.png (180×180), android-chrome-192x192.png, android-chrome-512x512.png, and site.webmanifest.',
      },
      {
        question: 'What source resolution works best?',
        answer:
          'A square image of at least 512×512 pixels (or a vector SVG) ensures crisp downscaling across every icon size.',
      },
      {
        question: 'Can I preview how the icon looks at 16×16?',
        answer:
          'Yes. Every generated size is displayed live in the preview grid so you can verify legibility at browser-tab scale.',
      },
    ],
  },

  /* =========================================================================
   * 4. QR, OCR & CODE (5 TOOLS)
   * ========================================================================= */
  {
    slug: 'qr-code-generator',
    name: 'Custom QR Code Generator',
    shortTitle: 'QR Generator',
    category: 'QR, OCR & Code',
    quotaTier: 'always_free',
    kind: 'qr-code-generator',
    badge: 'URL / WiFi / vCard',
    tagline: 'Create custom-colored URL, Wi-Fi, vCard contact, and WhatsApp QR codes with SVG and PNG export.',
    seoTitle: 'Free QR Code Generator — URL, WiFi, vCard & WhatsApp | Reliablz',
    seoDescription:
      'Generate custom-colored QR codes for URLs, Wi-Fi networks, vCard contacts, and WhatsApp chats. Download crisp SVG and PNG for free.',
    keywords: ['qr code generator', 'wifi qr code', 'vcard qr code', 'whatsapp qr generator', 'svg qr code'],
    steps: [
      'Pick a preset: URL/Text, Wi-Fi Network, vCard Contact, or WhatsApp Chat.',
      'Customize foreground/background colors, error correction level (L/M/Q/H), and quiet-zone margin.',
      'Download a print-sharp SVG vector or high-resolution PNG instantaneously.',
    ],
    faqs: [
      {
        question: 'Do Reliablz QR codes ever expire?',
        answer:
          'Never. Every QR code is statically encoded directly from your payload—there are no tracking redirects or subscription expiry timers.',
      },
      {
        question: 'How does the Wi-Fi QR code preset work?',
        answer:
          'Enter your network SSID, encryption type (WPA/WEP/Open), and password—guests simply point their phone camera at the code to join instantly.',
      },
      {
        question: 'Should I choose SVG or PNG?',
        answer:
          'Download SVG for print materials, packaging, and signage where infinite scaling matters; download PNG for slides, websites, and messaging.',
      },
    ],
  },
  {
    slug: 'qr-code-scanner',
    name: 'QR Code Scanner',
    shortTitle: 'QR Scanner',
    category: 'QR, OCR & Code',
    quotaTier: 'always_free',
    kind: 'qr-code-scanner',
    badge: 'Webcam & Image',
    tagline: 'Decode QR codes live from your webcam or by uploading/pasting (Ctrl+V) any image locally.',
    seoTitle: 'QR Code Scanner Online — Webcam & Image Reader | Reliablz',
    seoDescription:
      'Scan QR codes privately using your live webcam, an uploaded photo, or a pasted screenshot directly inside your browser.',
    keywords: ['qr code scanner', 'read qr code from image', 'webcam qr scanner', 'paste qr screenshot'],
    steps: [
      'Choose Scan from Image / Clipboard or switch to Live Webcam Scanner.',
      'Drop a QR image, press Ctrl+V to paste a screenshot, or hold a QR code in front of your camera.',
      'Copy the decoded payload or safely open verified HTTPS links in one click.',
    ],
    faqs: [
      {
        question: 'Does the webcam scanner record or upload video?',
        answer: 'Never. Camera frames are analyzed locally in browser memory via jsQR and discarded immediately when you stop the camera or leave the page.',
      },
      {
        question: 'Can I paste a screenshot directly without saving a file?',
        answer: 'Yes—press Ctrl+V (or Cmd+V on macOS) anywhere on the scanner page to decode a QR screenshot from your clipboard.',
      },
      {
        question: 'Does it safely handle suspicious links?',
        answer: 'Yes. The decoded payload is shown as plain text first so you can inspect the exact URL before choosing to open it.',
      },
    ],
  },
  {
    slug: 'barcode-generator',
    name: 'Barcode Generator',
    shortTitle: 'Barcode Generator',
    category: 'QR, OCR & Code',
    quotaTier: 'always_free',
    kind: 'barcode-generator',
    badge: 'EAN / UPC / Code128',
    tagline: 'Generate print-ready Code 128, EAN-13, UPC-A, Code 39, and ITF-14 retail & inventory barcodes.',
    seoTitle: 'Free Barcode Generator — EAN-13, UPC & Code128 | Reliablz',
    seoDescription:
      'Generate crisp retail and warehouse barcodes (Code128, EAN-13, UPC-A, Code39, ITF-14) with 2x PNG and vector SVG export in your browser.',
    keywords: ['barcode generator', 'ean 13 generator', 'upc barcode maker', 'code128 svg'],
    steps: [
      'Choose your barcode symbology (Code 128, EAN-13, UPC-A, Code 39, or ITF-14).',
      'Type your SKU, GTIN, or inventory code and tune bar width, height, and colors.',
      'Download a crisp 2× print PNG or infinite-resolution vector SVG.',
    ],
    faqs: [
      {
        question: 'Which barcode format works for general SKU and warehouse labels?',
        answer: 'Code 128 is the most compact and versatile format, encoding letters, numbers, and symbols reliably for nearly all laser and optical scanners.',
      },
      {
        question: 'Does EAN-13 validate check digits?',
        answer: 'Yes. JsBarcode validates EAN-13 and UPC-A check digits automatically and alerts you if digits do not match the standard.',
      },
      {
        question: 'Should I use SVG or PNG for thermal label printers?',
        answer: 'Vector SVG scales cleanly to any DPI label stock, while 2× PNG works cleanly in Word, Canva, or shipping label templates.',
      },
    ],
  },
  {
    slug: 'ocr-image-pdf',
    name: 'OCR — Image & Scanned PDF to Text',
    shortTitle: 'OCR to Text',
    category: 'QR, OCR & Code',
    quotaTier: 'always_free',
    kind: 'ocr-image-pdf',
    badge: 'Local WASM OCR',
    tagline: 'Extract editable text from photos, screenshots, and scanned PDFs locally in 13+ languages via Tesseract WASM.',
    seoTitle: 'Free OCR Online — Image & Scanned PDF to Text | Reliablz',
    seoDescription:
      'Convert images and scanned PDFs into selectable text locally in your browser using Tesseract OCR with multi-language support and zero uploads.',
    keywords: ['image to text', 'ocr online', 'scanned pdf to text', 'tesseract browser ocr'],
    steps: [
      'Upload a photo, screenshot, or scanned PDF document.',
      'Pick the document language (English, Arabic, Urdu, Spanish, French, Hindi, and more) and click Extract Text.',
      'Review and edit the recognized text, then copy or download as a .txt file.',
    ],
    faqs: [
      {
        question: 'How does OCR run without uploading my documents?',
        answer: 'Tesseract.js runs compiled WebAssembly inside your browser tab; only the chosen language training data is cached locally on first use.',
      },
      {
        question: 'Can it read multi-page scanned PDFs?',
        answer: 'Yes. Scanned PDF pages are rendered at high resolution locally and recognized sequentially with live progress tracking.',
      },
      {
        question: 'How can I get the highest OCR accuracy?',
        answer: 'Clear, upright, high-contrast images with matching language selection produce the cleanest text recognition.',
      },
    ],
  },
  {
    slug: 'dev-seo-utilities',
    name: 'Developer & SEO Utilities',
    shortTitle: 'Dev & SEO Suite',
    category: 'QR, OCR & Code',
    quotaTier: 'always_free',
    kind: 'dev-seo-utilities',
    badge: 'JSON / SERP / Crypto',
    tagline: 'Word counter, JSON formatter/validator, Web Crypto password generator, and Google SERP preview.',
    seoTitle: 'Dev & SEO Utilities — JSON, SERP, Passwords & Words | Reliablz',
    seoDescription:
      'All-in-one free utility suite: word counter, JSON formatter, Web Crypto password generator, and live Google SERP snippet preview.',
    keywords: ['word counter', 'json formatter', 'password generator', 'google serp preview', 'seo tools'],
    steps: [
      'Select your workspace tab: Word Counter, JSON Formatter, Password Generator, or SERP Preview.',
      'Paste text/JSON, configure password entropy, or craft your page title & meta description.',
      'Validate, format, or copy production-ready outputs locally without sending data online.',
    ],
    faqs: [
      {
        question: 'How are secure passwords generated?',
        answer:
          'Passwords are generated exclusively via the browser’s cryptographically secure Web Crypto API (crypto.getRandomValues), never Math.random.',
      },
      {
        question: 'Is my JSON payload kept private?',
        answer:
          'Yes. Formatting, minification, and syntax validation run synchronously inside your browser tab.',
      },
      {
        question: 'What character limits does the Google SERP Preview track?',
        answer:
          'It tracks optimal Google snippet ranges: up to 60 characters for page titles and up to 160 characters for meta descriptions across desktop and mobile previews.',
      },
    ],
  },

  /* =========================================================================
   * 5. EVERYDAY CALCULATORS (6 TOOLS)
   * ========================================================================= */
  {
    slug: 'calculator',
    name: 'Scientific & Margin Calculator',
    shortTitle: 'Calculator',
    category: 'Calculators',
    quotaTier: 'always_free',
    kind: 'calculator',
    badge: 'Auto Keyboard',
    tagline: 'Switch between Standard, Scientific, and Freelance Percentage/Margin modes with instant keyboard support.',
    seoTitle: 'Online Calculator — Standard, Scientific & Margin | Reliablz',
    seoDescription:
      'Free online calculator with Standard, Scientific (trig, logs, powers), and Percentage/Profit Margin calculators built for freelancers.',
    keywords: ['online calculator', 'scientific calculator', 'margin calculator', 'percentage calculator'],
    steps: [
      'Pick Standard, Scientific, or Percentage & Margin from the mode selector.',
      'Start typing immediately on desktop or mobile keyboards—or tap the tactile keypad.',
      'Copy results or review your recent calculation history tape.',
    ],
    faqs: [
      {
        question: 'Does the Scientific mode support Degrees and Radians?',
        answer:
          'Yes. Toggle between DEG and RAD anytime before computing sin, cos, or tan.',
      },
      {
        question: 'What can the Percentage & Margin tab compute?',
        answer:
          'It calculates percentage of a number, percentage increase/decrease, gross profit margin, markup percentage, and net freelance payout after platform fees.',
      },
      {
        question: 'Is keyboard input supported automatically?',
        answer:
          'Yes—numbers and operators work right away as soon as the calculator opens, with Enter to evaluate.',
      },
    ],
  },
  {
    slug: 'loan-emi-calculator',
    name: 'Loan & EMI Calculator',
    shortTitle: 'Loan / EMI Calc',
    category: 'Calculators',
    quotaTier: 'always_free',
    kind: 'loan-emi-calculator',
    badge: 'Amortization CSV',
    tagline: 'Calculate monthly loan installments, total interest cost, principal ratio, and downloadable amortization schedules.',
    seoTitle: 'Loan & EMI Calculator — Monthly Payment & Schedule | Reliablz',
    seoDescription:
      'Calculate monthly EMI payments, total interest, and full month-by-month loan amortization schedules with CSV export for free.',
    keywords: ['loan calculator', 'emi calculator', 'mortgage calculator', 'amortization schedule csv'],
    steps: [
      'Pick your currency and enter Loan Principal, Annual Interest Rate (% p.a.), and Tenure in years or months.',
      'Review your exact Monthly EMI, Total Interest, and Principal-vs-Interest breakdown bar.',
      'Inspect the month-by-month amortization schedule or export it as a CSV spreadsheet.',
    ],
    faqs: [
      {
        question: 'What formula does the EMI calculator use?',
        answer: 'It uses the standard reducing-balance amortization formula: EMI = P × r × (1 + r)^n / ((1 + r)^n − 1).',
      },
      {
        question: 'Can I calculate zero-interest installment plans?',
        answer: 'Yes. Entering 0% interest cleanly divides the principal evenly across the selected number of monthly installments.',
      },
      {
        question: 'Can I export the payment breakdown to Excel?',
        answer: 'Yes—click Export CSV above the amortization table to open the full monthly schedule in Excel or Google Sheets.',
      },
    ],
  },
  {
    slug: 'tax-gst-calculator',
    name: 'GST, VAT & Sales Tax Calculator',
    shortTitle: 'Tax / GST Calc',
    category: 'Calculators',
    quotaTier: 'always_free',
    kind: 'tax-gst-calculator',
    badge: 'Add or Extract',
    tagline: 'Add tax to net prices or reverse-extract pre-tax amounts from GST/VAT-inclusive totals in one click.',
    seoTitle: 'GST, VAT & Sales Tax Calculator — Inclusive & Exclusive | Reliablz',
    seoDescription:
      'Instantly calculate GST, VAT, or sales tax in both tax-exclusive (add tax) and tax-inclusive (extract tax) modes with half-split breakdown.',
    keywords: ['gst calculator', 'vat calculator', 'sales tax calculator', 'reverse vat calculator'],
    steps: [
      'Select Add Tax (Exclusive) or Extract Tax (Inclusive).',
      'Enter your amount and tap a quick tax rate button (5%, 10%, 15%, 17%, 18%, 20%) or enter a custom rate.',
      'Read Net Amount, Tax Amount, Gross Total, and 50/50 split instantly.',
    ],
    faqs: [
      {
        question: 'How does reverse-extracting tax from an inclusive total work?',
        answer: 'Net Price equals Gross Total divided by (1 + Tax Rate / 100), and Tax equals Gross Total minus Net Price.',
      },
      {
        question: 'Why does it show a 50/50 half split?',
        answer: 'Regions using dual GST (such as CGST + SGST) or split federal/state taxes often itemize each half separately on invoices.',
      },
      {
        question: 'Can I use custom decimal tax rates like 7.25% or 8.875%?',
        answer: 'Yes—type any decimal percentage directly into the Tax Rate input field.',
      },
    ],
  },
  {
    slug: 'date-age-calculator',
    name: 'Date Difference & Age Calculator',
    shortTitle: 'Date & Age Calc',
    category: 'Calculators',
    quotaTier: 'always_free',
    kind: 'date-age-calculator',
    badge: 'Exact Calendar',
    tagline: 'Find exact age in years/months/days, count business days between two dates, or add/subtract calendar days.',
    seoTitle: 'Date Difference & Exact Age Calculator | Reliablz Tools',
    seoDescription:
      'Calculate exact chronological age, days between dates (including business days), and future/past dates by adding or subtracting days.',
    keywords: ['age calculator', 'date difference calculator', 'business days calculator', 'add days to date'],
    steps: [
      'Switch between Age Calculator, Date Difference, or Add / Subtract Days.',
      'Select your dates using the calendar inputs.',
      'Inspect exact years, months, days, business days, and next-birthday countdowns immediately.',
    ],
    faqs: [
      {
        question: 'Does the calculator account for leap years and varying month lengths?',
        answer: 'Yes. It uses real calendar month boundaries and leap-year rules rather than rough 30-day averages.',
      },
      {
        question: 'How are business days counted?',
        answer: 'Business days count Monday through Friday weekdays between your chosen start and end dates.',
      },
      {
        question: 'Can I calculate a contract deadline 90 days from today?',
        answer: 'Yes—switch to Add / Subtract Days, enter 90, and read the exact weekday and ISO date.',
      },
    ],
  },
  {
    slug: 'bmi-calculator',
    name: 'BMI & Healthy Weight Calculator',
    shortTitle: 'BMI Calculator',
    category: 'Calculators',
    quotaTier: 'always_free',
    kind: 'bmi-calculator',
    badge: 'Metric & Imperial',
    tagline: 'Compute Body Mass Index across Metric (cm/kg) or Imperial (ft/in/lbs) with WHO categories and healthy weight range.',
    seoTitle: 'BMI Calculator — Metric & Imperial Healthy Weight | Reliablz',
    seoDescription:
      'Calculate your Body Mass Index (BMI) in Metric or Imperial units with instant WHO classification and healthy weight range.',
    keywords: ['bmi calculator', 'body mass index', 'healthy weight range', 'metric imperial bmi'],
    steps: [
      'Choose Metric (cm / kg) or Imperial (ft / in / lbs).',
      'Enter your height and weight.',
      'Review your BMI score, WHO category, visual gauge, and healthy weight range.',
    ],
    faqs: [
      {
        question: 'What is the standard healthy BMI range for adults?',
        answer: 'According to the World Health Organization (WHO), a BMI between 18.5 and 24.9 falls within the Healthy Weight category for most adults.',
      },
      {
        question: 'Does BMI measure body fat percentage directly?',
        answer: 'No. BMI is a quick height-to-weight screening metric and does not distinguish between muscle mass and body fat.',
      },
      {
        question: 'Is my health input saved anywhere?',
        answer: 'No. Everything calculates locally in browser state and clears when you close the page.',
      },
    ],
  },
  {
    slug: 'pomodoro-timer',
    name: 'Pomodoro Focus & Countdown Timer',
    shortTitle: 'Pomodoro Timer',
    category: 'Calculators',
    quotaTier: 'always_free',
    kind: 'pomodoro-timer',
    badge: 'Focus & Chime',
    tagline: 'Distraction-free 25/5/15 Pomodoro and custom countdown timer with progress tracking and gentle Web Audio chime.',
    seoTitle: 'Pomodoro Timer & Focus Countdown Online | Reliablz Tools',
    seoDescription:
      'Stay focused with a clean, distraction-free Pomodoro timer (25m Focus, 5m Short Break, 15m Long Break, Custom) and subtle audio chime.',
    keywords: ['pomodoro timer', 'focus timer', 'study countdown timer', '25 minute timer'],
    steps: [
      'Pick Focus (25m), Short Break (5m), Long Break (15m), or Custom duration.',
      'Click Start Timer and track progress cleanly on the monochrome focus display.',
      'Customize any interval duration below and toggle the subtle completion chime on or off.',
    ],
    faqs: [
      {
        question: 'Does the completion chime require external audio downloads?',
        answer: 'No. The gentle three-note harmonic chime is synthesized locally using the browser’s built-in Web Audio API.',
      },
      {
        question: 'Can I change the default 25-minute focus length?',
        answer: 'Yes—enter any duration from 1 to 180 minutes in the duration boxes below the timer.',
      },
      {
        question: 'Does it track how many focus rounds I finish?',
        answer: 'Yes. Completed focus intervals are automatically tallied below the controls during your session.',
      },
    ],
  },

  /* =========================================================================
   * 6. UTILITIES & ARCHIVE (7 TOOLS)
   * ========================================================================= */
  {
    slug: 'zip-unzip-archive',
    name: 'Browser ZIP & Unzip Archive',
    shortTitle: 'ZIP & Unzip',
    category: 'Utilities',
    quotaTier: 'always_free',
    kind: 'zip-unzip-archive',
    badge: 'Compress & Extract',
    tagline: 'Compress multiple files into a custom .zip archive or inspect and extract files from any .zip offline.',
    seoTitle: 'ZIP & Unzip Files Online — Private Browser Archive | Reliablz',
    seoDescription:
      'Create compressed .zip archives from multiple files or inspect and extract individual files from uploaded .zip bundles completely locally.',
    keywords: ['zip files online', 'unzip online', 'extract zip in browser', 'create zip archive'],
    steps: [
      'Choose Create ZIP Archive or Inspect & Unzip Archive.',
      'Drop multiple files to bundle (with custom filename and compression level) or drop a .zip to inspect its file tree.',
      'Download your compressed .zip archive or extract any individual file immediately.',
    ],
    faqs: [
      {
        question: 'Do files inside my ZIP get uploaded to a server?',
        answer: 'Never. Both DEFLATE compression and archive extraction execute locally in memory via JSZip.',
      },
      {
        question: 'Can I extract just one file from a large ZIP?',
        answer: 'Yes. Inspect & Unzip lists every file inside the archive with its own Extract button so you only download what you need.',
      },
      {
        question: 'What compression level should I choose?',
        answer: 'Level 6 balances speed and compression cleanly; pick 0 (Store) for already-compressed videos/JPGs or 9 for maximum text compression.',
      },
    ],
  },
  {
    slug: 'speech-text-studio',
    name: 'Text-to-Speech & Speech-to-Text',
    shortTitle: 'Speech & Text',
    category: 'Utilities',
    quotaTier: 'always_free',
    kind: 'speech-text-studio',
    badge: 'Web Speech API',
    tagline: 'Listen to any text aloud with adjustable speed/pitch voices, or dictate live speech into downloadable transcripts.',
    seoTitle: 'Text to Speech & Voice Dictation Studio — Free | Reliablz',
    seoDescription:
      'Convert written text into natural browser speech or dictate voice notes into clean text transcripts using the native Web Speech API.',
    keywords: ['text to speech', 'speech to text', 'voice dictation online', 'read text aloud'],
    steps: [
      'Select Text-to-Speech (Read Aloud) or Speech-to-Text (Dictation).',
      'Paste text and select a system voice/speed—or choose your spoken language and click Start Dictation.',
      'Listen immediately or copy and download your live dictated transcript as a .txt file.',
    ],
    faqs: [
      {
        question: 'Which browsers support live Speech-to-Text dictation?',
        answer: 'Chrome, Edge, and Safari support the Web Speech Recognition API natively. Text-to-Speech works across all major desktop and mobile browsers.',
      },
      {
        question: 'Are there any character limits or paid voice credits?',
        answer: 'No. Because it uses your device’s built-in Web Speech voices, reading and dictation are completely free and unlimited.',
      },
      {
        question: 'Can I adjust reading speed for proofreading?',
        answer: 'Yes—use the Speed slider from 0.5× up to 2.0× and fine-tune Pitch to match your listening preference.',
      },
    ],
  },
  {
    slug: 'invoice-generator',
    name: 'Freelance Invoice Generator',
    shortTitle: 'Invoice Generator',
    category: 'Utilities',
    quotaTier: 'always_free',
    kind: 'invoice-generator',
    badge: 'Print-to-PDF',
    tagline: 'Craft polished print-ready PDF invoices with logo, line items, tax, discounts, and multi-currency.',
    seoTitle: 'Free Invoice Generator — Print to PDF | Reliablz Tools',
    seoDescription:
      'Create polished freelance and agency invoices with custom logo, line items, tax, discounts, and instant print-to-PDF export. 100% free.',
    keywords: ['invoice generator', 'free freelance invoice', 'pdf invoice maker', 'print invoice'],
    steps: [
      'Enter your business details, optional circular/rectangular logo, and client billing information.',
      'Add line items with quantities and unit rates, plus tax percentage, discount, and currency.',
      'Click Print / Save as PDF to export a crisp, distraction-free PDF invoice.',
    ],
    faqs: [
      {
        question: 'Is the Invoice Generator completely free with no watermarks?',
        answer:
          'Yes. Invoice Generator is an always-free Reliablz utility with unlimited exports and zero watermarks.',
      },
      {
        question: 'Is my client or billing data stored anywhere?',
        answer:
          'No. Everything stays inside your browser session and prints directly through your browser’s native Save as PDF engine.',
      },
      {
        question: 'Which currencies are supported?',
        answer:
          'USD, EUR, GBP, CAD, AUD, PKR, INR, AED, and JPY are built in with properly formatted currency symbols.',
      },
    ],
  },
  {
    slug: 'currency-converter',
    name: 'Live Currency Converter',
    shortTitle: 'Currency Converter',
    category: 'Utilities',
    quotaTier: 'always_free',
    kind: 'currency-converter',
    badge: '155+ Currencies',
    tagline: 'Convert every country’s currency with live Google-synced exchange rates and resilient offline fallback tables.',
    seoTitle: 'Currency Converter — Live World Exchange Rates | Reliablz',
    seoDescription:
      'Convert USD, EUR, GBP, AED, PKR, INR, and 155+ global currencies using live exchange rates with instant offline fallback.',
    keywords: ['currency converter', 'exchange rate calculator', 'usd to pkr', 'usd to eur', 'world currencies'],
    steps: [
      'Type any amount in the source currency field.',
      'Select your source and target currencies—or tap Swap to reverse instantly.',
      'Review the exact mid-market conversion and quick-reference rate grid.',
    ],
    faqs: [
      {
        question: 'Where do the exchange rates come from?',
        answer:
          'Rates are fetched live through our backend currency endpoint synced with Google Finance and global mid-market feeds, with curated fallback rates automatically active offline.',
      },
      {
        question: 'Are all world currencies listed?',
        answer:
          'Yes. Over 155 official ISO 4217 national currencies are searchable and ready to convert.',
      },
      {
        question: 'Can I compare multiple currencies at once?',
        answer:
          'Yes. Below the main converter, a multi-currency reference table calculates your entered amount across major global currencies simultaneously.',
      },
    ],
  },
  {
    slug: 'unit-converter',
    name: 'Precision Unit Converter',
    shortTitle: 'Unit Converter',
    category: 'Utilities',
    quotaTier: 'always_free',
    kind: 'unit-converter',
    badge: '6 Categories',
    tagline: 'Convert length, weight, temperature, speed, area, and digital storage instantaneously.',
    seoTitle: 'Unit Converter — Length, Weight, Temp & Storage | Reliablz',
    seoDescription:
      'Fast, accurate online unit converter for length, weight, temperature, speed, area, and digital storage. Free and works offline.',
    keywords: ['unit converter', 'length converter', 'temperature converter', 'storage converter'],
    steps: [
      'Choose a measurement category: Length, Weight, Temperature, Speed, Area, or Storage.',
      'Enter your value and select From and To units.',
      'Copy the converted figure or scan the full equivalent-values table below.',
    ],
    faqs: [
      {
        question: 'Does the temperature converter handle Celsius, Fahrenheit, and Kelvin?',
        answer:
          'Yes. Exact linear offsets are applied for °C, °F, and K conversions with high decimal precision.',
      },
      {
        question: 'Are storage units based on binary (1024) or decimal (1000)?',
        answer:
          'Storage conversions use standard computing binary multiples (1 KB = 1,024 B, 1 MB = 1,024 KB, up to TB) matching OS file-size reporting.',
      },
      {
        question: 'Is there any usage limit?',
        answer:
          'None at all. Unit Converter is always free and works completely offline once loaded.',
      },
    ],
  },
  {
    slug: 'pixels-to-cm',
    name: 'Pixels to CM / Print Converter',
    shortTitle: 'Pixels to CM',
    category: 'Utilities',
    quotaTier: 'always_free',
    kind: 'pixels-to-cm',
    badge: '72–300 DPI',
    tagline: 'Translate PX ↔ CM, MM, IN, PT, and REM accurately across 72, 96, 150, and 300 DPI.',
    seoTitle: 'Pixels to CM Converter — PX to MM, IN, PT & REM | Reliablz',
    seoDescription:
      'Convert pixels to centimeters, millimeters, inches, points, and CSS REM at 72, 96, 150, or 300 DPI. Built for designers and print prep.',
    keywords: ['pixels to cm', 'px to cm', 'px to inches', 'dpi converter', 'px to rem'],
    steps: [
      'Choose your DPI preset (72, 96, 150, or 300 DPI) and optional base font size for REM.',
      'Enter a value in PX, CM, MM, IN, PT, or REM.',
      'Every other unit updates simultaneously with tabular precision.',
    ],
    faqs: [
      {
        question: 'Which DPI should I pick for print vs web?',
        answer:
          'Use 96 DPI for standard CSS and web screens, 72 DPI for legacy point-to-pixel layouts, and 300 DPI for commercial print deliverables.',
      },
      {
        question: 'How is REM calculated from pixels?',
        answer:
          'REM equals pixels divided by the root HTML font size (default 16px, customizable in the toolbar).',
      },
      {
        question: 'How many pixels equal 1 centimeter at 300 DPI?',
        answer:
          'At 300 DPI, 1 cm equals approximately 118.11 pixels (300 ÷ 2.54).',
      },
    ],
  },
  {
    slug: 'color-contrast-converter',
    name: 'Color, Contrast & Gradient Lab',
    shortTitle: 'Color & Contrast',
    category: 'Utilities',
    quotaTier: 'always_free',
    kind: 'color-contrast-converter',
    badge: 'WCAG AA/AAA',
    tagline: 'Convert HEX/RGB/HSL/CMYK, verify WCAG AA/AAA contrast ratios, and build CSS gradients.',
    seoTitle: 'Color Converter, WCAG Contrast & CSS Gradient | Reliablz',
    seoDescription:
      'Convert HEX, RGB, HSL, and CMYK colors, check WCAG 2.1 AA/AAA text contrast ratios, and generate production CSS gradients in one free tool.',
    keywords: ['color converter', 'wcag contrast checker', 'hex to rgb hsl cmyk', 'css gradient generator'],
    steps: [
      'Pick or paste any HEX color to view synchronized RGB, HSL, and CMYK values.',
      'Test foreground and background pairings against WCAG AA and AAA accessibility thresholds.',
      'Compose multi-angle linear or radial CSS gradients and copy clean CSS in one click.',
    ],
    faqs: [
      {
        question: 'What contrast ratio is required for WCAG AA compliance?',
        answer:
          'WCAG 2.1 Level AA requires at least 4.5:1 for normal body text and 3.0:1 for large text (18pt+ or 14pt+ bold) and UI controls.',
      },
      {
        question: 'Are CMYK conversions suitable for print estimates?',
        answer:
          'The mathematical RGB-to-CMYK values provide an accurate digital starting reference; always confirm final press colors against your printer’s ICC profile.',
      },
      {
        question: 'Can I copy the CSS gradient code directly?',
        answer:
          'Yes—every color stop and angle update refreshes the live CSS snippet with a one-click Copy CSS button.',
      },
    ],
  },
];

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return TOOLS_CATALOG.find((tool) => tool.slug === slug);
}

export function getRelatedTools(tool: ToolDefinition, limit = 4): ToolDefinition[] {
  const sameCategory = TOOLS_CATALOG.filter(
    (item) => item.category === tool.category && item.slug !== tool.slug
  );
  const others = TOOLS_CATALOG.filter(
    (item) => item.category !== tool.category && item.slug !== tool.slug
  );
  return [...sameCategory, ...others].slice(0, limit);
}

export const HUB_FAQS: ToolFaq[] = [
  {
    question: 'Do my images, PDFs, or scans ever leave my device?',
    answer:
      'No. Every converter, compressor, PDF processor, OCR engine, AI background remover, and utility in Reliablz Tools runs inside your local browser memory. No files are ever uploaded to a server.',
  },
  {
    question: 'Are there any daily usage limits or paywalls?',
    answer:
      'No. All 43 tools are completely free and unrestricted—including multi-file batch conversions, ZIP exports, OCR, PDF signing/encryption, and every calculator and utility with no signup required.',
  },
  {
    question: 'What happens if I accidentally refresh the page before downloading?',
    answer:
      'Converted outputs are automatically saved locally in your browser cache for 15 minutes. If you refresh or return to the tool within 15 minutes, your files remain ready to download in the Saved Downloads tray.',
  },
  {
    question: 'How are global currency exchange rates updated?',
    answer:
      'Our backend currency endpoint continuously fetches current global exchange rates from Google Finance and international rate feeds, covering 155+ official ISO 4217 national currencies with resilient caching.',
  },
];
