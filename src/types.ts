export type ElementType = 
  | 'title' 
  | 'heading' 
  | 'paragraph' 
  | 'table' 
  | 'caption' 
  | 'image' 
  | 'footer' 
  | 'header' 
  | 'code' 
  | 'list_item' 
  | 'key_value';

export interface BoundingBox {
  ymin: number; // 0 to 1000
  xmin: number; // 0 to 1000
  ymax: number; // 0 to 1000
  xmax: number; // 0 to 1000
}

export interface KeyValuePair {
  key: string;
  value: string;
  confidence?: number;
  bbox?: BoundingBox;
}

export interface DoclingTableCell {
  text: string;
  rowIndex: number;
  colIndex: number;
  isHeader?: boolean;
  rowSpan?: number;
  colSpan?: number;
}

export interface DoclingTable {
  id: string;
  title?: string;
  columns: string[];
  rows: string[][];
  rowCount: number;
  colCount: number;
  bbox?: BoundingBox;
  page: number;
  confidence: number;
  markdown: string;
  csv: string;
  latex?: string;
  html?: string;
}

export interface DoclingElement {
  id: string;
  type: ElementType;
  level?: number; // 1-6 for headings
  label: string; // e.g., 'title', 'section_heading', 'paragraph_body', 'table_grid', 'key_value_item', 'figure'
  text?: string;
  bbox: BoundingBox;
  page: number;
  confidence: number;
  tableData?: DoclingTable;
  keyValue?: KeyValuePair;
  /** For image/figure elements: cropped picture of the region (data URL). */
  imageDataUrl?: string;
}

export interface DocumentSummary {
  totalWords: number;
  totalCharacters: number;
  totalHeadings: number;
  totalParagraphs: number;
  totalTables: number;
  totalKeyValues: number;
  totalImages: number;
  readingTimeMinutes: number;
}

export interface DocumentMetadata {
  filename: string;
  fileSizeBytes: number;
  fileType: string;
  pageCount: number;
  processingTimeMs: number;
  model: string;
  imageDimensions?: {
    width: number;
    height: number;
  };
}

export interface PageImage {
  page: number;
  dataUrl: string;
  width: number;
  height: number;
}

export interface DoclingDocument {
  metadata: DocumentMetadata;
  summary: DocumentSummary;
  elements: DoclingElement[];
  tables: DoclingTable[];
  keyValues: KeyValuePair[];
  rawMarkdown: string;
  rawDoclingJson: Record<string, any>;
  previewImageUrl?: string;
  /** One rendered image per page. Present for locally-OCR'd documents. */
  pageImages?: PageImage[];
}

export type ActiveTab = 'visual' | 'tree' | 'tables' | 'export' | 'code' | 'benchmark';

export interface SampleDoc {
  id: string;
  name: string;
  category: string;
  description: string;
  thumbnailUrl: string;
  data: DoclingDocument;
}
