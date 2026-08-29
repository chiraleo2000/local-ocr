// In-browser, heuristic layout detection that runs on top of Tesseract output.
//
// It is intentionally dependency-free and local (no API key, no server). Given
// the rendered page pixels + OCR word boxes, it infers:
//   - figure / image / diagram regions (large inked areas with little text)
//   - tables (grid-aligned rows and columns of words)
//
// These are best-effort heuristics, not a trained document-AI model. They are
// good enough to highlight structure and export it, and they degrade
// gracefully (returning nothing) on documents that are pure text.

import type { BoundingBox, DoclingTable } from '../types';

/** A word box in pixel coordinates on the source page canvas. */
export interface WordBox {
  text: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  confidence: number;
}

export interface DetectedRegion {
  kind: 'figure' | 'diagram' | 'table';
  bbox: BoundingBox; // normalized 0..1000
  confidence: number;
  page: number;
  table?: DoclingTable;
  /** Cropped image of the figure/diagram region (data URL). */
  cropDataUrl?: string;
}

/** Merge figure regions whose boxes overlap or sit very close together, so a
 *  single picture is not split into many fragments. */
function mergeNearbyRegions(regions: DetectedRegion[], gap = 20): DetectedRegion[] {
  const merged: DetectedRegion[] = [];
  const near = (a: BoundingBox, b: BoundingBox) =>
    !(a.xmax + gap < b.xmin || b.xmax + gap < a.xmin || a.ymax + gap < b.ymin || b.ymax + gap < a.ymin);

  for (const r of regions) {
    const hit = merged.find((m) => m.page === r.page && near(m.bbox, r.bbox));
    if (hit) {
      hit.bbox = {
        xmin: Math.min(hit.bbox.xmin, r.bbox.xmin),
        ymin: Math.min(hit.bbox.ymin, r.bbox.ymin),
        xmax: Math.max(hit.bbox.xmax, r.bbox.xmax),
        ymax: Math.max(hit.bbox.ymax, r.bbox.ymax),
      };
      hit.confidence = Math.max(hit.confidence, r.confidence);
      // If either fragment looks like a photo, treat the whole as a figure.
      if (r.kind === 'figure') hit.kind = 'figure';
    } else {
      merged.push({ ...r });
    }
  }
  return merged;
}

/** Crop a normalized region out of the page canvas into a PNG data URL. */
function cropRegion(imageData: ImageData, bbox: BoundingBox): string | undefined {
  try {
    const x0 = Math.round((bbox.xmin / 1000) * imageData.width);
    const y0 = Math.round((bbox.ymin / 1000) * imageData.height);
    const w = Math.max(1, Math.round(((bbox.xmax - bbox.xmin) / 1000) * imageData.width));
    const h = Math.max(1, Math.round(((bbox.ymax - bbox.ymin) / 1000) * imageData.height));

    const src = document.createElement('canvas');
    src.width = imageData.width;
    src.height = imageData.height;
    src.getContext('2d')!.putImageData(imageData, 0, 0);

    const out = document.createElement('canvas');
    out.width = w;
    out.height = h;
    out.getContext('2d')!.drawImage(src, x0, y0, w, h, 0, 0, w, h);
    return out.toDataURL('image/png');
  } catch {
    return undefined;
  }
}

function toNorm(px: number, total: number): number {
  return Math.max(0, Math.min(1000, Math.round((px / total) * 1000)));
}

function boxesOverlap(a: BoundingBox, b: BoundingBox): boolean {
  return !(a.xmax < b.xmin || b.xmax < a.xmin || a.ymax < b.ymin || b.ymax < a.ymin);
}

// ---------------------------------------------------------------------------
// Figure / diagram detection via a coarse ink-vs-text occupancy grid.
// ---------------------------------------------------------------------------

interface GridConfig {
  cols: number;
  rows: number;
}

/**
 * Analyze the page canvas to find rectangular regions that contain "ink"
 * (non-white pixels) but are NOT covered by OCR text. Those are almost always
 * images, photos, diagrams, charts or logos.
 */
function detectFigureRegions(
  imageData: ImageData,
  words: WordBox[],
  pageW: number,
  pageH: number,
  pageIndex: number,
): DetectedRegion[] {
  const grid: GridConfig = { cols: 40, rows: 56 };
  const cellW = imageData.width / grid.cols;
  const cellH = imageData.height / grid.rows;

  // 1) Ink density per grid cell (fraction of dark-ish pixels).
  const ink = new Float32Array(grid.cols * grid.rows);
  const { data, width } = imageData;
  // Sample every 2nd pixel for speed.
  for (let y = 0; y < imageData.height; y += 2) {
    const gy = Math.min(grid.rows - 1, Math.floor(y / cellH));
    for (let x = 0; x < width; x += 2) {
      const i = (y * width + x) * 4;
      const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
      // Treat non-white, non-transparent pixels as ink.
      const isInk = a > 20 && (r < 235 || g < 235 || b < 235);
      if (isInk) {
        const gx = Math.min(grid.cols - 1, Math.floor(x / cellW));
        ink[gy * grid.cols + gx] += 1;
      }
    }
  }
  const samplesPerCell = (cellW / 2) * (cellH / 2);

  // 2) Mark cells covered by OCR text.
  const textCell = new Uint8Array(grid.cols * grid.rows);
  for (const w of words) {
    const gx0 = Math.max(0, Math.floor(w.x0 / cellW));
    const gx1 = Math.min(grid.cols - 1, Math.floor(w.x1 / cellW));
    const gy0 = Math.max(0, Math.floor(w.y0 / cellH));
    const gy1 = Math.min(grid.rows - 1, Math.floor(w.y1 / cellH));
    for (let gy = gy0; gy <= gy1; gy++)
      for (let gx = gx0; gx <= gx1; gx++) textCell[gy * grid.cols + gx] = 1;
  }

  // 3) A cell is "graphic" if it has meaningful ink and is not text.
  const graphic = new Uint8Array(grid.cols * grid.rows);
  for (let c = 0; c < grid.cols * grid.rows; c++) {
    const density = ink[c] / Math.max(1, samplesPerCell);
    if (!textCell[c] && density > 0.06) graphic[c] = 1;
  }

  // 4) Connected-component labeling (4-neighbour flood fill) on graphic cells.
  const regions: DetectedRegion[] = [];
  const visited = new Uint8Array(grid.cols * grid.rows);
  const idx = (gx: number, gy: number) => gy * grid.cols + gx;

  for (let gy = 0; gy < grid.rows; gy++) {
    for (let gx = 0; gx < grid.cols; gx++) {
      const start = idx(gx, gy);
      if (!graphic[start] || visited[start]) continue;

      // BFS
      const stack = [[gx, gy]];
      visited[start] = 1;
      let minX = gx, maxX = gx, minY = gy, maxY = gy, count = 0, inkSum = 0;
      while (stack.length) {
        const [cx, cy] = stack.pop()!;
        count++;
        inkSum += ink[idx(cx, cy)] / Math.max(1, samplesPerCell);
        minX = Math.min(minX, cx); maxX = Math.max(maxX, cx);
        minY = Math.min(minY, cy); maxY = Math.max(maxY, cy);
        const neigh = [[cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]];
        for (const [nx, ny] of neigh) {
          if (nx < 0 || ny < 0 || nx >= grid.cols || ny >= grid.rows) continue;
          const ni = idx(nx, ny);
          if (graphic[ni] && !visited[ni]) {
            visited[ni] = 1;
            stack.push([nx, ny]);
          }
        }
      }

      // Filter out tiny specks; require a reasonable area.
      const areaCells = (maxX - minX + 1) * (maxY - minY + 1);
      if (count < 6 || areaCells < 6) continue;

      const pxX0 = minX * cellW;
      const pxY0 = minY * cellH;
      const pxX1 = (maxX + 1) * cellW;
      const pxY1 = (maxY + 1) * cellH;

      const wRatio = (pxX1 - pxX0) / imageData.width;
      const hRatio = (pxY1 - pxY0) / imageData.height;
      // Ignore full-page backgrounds (likely a scanned page tint).
      if (wRatio > 0.97 && hRatio > 0.97) continue;

      const fill = count / areaCells; // how solid the blob is
      // Diagrams/line-art tend to be sparse (low fill); photos are dense.
      const kind: DetectedRegion['kind'] = fill < 0.55 ? 'diagram' : 'figure';

      regions.push({
        kind,
        page: pageIndex,
        confidence: Math.min(0.95, 0.55 + fill * 0.4),
        bbox: {
          xmin: toNorm(pxX0, pageW),
          ymin: toNorm(pxY0, pageH),
          xmax: toNorm(pxX1, pageW),
          ymax: toNorm(pxY1, pageH),
        },
      });
    }
  }

  return regions;
}

// ---------------------------------------------------------------------------
// Table detection via row clustering + column-gap analysis.
// ---------------------------------------------------------------------------

interface Row {
  yCenter: number;
  words: WordBox[];
}

function detectTables(
  words: WordBox[],
  pageW: number,
  pageH: number,
  pageIndex: number,
): DetectedRegion[] {
  if (words.length < 8) return [];

  // 1) Cluster words into rows by vertical center proximity.
  const sorted = [...words].sort((a, b) => (a.y0 + a.y1) / 2 - (b.y0 + b.y1) / 2);
  const medianH =
    sorted.map((w) => w.y1 - w.y0).sort((a, b) => a - b)[Math.floor(sorted.length / 2)] || 12;
  const rowTol = medianH * 0.7;

  const rows: Row[] = [];
  for (const w of sorted) {
    const yc = (w.y0 + w.y1) / 2;
    const row = rows.find((r) => Math.abs(r.yCenter - yc) <= rowTol);
    if (row) {
      row.words.push(w);
      row.yCenter = (row.yCenter * (row.words.length - 1) + yc) / row.words.length;
    } else {
      rows.push({ yCenter: yc, words: [w] });
    }
  }

  // 2) Candidate table rows are those with 3+ words separated by clear gaps.
  const candidateRows = rows
    .map((r) => ({ ...r, words: [...r.words].sort((a, b) => a.x0 - b.x0) }))
    .filter((r) => r.words.length >= 3);

  if (candidateRows.length < 3) return [];

  // 3) Find runs of consecutive candidate rows (a table block).
  candidateRows.sort((a, b) => a.yCenter - b.yCenter);
  const blocks: Row[][] = [];
  let current: Row[] = [];
  for (let i = 0; i < candidateRows.length; i++) {
    if (current.length === 0) {
      current.push(candidateRows[i]);
      continue;
    }
    const prev = current[current.length - 1];
    const gap = candidateRows[i].yCenter - prev.yCenter;
    if (gap <= medianH * 2.6) current.push(candidateRows[i]);
    else {
      if (current.length >= 3) blocks.push(current);
      current = [candidateRows[i]];
    }
  }
  if (current.length >= 3) blocks.push(current);

  const regions: DetectedRegion[] = [];
  let tableCounter = 0;

  for (const block of blocks) {
    // Determine column boundaries by collecting word start positions and
    // clustering them.
    const starts: number[] = [];
    for (const r of block) for (const w of r.words) starts.push(w.x0);
    starts.sort((a, b) => a - b);

    const colCenters: number[] = [];
    const colTol = pageW * 0.03;
    for (const s of starts) {
      const c = colCenters.find((cc) => Math.abs(cc - s) <= colTol);
      if (c === undefined) colCenters.push(s);
    }
    colCenters.sort((a, b) => a - b);
    const colCount = colCenters.length;
    if (colCount < 2 || colCount > 12) continue;

    // Assign each word to the nearest column to build the grid.
    const grid: string[][] = [];
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const r of block) {
      const cells: string[] = new Array(colCount).fill('');
      for (const w of r.words) {
        let best = 0, bestD = Infinity;
        for (let c = 0; c < colCount; c++) {
          const d = Math.abs(colCenters[c] - w.x0);
          if (d < bestD) { bestD = d; best = c; }
        }
        cells[best] = (cells[best] ? cells[best] + ' ' : '') + w.text;
        minX = Math.min(minX, w.x0); minY = Math.min(minY, w.y0);
        maxX = Math.max(maxX, w.x1); maxY = Math.max(maxY, w.y1);
      }
      grid.push(cells);
    }

    // Require the block to actually look tabular: most rows fill most columns.
    const filledRatio =
      grid.reduce((s, row) => s + row.filter((c) => c.trim()).length, 0) /
      (grid.length * colCount);
    if (filledRatio < 0.5) continue;

    tableCounter++;
    const header = grid[0];
    const body = grid.slice(1);
    const columns = header.map((h, i) => h.trim() || `Column ${i + 1}`);

    const toCsv = (rowsArr: string[][]) =>
      rowsArr.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
    const toMd = () => {
      const head = `| ${columns.join(' | ')} |`;
      const sep = `| ${columns.map(() => '---').join(' | ')} |`;
      const rowsMd = body.map((r) => `| ${r.map((c) => c || ' ').join(' | ')} |`);
      return [head, sep, ...rowsMd].join('\n');
    };

    const table: DoclingTable = {
      id: `tbl-p${pageIndex}-${tableCounter}`,
      title: `Detected table ${tableCounter} (page ${pageIndex})`,
      columns,
      rows: body,
      rowCount: grid.length,
      colCount,
      page: pageIndex,
      confidence: Math.min(0.9, 0.5 + filledRatio * 0.4),
      markdown: toMd(),
      csv: toCsv(grid),
      bbox: {
        xmin: toNorm(minX, pageW),
        ymin: toNorm(minY, pageH),
        xmax: toNorm(maxX, pageW),
        ymax: toNorm(maxY, pageH),
      },
    };

    regions.push({ kind: 'table', page: pageIndex, bbox: table.bbox!, confidence: table.confidence, table });
  }

  return regions;
}

/**
 * Run all detectors for a single page and return de-duplicated regions.
 * Tables win over figures where they overlap (a table is more specific).
 */
export function detectLayoutRegions(params: {
  imageData: ImageData;
  words: WordBox[];
  pageW: number;
  pageH: number;
  pageIndex: number;
}): DetectedRegion[] {
  const { imageData, words, pageW, pageH, pageIndex } = params;

  const tables = detectTables(words, pageW, pageH, pageIndex);
  const rawFigures = detectFigureRegions(imageData, words, pageW, pageH, pageIndex);

  // Merge fragmented figure pieces into whole figures.
  const figures = mergeNearbyRegions(rawFigures);

  // Drop figures that substantially overlap a detected table.
  const figuresFiltered = figures.filter(
    (f) => !tables.some((t) => boxesOverlap(f.bbox, t.bbox)),
  );

  // Crop the actual pixels for each figure so we can show/embed the real image.
  for (const f of figuresFiltered) {
    f.cropDataUrl = cropRegion(imageData, f.bbox);
  }

  return [...tables, ...figuresFiltered];
}
