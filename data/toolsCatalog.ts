export type ToolCategory =
  | 'Image Converters'
  | 'PDF Suite'
  | 'Image Studio'
  | 'Free Utilities';

export type QuotaTier = 'freemium' | 'always_free';

export type ToolKind =
  | 'jpg-to-png'
  | 'png-to-jpg'
  | 'webp-converter'
  | 'gif-converter'
  | 'svg-converter'
  | 'image-to-pdf'
  | 'pdf-to-image'
  | 'merge-pdf'
  | 'split-pdf'
  | 'compress-pdf'
  | 'compress-image'
  | 'resize-image'
  | 'favicon-generator'
  | 'invoice-generator'
  | 'currency-converter'
  | 'unit-converter'
  | 'pixels-to-cm'
  | 'calculator'
  | 'qr-code-generator'
  | 'color-contrast-converter'
  | 'dev-seo-utilities';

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

export const TOOL_CATEGORIES: {
  id: ToolCategory;
  title: string;
  subtitle: string;
}[] = [
  {
    id: 'Image Converters',
    title: 'Image Converters',
    subtitle: 'Instant client-side format conversions across JPG, PNG, WebP, GIF, and SVG.',
  },
  {
    id: 'PDF Suite',
    title: 'PDF Suite',
    subtitle: 'Merge, split, compress, and convert PDF documents without uploading a single byte.',
  },
  {
    id: 'Image Studio',
    title: 'Image Studio',
    subtitle: 'Precision compression, pixel-accurate resizing, and complete favicon bundles.',
  },
  {
    id: 'Free Utilities',
    title: 'Free Utilities',
    subtitle: 'Always-free daily calculators, invoicing, color systems, QR codes, and SEO tools.',
  },
];

export const TOOLS_CATALOG: ToolDefinition[] = [
  // 1. IMAGE CONVERTERS (Freemium)
  {
    slug: 'jpg-to-png',
    name: 'JPG to PNG Converter',
    shortTitle: 'JPG to PNG',
    category: 'Image Converters',
    quotaTier: 'freemium',
    kind: 'jpg-to-png',
    badge: 'Lossless PNG',
    tagline: 'Convert JPEG photos into crisp lossless PNG images locally in your browser.',
    seoTitle: 'JPG to PNG Converter Online — Private & Free | Reliablzz',
    seoDescription:
      'Convert JPG images to lossless PNG instantly in your browser. Zero uploads, full privacy, and batch ZIP export for Pro users.',
    keywords: ['jpg to png', 'jpeg to png converter', 'browser image converter', 'lossless png'],
    steps: [
      'Drop one JPG/JPEG file (or up to 20 files with Pro) into the upload zone.',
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
          'Free accounts include 3 single-file sessions per day (up to 5 MB). Reliablzz Tools Pro unlocks unlimited batch conversions of up to 20 files (100 MB each) exported as a ZIP.',
      },
    ],
  },
  {
    slug: 'png-to-jpg',
    name: 'PNG to JPG Converter',
    shortTitle: 'PNG to JPG',
    category: 'Image Converters',
    quotaTier: 'freemium',
    kind: 'png-to-jpg',
    badge: 'Custom Matte',
    tagline: 'Turn heavy PNGs into lightweight JPGs with adjustable quality and custom background fill.',
    seoTitle: 'PNG to JPG Converter — Fast & Private | Reliablzz Tools',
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
          'Because JPG does not support transparency, Reliablzz Tools lets you select any custom matte color (defaulting to crisp white) to fill transparent regions cleanly.',
      },
      {
        question: 'What JPEG quality setting should I pick?',
        answer:
          'A quality setting between 82% and 90% typically delivers dramatic file-size savings while keeping photographic detail sharp.',
      },
      {
        question: 'Is there a file size limit?',
        answer:
          'Free users can convert files up to 5 MB (3 sessions/day). Pro removes daily limits and increases the maximum file size to 100 MB.',
      },
    ],
  },
  {
    slug: 'webp-converter',
    name: 'WebP Image Converter',
    shortTitle: 'WebP Converter',
    category: 'Image Converters',
    quotaTier: 'freemium',
    kind: 'webp-converter',
    badge: 'PNG / JPG / WebP',
    tagline: 'Convert PNG, JPG, and WebP images seamlessly in any direction with quality control.',
    seoTitle: 'WebP Converter — PNG, JPG & WebP Online | Reliablzz',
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
    category: 'Image Converters',
    quotaTier: 'freemium',
    kind: 'gif-converter',
    badge: 'GIF ↔ PNG/JPG',
    tagline: 'Encode PNG, JPG, or WebP into GIF—or extract crisp PNG/JPG/WebP frames from GIFs.',
    seoTitle: 'GIF Converter — PNG, JPG & WebP to GIF | Reliablzz Tools',
    seoDescription:
      'Convert PNG, JPG, and WebP images to GIF or turn GIF files into PNG, JPG, or WebP completely in-browser with zero file uploads.',
    keywords: ['gif converter', 'png to gif', 'jpg to gif', 'gif to png', 'gif to jpg'],
    steps: [
      'Select your conversion mode: Image to GIF or GIF to PNG/JPG/WebP.',
      'Drop your file (or multiple images in Pro mode to build an animated GIF sequence).',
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
          'Yes—Pro members can drop up to 20 images at once, set the frame delay in milliseconds, and export a smooth animated GIF.',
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
    category: 'Image Converters',
    quotaTier: 'freemium',
    kind: 'svg-converter',
    badge: '1× – 4× Retina',
    tagline: 'Rasterize vector SVG artwork into crisp 1×, 2×, 3×, or 4× PNG, JPG, or WebP assets.',
    seoTitle: 'SVG Converter — SVG to PNG, JPG & WebP (1x–4x) | Reliablzz',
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

  // 2. PDF SUITE (Freemium)
  {
    slug: 'image-to-pdf',
    name: 'Image to PDF Converter',
    shortTitle: 'Image to PDF',
    category: 'PDF Suite',
    quotaTier: 'freemium',
    kind: 'image-to-pdf',
    badge: 'A4 / Letter / Fit',
    tagline: 'Package JPG, PNG, or WebP visuals into clean, print-ready PDF documents in-browser.',
    seoTitle: 'Image to PDF Converter — Private Browser Tool | Reliablzz',
    seoDescription:
      'Convert JPG, PNG, and WebP images into a clean PDF document in your browser. Choose A4, Letter, or Fit-to-Image sizing with zero uploads.',
    keywords: ['image to pdf', 'jpg to pdf', 'png to pdf', 'convert photos to pdf'],
    steps: [
      'Drop your image (or up to 20 images in Pro to create a multi-page PDF).',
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
          'Yes—with Pro you can drop up to 20 images, reorder pages, and export one consolidated PDF file.',
      },
    ],
  },
  {
    slug: 'pdf-to-image',
    name: 'PDF to Image Converter',
    shortTitle: 'PDF to Image',
    category: 'PDF Suite',
    quotaTier: 'freemium',
    kind: 'pdf-to-image',
    badge: 'High-DPI PNG/JPG',
    tagline: 'Render every page of a PDF document into sharp PNG or JPG images completely locally.',
    seoTitle: 'PDF to Image Converter — PDF to PNG & JPG | Reliablzz',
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
    category: 'PDF Suite',
    quotaTier: 'freemium',
    kind: 'merge-pdf',
    badge: 'Reorder Pages',
    tagline: 'Combine multiple PDF contracts, briefs, or invoices into one ordered file privately.',
    seoTitle: 'Merge PDF Online — Private Client-Side Combiner | Reliablzz',
    seoDescription:
      'Combine and reorder multiple PDF files into a single document directly in your browser. Zero uploads, instant download.',
    keywords: ['merge pdf', 'combine pdf files', 'join pdf online', 'private pdf merger'],
    steps: [
      'Add two PDF files on Free (or up to 20 PDFs on Pro).',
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
          'Free users can merge 2 PDFs per session (up to 5 MB each, 3 sessions/day). Pro unlocks up to 20 PDFs per merge up to 100 MB each.',
      },
      {
        question: 'Can I merge password-protected PDFs?',
        answer:
          'Encrypted PDFs must be unlocked before merging so the browser can read and copy their page structures.',
      },
    ],
  },
  {
    slug: 'split-pdf',
    name: 'Split & Extract PDF Pages',
    shortTitle: 'Split PDF',
    category: 'PDF Suite',
    quotaTier: 'freemium',
    kind: 'split-pdf',
    badge: 'Ranges or All',
    tagline: 'Extract specific page ranges or burst every page into individual PDFs inside a ZIP.',
    seoTitle: 'Split PDF Online — Extract Pages Privately | Reliablzz',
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
    category: 'PDF Suite',
    quotaTier: 'freemium',
    kind: 'compress-pdf',
    badge: 'Smart Optimize',
    tagline: 'Strip redundant metadata and optimize PDF structure—or downscale heavy scanned pages.',
    seoTitle: 'Compress PDF Online — Reduce Size Privately | Reliablzz',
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

  // 3. IMAGE STUDIO (Freemium)
  {
    slug: 'compress-image',
    name: 'Compress Image Optimizer',
    shortTitle: 'Compress Image',
    category: 'Image Studio',
    quotaTier: 'freemium',
    kind: 'compress-image',
    badge: 'Live Savings',
    tagline: 'Shrink JPG, WebP, and PNG image weights with live quality tuning and savings metrics.',
    seoTitle: 'Compress Image Online — JPG, WebP & PNG | Reliablzz Tools',
    seoDescription:
      'Compress JPG, PNG, and WebP images right in your browser with instant before/after file size savings. Zero uploads, private by default.',
    keywords: ['compress image', 'image optimizer', 'reduce image file size', 'shrink jpg'],
    steps: [
      'Drop your image (or up to 20 images in Pro) into the optimizer.',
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
          'Yes. Upgrade to Pro to compress up to 20 images per batch and download them together in one ZIP file.',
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
    category: 'Image Studio',
    quotaTier: 'freemium',
    kind: 'resize-image',
    badge: 'Aspect Lock',
    tagline: 'Scale images to exact pixel dimensions, percentages, or social media presets locally.',
    seoTitle: 'Resize Image Online — Exact Pixels & Presets | Reliablzz',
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
    category: 'Image Studio',
    quotaTier: 'freemium',
    kind: 'favicon-generator',
    badge: '16–512px ZIP',
    tagline: 'Generate 16, 32, 180, 192, and 512px PNG icons, manifest, and HTML tags in one ZIP.',
    seoTitle: 'Favicon Generator — 16/32/180/512 PNG + ZIP | Reliablzz',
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

  // 4. FREE UTILITIES (Always Free — Unlimited)
  {
    slug: 'invoice-generator',
    name: 'Freelance Invoice Generator',
    shortTitle: 'Invoice Generator',
    category: 'Free Utilities',
    quotaTier: 'always_free',
    kind: 'invoice-generator',
    badge: 'Always Free',
    tagline: 'Craft neoclassical print-ready PDF invoices with logo, tax, discounts, and multi-currency.',
    seoTitle: 'Free Invoice Generator — Print to PDF | Reliablzz Tools',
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
          'Yes. Invoice Generator is an always-free Reliablzz utility with unlimited exports and zero watermarks.',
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
    category: 'Free Utilities',
    quotaTier: 'always_free',
    kind: 'currency-converter',
    badge: 'Always Free',
    tagline: 'Convert global currencies with live exchange rates and resilient offline fallback tables.',
    seoTitle: 'Currency Converter — Live Exchange Rates | Reliablzz',
    seoDescription:
      'Convert USD, EUR, GBP, AED, PKR, INR, and 25+ global currencies using live exchange rates with instant offline fallback.',
    keywords: ['currency converter', 'exchange rate calculator', 'usd to eur', 'freelance currency'],
    steps: [
      'Type any amount in the source currency field.',
      'Select your source and target currencies—or tap Swap to reverse instantly.',
      'Review the exact mid-market conversion and quick-reference rate grid.',
    ],
    faqs: [
      {
        question: 'Where do the exchange rates come from?',
        answer:
          'Rates are fetched live from the Open Exchange Rates public endpoint, with curated fallback reference rates automatically activated if you are offline.',
      },
      {
        question: 'Does the Currency Converter count against my daily quota?',
        answer:
          'No. All tools under Free Utilities are permanently unlimited for every visitor.',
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
    category: 'Free Utilities',
    quotaTier: 'always_free',
    kind: 'unit-converter',
    badge: 'Always Free',
    tagline: 'Convert length, weight, temperature, speed, area, and digital storage instantaneously.',
    seoTitle: 'Unit Converter — Length, Weight, Temp & Storage | Reliablzz',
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
    category: 'Free Utilities',
    quotaTier: 'always_free',
    kind: 'pixels-to-cm',
    badge: 'Always Free',
    tagline: 'Translate PX ↔ CM, MM, IN, PT, and REM accurately across 72, 96, 150, and 300 DPI.',
    seoTitle: 'Pixels to CM Converter — PX to MM, IN, PT & REM | Reliablzz',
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
    slug: 'calculator',
    name: 'Scientific & Margin Calculator',
    shortTitle: 'Calculator',
    category: 'Free Utilities',
    quotaTier: 'always_free',
    kind: 'calculator',
    badge: 'Always Free',
    tagline: 'Switch seamlessly between Standard, Scientific, and Freelance Percentage/Margin modes.',
    seoTitle: 'Online Calculator — Standard, Scientific & Margin | Reliablzz',
    seoDescription:
      'Free online calculator with Standard, Scientific (trig, logs, powers), and Percentage/Profit Margin calculators built for freelancers.',
    keywords: ['online calculator', 'scientific calculator', 'margin calculator', 'percentage calculator'],
    steps: [
      'Pick Standard, Scientific, or Percentage & Margin from the mode selector.',
      'Use keypad buttons or keyboard input to evaluate expressions safely.',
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
        question: 'Is keyboard input supported?',
        answer:
          'Yes—type numbers and operators directly in Standard and Scientific modes, and press Enter to evaluate.',
      },
    ],
  },
  {
    slug: 'qr-code-generator',
    name: 'Custom QR Code Generator',
    shortTitle: 'QR Generator',
    category: 'Free Utilities',
    quotaTier: 'always_free',
    kind: 'qr-code-generator',
    badge: 'Always Free',
    tagline: 'Design scannable custom-colored QR codes with crisp vector SVG and high-res PNG export.',
    seoTitle: 'Free QR Code Generator — Custom Colors, SVG & PNG | Reliablzz',
    seoDescription:
      'Generate custom-colored QR codes for URLs, Wi-Fi, email, or business cards. Download lossless SVG and high-resolution PNG for free.',
    keywords: ['qr code generator', 'svg qr code', 'png qr code', 'custom color qr maker'],
    steps: [
      'Enter any URL, text, email address, or Wi-Fi string.',
      'Customize foreground/background colors, error correction level (L/M/Q/H), and quiet-zone margin.',
      'Download a print-sharp SVG vector or high-resolution PNG instantaneously.',
    ],
    faqs: [
      {
        question: 'Do Reliablzz QR codes ever expire?',
        answer:
          'Never. Every QR code is statically encoded directly from your text or URL—there are no tracking redirects or subscription expiry timers.',
      },
      {
        question: 'Should I choose SVG or PNG?',
        answer:
          'Download SVG for print materials, packaging, and signage where infinite scaling matters; download PNG for slides, websites, and messaging.',
      },
      {
        question: 'Why does foreground/background contrast matter?',
        answer:
          'Phone cameras scan fastest when the foreground modules are significantly darker than the background surface.',
      },
    ],
  },
  {
    slug: 'color-contrast-converter',
    name: 'Color, Contrast & Gradient Lab',
    shortTitle: 'Color & Contrast',
    category: 'Free Utilities',
    quotaTier: 'always_free',
    kind: 'color-contrast-converter',
    badge: 'Always Free',
    tagline: 'Convert HEX/RGB/HSL/CMYK, verify WCAG AA/AAA contrast ratios, and build CSS gradients.',
    seoTitle: 'Color Converter, WCAG Contrast & CSS Gradient | Reliablzz',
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
  {
    slug: 'dev-seo-utilities',
    name: 'Developer & SEO Utilities',
    shortTitle: 'Dev & SEO Suite',
    category: 'Free Utilities',
    quotaTier: 'always_free',
    kind: 'dev-seo-utilities',
    badge: 'Always Free',
    tagline: 'Word counter, JSON formatter/validator, Web Crypto password generator, and Google SERP preview.',
    seoTitle: 'Dev & SEO Utilities — JSON, SERP, Passwords & Words | Reliablzz',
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
    question: 'Do my images or PDFs ever leave my device?',
    answer:
      'No. Every converter, compressor, PDF processor, and utility in Reliablzz Tools runs entirely inside your local browser memory using HTML5 Canvas, pdf-lib, PDF.js, gifenc, and Web Crypto. No files are ever uploaded to a server.',
  },
  {
    question: 'How does the daily Free quota work?',
    answer:
      'Freemium file tools (Image Converters, PDF Suite, and Image Studio) include 3 free sessions per day, up to 5 MB per file (1 file per session; 2 PDFs for Merge PDF). A session is only counted when a conversion succeeds, and resets daily at midnight local time.',
  },
  {
    question: 'Which tools are always free with zero limits?',
    answer:
      'All 8 tools in Free Utilities—Invoice Generator, Currency Converter, Unit Converter, Pixels to CM, Scientific & Margin Calculator, QR Code Generator, Color & WCAG Contrast Lab, and Dev & SEO Utilities—are permanently unlimited.',
  },
  {
    question: 'What does Reliablzz Tools Pro unlock?',
    answer:
      'Pro removes daily session caps completely, raises maximum file size from 5 MB to 100 MB, and enables batch processing of up to 20 files at once with instant ZIP export.',
  },
];

