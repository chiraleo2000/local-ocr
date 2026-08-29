// Fully local, open-source OCR engine.
// - PDFs are rendered to canvas with pdf.js, then OCR'd page by page.
// - Images are OCR'd directly.
// - Uses Tesseract.js (no API key, no server). Runs entirely in the browser.
//
// Output is mapped into the app's existing DoclingDocument shape so every
// downstream view (visual layout, structure tree, tables, DOCX export) works
// unchanged.

import { createWorker, PSM } from 'tesseract.js';
import * as pdfjsLib from 'pdfjs-dist';
// Vite resolves this to a hashed asset URL that also works under a base path.
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type {
  DoclingDocument,
  DoclingElement,
  DoclingTable,
  ElementType,
  BoundingBox,
} from '../types';
import { detectLayoutRegions, type WordBox, type DetectedRegion } from './layoutDetection';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export interface OcrProgress {
  stage: 'loading' | 'rendering' | 'recognizing' | 'detecting' | 'assembling' | 'done';
  message: string;
  page: number;
  totalPages: number;
  /** 0..1 progress within the current recognizing pass */
  pageProgress: number;
  /** 0..1 overall progress across all pages */
  overall: number;
  /** Rendered page thumbnails (data URLs), populated as pages become available. */
  thumbnails?: string[];
  /** Running tally of detected regions, for a live, visual summary. */
  found?: { tables: number; figures: number; words: number };
}

type ProgressCallback = (p: OcrProgress) => void;

interface RenderedPage {
  dataUrl: string;
  width: number;
  height: number;
  imageData: ImageData;
}

// A single OCR line coming back from Tesseract, normalized to 0..1000 bbox.
interface OcrLine {
  text: string;
  bbox: BoundingBox;
  heightPx: number;
  confidence: number;
  page: number;
}

const PDF_RENDER_SCALE = 2.0; // higher = sharper OCR, slower
const MAX_PDF_PAGES = 20;

function clamp1000(n: number): number {
  return Math.max(0, Math.min(1000, Math.round(n)));
}

/** Render every page of a PDF to a PNG data URL using pdf.js. */
async function renderPdfToImages(
  data: ArrayBuffer,
  onProgress: ProgressCallback,
): Promise<RenderedPage[]> {
  const pdf = await pdfjsLib.getDocument({ data }).promise;
  const total = Math.min(pdf.numPages, MAX_PDF_PAGES);
  const pages: RenderedPage[] = [];

  for (let i = 1; i <= total; i++) {
    onProgress({
      stage: 'rendering',
      message: `Rendering page ${i} of ${total}`,
      page: i,
      totalPages: total,
      pageProgress: 0,
      overall: ((i - 1) / total) * 0.3, // rendering is ~first 30% of work
      thumbnails: pages.map((pg) => pg.dataUrl),
    });

    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale: PDF_RENDER_SCALE });
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not get 2D canvas context for PDF render');

    await page.render({ canvas, canvasContext: ctx, viewport } as any).promise;
    pages.push({
      dataUrl: canvas.toDataURL('image/png'),
      width: canvas.width,
      height: canvas.height,
      imageData: ctx.getImageData(0, 0, canvas.width, canvas.height),
    });
  }

  return pages;
}

/** Load an image file into a RenderedPage (data URL + intrinsic size + pixels). */
function loadImageAsPage(dataUrl: string): Promise<RenderedPage> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Could not get 2D canvas context for image'));
        return;
      }
      ctx.drawImage(img, 0, 0);
      resolve({
        dataUrl,
        width: img.naturalWidth,
        height: img.naturalHeight,
        imageData: ctx.getImageData(0, 0, canvas.width, canvas.height),
      });
    };
    img.onerror = () => reject(new Error('Failed to load image for OCR'));
    img.src = dataUrl;
  });
}

/**
 * Classify a line into a document element type using simple, transparent
 * heuristics based on relative text height and content. This is intentionally
 * lightweight (no ML) so it is fast and predictable.
 */
function classifyLine(
  line: OcrLine,
  medianHeight: number,
): { type: ElementType; level?: number; label: string } {
  const t = line.text.trim();
  const ratio = medianHeight > 0 ? line.heightPx / medianHeight : 1;
  const words = t.split(/\s+/).filter(Boolean).length;
  const isShort = words <= 12;

  // Large text + short line => heading/title.
  if (ratio >= 1.8 && isShort) return { type: 'title', level: 1, label: 'title' };
  if (ratio >= 1.4 && isShort) return { type: 'heading', level: 2, label: 'section_heading' };
  if (ratio >= 1.2 && isShort) return { type: 'heading', level: 3, label: 'sub_heading' };

  // key: value pattern
  if (/^[\w .()/-]{2,40}:\s+.+/.test(t) && words <= 14) {
    return { type: 'key_value', label: 'key_value_item' };
  }

  // bullet / numbered list
  if (/^(\u2022|\*|-|\d+[.)])\s+/.test(t)) {
    return { type: 'list_item', label: 'list_item' };
  }

  return { type: 'paragraph', label: 'paragraph_body' };
}

function buildMarkdown(elements: DoclingElement[]): string {
  // Preserve reading order roughly by page then vertical position.
  const ordered = [...elements].sort((a, b) => {
    if (a.page !== b.page) return a.page - b.page;
    return a.bbox.ymin - b.bbox.ymin;
  });

  const lines: string[] = [];
  for (const el of ordered) {
    switch (el.type) {
      case 'table':
        if (el.tableData?.markdown) {
          lines.push(el.tableData.markdown, '');
        }
        continue;
      case 'image':
        lines.push(`> ${el.label === 'diagram' ? 'Diagram / chart' : 'Image / figure'} detected`, '');
        continue;
    }

    const text = (el.text || '').trim();
    if (!text) continue;
    switch (el.type) {
      case 'title':
        lines.push(`# ${text}`);
        break;
      case 'heading':
        lines.push(`${'#'.repeat(Math.min(6, (el.level || 2)))} ${text}`);
        break;
      case 'list_item':
        lines.push(`- ${text.replace(/^(\u2022|\*|-|\d+[.)])\s+/, '')}`);
        break;
      case 'key_value':
        lines.push(`**${text}**`);
        break;
      default:
        lines.push(text);
    }
    lines.push('');
  }
  return lines.join('\n').trim();
}

export interface OcrOptions {
  /** Tesseract language string, e.g. 'tha+eng', 'eng', 'tha'. Defaults to 'tha+eng'. */
  languages?: string;
}

/** Run the full local OCR pipeline on a file and return a DoclingDocument. */
export async function parseDocumentLocally(
  file: File,
  onProgress: ProgressCallback = () => {},
  options: OcrOptions = {},
): Promise<DoclingDocument> {
  const startTime = Date.now();
  const languages = options.languages || 'tha+eng';
  const isPdf =
    file.type === 'application/pdf' || /\.pdf$/i.test(file.name);

  onProgress({
    stage: 'loading',
    message: 'Preparing document',
    page: 0,
    totalPages: 1,
    pageProgress: 0,
    overall: 0.02,
  });

  // 1) Turn the file into one or more page images.
  let pages: RenderedPage[];
  if (isPdf) {
    const buf = await file.arrayBuffer();
    pages = await renderPdfToImages(buf, onProgress);
  } else {
    const dataUrl = await fileToDataUrl(file);
    pages = [await loadImageAsPage(dataUrl)];
  }

  if (pages.length === 0) {
    throw new Error('No pages could be rendered from this document.');
  }

  // 2) OCR each page with Tesseract using the requested language(s).
  onProgress({
    stage: 'loading',
    message: `Loading OCR models (${languages})`,
    page: 0,
    totalPages: pages.length,
    pageProgress: 0,
    overall: 0.28,
  });
  const worker = await createWorker(languages.split('+'));
  // PSM.AUTO handles mixed text + layout well across scripts.
  await worker.setParameters({ tessedit_pageseg_mode: PSM.AUTO });

  const allLines: OcrLine[] = [];
  const detectedRegions: DetectedRegion[] = [];
  try {
    for (let p = 0; p < pages.length; p++) {
      const pageNum = p + 1;
      const { dataUrl, width, height, imageData } = pages[p];

      onProgress({
        stage: 'recognizing',
        message: `Reading page ${pageNum} of ${pages.length}`,
        page: pageNum,
        totalPages: pages.length,
        pageProgress: 0,
        overall: 0.3 + (p / pages.length) * 0.5,
        thumbnails: pages.map((pg) => pg.dataUrl),
        found: {
          words: allLines.reduce((s, l) => s + l.text.split(/\s+/).filter(Boolean).length, 0),
          tables: detectedRegions.filter((r) => r.kind === 'table').length,
          figures: detectedRegions.filter((r) => r.kind !== 'table').length,
        },
      });

      const { data } = await worker.recognize(dataUrl);
      const tLines = (data as any).lines || [];
      const tWords = (data as any).words || [];

      for (const ln of tLines) {
        const text = (ln.text || '').replace(/\n/g, ' ').trim();
        if (!text) continue;
        const b = ln.bbox || { x0: 0, y0: 0, x1: width, y1: height };
        allLines.push({
          text,
          heightPx: Math.max(1, b.y1 - b.y0),
          confidence: typeof ln.confidence === 'number' ? ln.confidence / 100 : 0.7,
          page: pageNum,
          bbox: {
            xmin: clamp1000((b.x0 / width) * 1000),
            ymin: clamp1000((b.y0 / height) * 1000),
            xmax: clamp1000((b.x1 / width) * 1000),
            ymax: clamp1000((b.y1 / height) * 1000),
          },
        });
      }

      // Collect word boxes (pixel space) for table + figure detection.
      const wordBoxes: WordBox[] = [];
      for (const w of tWords) {
        const wt = (w.text || '').trim();
        const b = w.bbox;
        if (!wt || !b) continue;
        wordBoxes.push({
          text: wt,
          x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1,
          confidence: typeof w.confidence === 'number' ? w.confidence / 100 : 0.7,
        });
      }

      // Detect figures / diagrams / tables on this page.
      onProgress({
        stage: 'detecting',
        message: `Detecting tables & figures on page ${pageNum}`,
        page: pageNum,
        totalPages: pages.length,
        pageProgress: 0.5,
        overall: 0.3 + ((p + 0.5) / pages.length) * 0.5,
        thumbnails: pages.map((pg) => pg.dataUrl),
        found: {
          words: allLines.reduce((s, l) => s + l.text.split(/\s+/).filter(Boolean).length, 0),
          tables: detectedRegions.filter((r) => r.kind === 'table').length,
          figures: detectedRegions.filter((r) => r.kind !== 'table').length,
        },
      });

      try {
        const regions = detectLayoutRegions({
          imageData,
          words: wordBoxes,
          pageW: width,
          pageH: height,
          pageIndex: pageNum,
        });
        detectedRegions.push(...regions);
      } catch (e) {
        // Detection is best-effort; never let it break OCR.
        console.warn(`Layout detection skipped on page ${pageNum}:`, e);
      }
    }
  } finally {
    await worker.terminate();
  }

  onProgress({
    stage: 'assembling',
    message: 'Building structured document',
    page: pages.length,
    totalPages: pages.length,
    pageProgress: 1,
    overall: 0.95,
  });

  // 3) Classify lines into elements.
  const heights = allLines.map((l) => l.heightPx).sort((a, b) => a - b);
  const medianHeight = heights.length
    ? heights[Math.floor(heights.length / 2)]
    : 12;

  // Text lines that fall inside a detected table are folded into the table,
  // so we drop them from the standalone element list to avoid duplication.
  const tableRegions = detectedRegions.filter((r) => r.kind === 'table');
  const lineInsideTable = (ln: OcrLine) =>
    tableRegions.some(
      (t) =>
        t.bbox.xmin - 5 <= ln.bbox.xmin &&
        t.bbox.xmax + 5 >= ln.bbox.xmax &&
        t.bbox.ymin - 5 <= ln.bbox.ymin &&
        t.bbox.ymax + 5 >= ln.bbox.ymax,
    );

  const elements: DoclingElement[] = allLines
    .filter((ln) => !lineInsideTable(ln))
    .map((ln, idx) => {
      const cls = classifyLine(ln, medianHeight);
      return {
        id: `el-${idx + 1}`,
        type: cls.type,
        level: cls.level,
        label: cls.label,
        text: ln.text,
        bbox: ln.bbox,
        page: ln.page,
        confidence: parseFloat(ln.confidence.toFixed(2)),
      };
    });

  // Append detected regions (tables, figures, diagrams) as elements so they
  // show up in the visual viewer and structure tree.
  const tables: DoclingTable[] = [];
  detectedRegions.forEach((r, i) => {
    if (r.kind === 'table' && r.table) {
      tables.push(r.table);
      elements.push({
        id: `tbl-el-${i + 1}`,
        type: 'table',
        label: 'table_grid',
        text: r.table.title,
        bbox: r.bbox,
        page: r.table.page,
        confidence: parseFloat(r.confidence.toFixed(2)),
        tableData: r.table,
      });
    } else {
      const isDiagram = r.kind === 'diagram';
      elements.push({
        id: `fig-el-${i + 1}`,
        type: 'image',
        label: isDiagram ? 'diagram' : 'figure',
        text: isDiagram ? 'Diagram / chart' : 'Image / figure',
        bbox: r.bbox,
        page: r.page,
        confidence: parseFloat(r.confidence.toFixed(2)),
        imageDataUrl: r.cropDataUrl,
      });
    }
  });

  // 4) Summary stats.
  let totalWords = 0;
  let totalChars = 0;
  for (const el of elements) {
    if (el.text && (el.type !== 'image' && el.type !== 'table')) {
      totalWords += el.text.split(/\s+/).filter(Boolean).length;
      totalChars += el.text.length;
    }
  }

  const avgConfidence =
    elements.length > 0
      ? elements.reduce((s, e) => s + e.confidence, 0) / elements.length
      : 0;

  const rawMarkdown = buildMarkdown(elements);
  const duration = Date.now() - startTime;

  onProgress({
    stage: 'done',
    message: 'Done',
    page: pages.length,
    totalPages: pages.length,
    pageProgress: 1,
    overall: 1,
  });

  const doc: DoclingDocument = {
    metadata: {
      filename: file.name || 'document',
      fileSizeBytes: file.size,
      fileType: file.type || (isPdf ? 'application/pdf' : 'image'),
      pageCount: pages.length,
      processingTimeMs: duration,
      model: `Tesseract OCR (${languages}, local)`,
      imageDimensions: { width: pages[0].width, height: pages[0].height },
    },
    summary: {
      totalWords,
      totalCharacters: totalChars,
      totalHeadings: elements.filter((e) => e.type === 'heading' || e.type === 'title').length,
      totalParagraphs: elements.filter((e) => e.type === 'paragraph').length,
      totalTables: tables.length,
      totalKeyValues: elements.filter((e) => e.type === 'key_value').length,
      totalImages: elements.filter((e) => e.type === 'image').length,
      readingTimeMinutes: Math.max(0.1, parseFloat((totalWords / 200).toFixed(1))),
    },
    elements,
    tables,
    keyValues: elements
      .filter((e) => e.type === 'key_value')
      .map((e) => {
        const [key, ...rest] = (e.text || '').split(':');
        return { key: key.trim(), value: rest.join(':').trim(), confidence: e.confidence };
      }),
    rawMarkdown,
    rawDoclingJson: {
      engine: 'tesseract.js + heuristic layout detection',
      pages: pages.length,
      averageConfidence: parseFloat(avgConfidence.toFixed(3)),
      elementCount: elements.length,
      tablesDetected: tables.length,
      figuresDetected: elements.filter((e) => e.type === 'image').length,
    },
    previewImageUrl: pages[0].dataUrl,
    pageImages: pages.map((pg, i) => ({
      page: i + 1,
      dataUrl: pg.dataUrl,
      width: pg.width,
      height: pg.height,
    })),
  };

  return doc;
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Failed to read file from disk.'));
    reader.readAsDataURL(file);
  });
}
