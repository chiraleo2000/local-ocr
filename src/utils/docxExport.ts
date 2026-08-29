import {
  Document,
  Paragraph,
  TextRun,
  HeadingLevel,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  AlignmentType,
  ShadingType,
  Packer,
  Header,
  Footer,
  PageNumber,
  ImageRun
} from 'docx';
import type { DoclingDocument, DoclingTable } from '../types';

/**
 * Converts Docling structured document into a real Word (.docx) binary Blob.
 * Faithfully implements the visual layout and table styling from Phase 1.
 */
export async function generateDocxBlob(docData: DoclingDocument): Promise<Blob> {
  const docSections = [];

  // Build document children elements
  const children: (Paragraph | Table)[] = [];

  // Add Document Header Title
  children.push(
    new Paragraph({
      text: docData.metadata.filename.replace(/\.[^/.]+$/, ''),
      heading: HeadingLevel.TITLE,
      spacing: { after: 200, before: 100 },
      alignment: AlignmentType.LEFT
    })
  );

  // Iterate over detected structural elements
  for (const item of docData.elements) {
    if (item.type === 'title') {
      children.push(
        new Paragraph({
          text: item.text || '',
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 240, after: 120 }
        })
      );
    } else if (item.type === 'heading') {
      let level: (typeof HeadingLevel)[keyof typeof HeadingLevel] = HeadingLevel.HEADING_2;
      if (item.level === 1) level = HeadingLevel.HEADING_1;
      else if (item.level === 2) level = HeadingLevel.HEADING_2;
      else if (item.level === 3) level = HeadingLevel.HEADING_3;
      else if (item.level && item.level >= 4) level = HeadingLevel.HEADING_4;

      children.push(
        new Paragraph({
          text: item.text || '',
          heading: level,
          spacing: { before: 200, after: 100 }
        })
      );
    } else if (item.type === 'table' && item.tableData) {
      const tableComponent = buildDocxTable(item.tableData);
      if (tableComponent) {
        if (item.tableData.title) {
          children.push(
            new Paragraph({
              text: item.tableData.title,
              heading: HeadingLevel.HEADING_3,
              spacing: { before: 160, after: 80 }
            })
          );
        }
        children.push(tableComponent);
        // Spacing after table
        children.push(
          new Paragraph({
            text: '',
            spacing: { before: 120, after: 120 }
          })
        );
      }
    } else if (item.type === 'image' && item.imageDataUrl) {
      const bytes = dataUrlToUint8(item.imageDataUrl);
      if (bytes) {
        // Scale to a sensible width (max ~500px) preserving aspect ratio from bbox.
        const bw = Math.max(1, item.bbox.xmax - item.bbox.xmin);
        const bh = Math.max(1, item.bbox.ymax - item.bbox.ymin);
        const aspect = bh / bw;
        const width = 500;
        const height = Math.round(width * aspect);
        children.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 120, after: 60 },
            children: [
              new ImageRun({
                data: bytes,
                transformation: { width, height },
                type: 'png',
              } as any),
            ],
          })
        );
        children.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 120 },
            children: [
              new TextRun({
                text: item.label === 'diagram' ? 'Diagram / chart' : 'Figure',
                italics: true,
                size: 16,
                color: '94A3B8',
              }),
            ],
          })
        );
      }
    } else if (item.type === 'key_value' && item.keyValue) {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `${item.keyValue.key}: `,
              bold: true,
              color: '1E293B'
            }),
            new TextRun({
              text: item.keyValue.value,
              color: '334155'
            })
          ],
          spacing: { before: 60, after: 60 }
        })
      );
    } else if (item.type === 'code') {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: item.text || '',
              font: 'Courier New',
              size: 20,
              color: '0F172A'
            })
          ],
          shading: {
            type: ShadingType.CLEAR,
            fill: 'F1F5F9'
          },
          spacing: { before: 100, after: 100 }
        })
      );
    } else if (item.type === 'caption') {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: item.text || '',
              italics: true,
              size: 18,
              color: '64748B'
            })
          ],
          spacing: { before: 60, after: 120 }
        })
      );
    } else {
      // Standard paragraph
      if (item.text && item.text.trim().length > 0) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({
                text: item.text,
                size: 22,
                color: '1E293B'
              })
            ],
            spacing: { before: 80, after: 80, line: 276 }
          })
        );
      }
    }
  }

  // If there are standalone tables not in the elements stream
  if (docData.tables && docData.tables.length > 0) {
    const includedTableIds = new Set(
      docData.elements.filter(e => e.tableData).map(e => e.tableData!.id)
    );
    for (const table of docData.tables) {
      if (!includedTableIds.has(table.id)) {
        const tableComponent = buildDocxTable(table);
        if (tableComponent) {
          if (table.title) {
            children.push(
              new Paragraph({
                text: table.title,
                heading: HeadingLevel.HEADING_3,
                spacing: { before: 160, after: 80 }
              })
            );
          }
          children.push(tableComponent);
          children.push(new Paragraph({ text: '', spacing: { after: 120 } }));
        }
      }
    }
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1440, // 1 inch
              right: 1440,
              bottom: 1440,
              left: 1440
            }
          }
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                text: `Extracted with Docling OCR Pipeline • ${docData.metadata.filename}`,
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: `Docling Layout Extraction`,
                    size: 16,
                    color: '94A3B8'
                  })
                ]
              })
            ]
          })
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: 'Page ',
                    size: 16,
                    color: '94A3B8'
                  }),
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    size: 16,
                    color: '94A3B8'
                  }),
                  new TextRun({
                    text: ' of ',
                    size: 16,
                    color: '94A3B8'
                  }),
                  new TextRun({
                    children: [PageNumber.TOTAL_PAGES],
                    size: 16,
                    color: '94A3B8'
                  })
                ]
              })
            ]
          })
        },
        children
      }
    ]
  });

  return await Packer.toBlob(doc);
}

function buildDocxTable(tableData: DoclingTable): Table | null {
  if (!tableData.columns || tableData.columns.length === 0) return null;

  const rows: TableRow[] = [];

  // Header Row
  const headerCells = tableData.columns.map(
    colName =>
      new TableCell({
        children: [
          new Paragraph({
            children: [
              new TextRun({
                text: String(colName || ''),
                bold: true,
                color: 'FFFFFF',
                size: 20
              })
            ],
            alignment: AlignmentType.LEFT,
            spacing: { before: 100, after: 100 }
          })
        ],
        shading: {
          type: ShadingType.CLEAR,
          fill: '1E293B' // Slate-800 header background
        },
        margins: {
          top: 120,
          bottom: 120,
          left: 140,
          right: 140
        }
      })
  );

  rows.push(
    new TableRow({
      children: headerCells,
      tableHeader: true
    })
  );

  // Body Rows
  (tableData.rows || []).forEach((row, rowIdx) => {
    const isEven = rowIdx % 2 === 0;
    const bodyCells = tableData.columns.map((_, colIdx) => {
      const val = row[colIdx] !== undefined ? String(row[colIdx]) : '';
      return new TableCell({
        children: [
          new Paragraph({
            children: [
              new TextRun({
                text: val,
                size: 20,
                color: '334155'
              })
            ],
            spacing: { before: 60, after: 60 }
          })
        ],
        shading: {
          type: ShadingType.CLEAR,
          fill: isEven ? 'F8FAFC' : 'FFFFFF'
        },
        margins: {
          top: 100,
          bottom: 100,
          left: 140,
          right: 140
        }
      });
    });

    rows.push(
      new TableRow({
        children: bodyCells
      })
    );
  });

  return new Table({
    rows,
    width: {
      size: 100,
      type: WidthType.PERCENTAGE
    }
  });
}

/** Decode a data URL (data:image/png;base64,....) into raw bytes. */
function dataUrlToUint8(dataUrl: string): Uint8Array | null {
  try {
    const comma = dataUrl.indexOf(',');
    if (comma === -1) return null;
    const base64 = dataUrl.slice(comma + 1);
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  } catch {
    return null;
  }
}

/**
 * Initiates browser download of generated DOCX
 */
export function downloadDocx(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.docx') ? filename : `${filename}.docx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
