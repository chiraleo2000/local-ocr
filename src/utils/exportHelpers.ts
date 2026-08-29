import type { DoclingDocument, DoclingTable } from '../types';

/**
 * Formats full Docling document into clean GitHub Flavored Markdown
 */
export function generateMarkdown(doc: DoclingDocument): string {
  if (doc.rawMarkdown && doc.rawMarkdown.trim().length > 0) {
    return doc.rawMarkdown;
  }

  const lines: string[] = [];
  lines.push(`# ${doc.metadata.filename.replace(/\.[^/.]+$/, '')}\n`);

  for (const el of doc.elements) {
    if (el.type === 'title') {
      lines.push(`# ${el.text}\n`);
    } else if (el.type === 'heading') {
      const hashes = '#'.repeat(Math.min(el.level || 2, 6));
      lines.push(`${hashes} ${el.text}\n`);
    } else if (el.type === 'table' && el.tableData) {
      if (el.tableData.title) {
        lines.push(`### ${el.tableData.title}\n`);
      }
      lines.push(generateTableMarkdown(el.tableData));
      lines.push('');
    } else if (el.type === 'key_value' && el.keyValue) {
      lines.push(`**${el.keyValue.key}:** ${el.keyValue.value}`);
    } else if (el.type === 'code') {
      lines.push('```\n' + (el.text || '') + '\n```\n');
    } else if (el.type === 'caption') {
      lines.push(`*${el.text}*\n`);
    } else {
      if (el.text) {
        lines.push(`${el.text}\n`);
      }
    }
  }

  return lines.join('\n');
}

/**
 * Converts a single Docling table to Markdown
 */
export function generateTableMarkdown(table: DoclingTable): string {
  if (!table.columns || table.columns.length === 0) return '';
  const lines: string[] = [];
  lines.push(`| ${table.columns.join(' | ')} |`);
  lines.push(`| ${table.columns.map(() => '---').join(' | ')} |`);
  for (const row of table.rows) {
    const padded = table.columns.map((_, idx) => (row[idx] !== undefined ? String(row[idx]).replace(/\|/g, '\\|') : ''));
    lines.push(`| ${padded.join(' | ')} |`);
  }
  return lines.join('\n');
}

/**
 * Generates Docling Document Schema JSON
 */
export function generateDoclingJson(doc: DoclingDocument): string {
  const schema = {
    schema_name: 'docling_core.models.document.DoclingDocument',
    version: '1.0.0',
    metadata: {
      filename: doc.metadata.filename,
      file_size_bytes: doc.metadata.fileSizeBytes,
      page_count: doc.metadata.pageCount,
      processing_time_ms: doc.metadata.processingTimeMs,
      model: doc.metadata.model || 'docling-tableformer-v1'
    },
    body: {
      children: doc.elements.map(el => ({
        id: el.id,
        label: el.label,
        type: el.type,
        level: el.level,
        text: el.text,
        bbox: el.bbox,
        page_no: el.page,
        confidence: el.confidence,
        ...(el.tableData
          ? {
              table: {
                id: el.tableData.id,
                title: el.tableData.title,
                cols: el.tableData.columns,
                rows: el.tableData.rows,
                num_rows: el.tableData.rowCount,
                num_cols: el.tableData.colCount
              }
            }
          : {}),
        ...(el.keyValue
          ? {
              key_value: el.keyValue
            }
          : {})
      }))
    },
    tables: doc.tables.map(t => ({
      id: t.id,
      title: t.title,
      num_rows: t.rowCount,
      num_cols: t.colCount,
      columns: t.columns,
      dataframe: t.rows,
      bbox: t.bbox
    })),
    key_values: doc.keyValues,
    summary: doc.summary
  };

  return JSON.stringify(schema, null, 2);
}

/**
 * Converts table to CSV string
 */
export function tableToCsv(table: DoclingTable): string {
  const lines: string[] = [];
  const escapeCsv = (val: string) => {
    if (val.includes(',') || val.includes('"') || val.includes('\n')) {
      return `"${val.replace(/"/g, '""')}"`;
    }
    return val;
  };

  lines.push(table.columns.map(escapeCsv).join(','));
  for (const row of table.rows) {
    const formatted = table.columns.map((_, i) => escapeCsv(row[i] !== undefined ? String(row[i]) : ''));
    lines.push(formatted.join(','));
  }
  return lines.join('\n');
}

/**
 * Converts table to LaTeX tabular format
 */
export function tableToLatex(table: DoclingTable): string {
  const colSpec = 'l'.repeat(table.columns.length);
  const lines: string[] = [];
  lines.push('\\begin{table}[h!]');
  lines.push('\\centering');
  if (table.title) {
    lines.push(`\\caption{${table.title}}`);
  }
  lines.push(`\\begin{tabular}{${colSpec}}`);
  lines.push('\\hline');
  lines.push(table.columns.map(c => `\\textbf{${c}}`).join(' & ') + ' \\\\');
  lines.push('\\hline');
  for (const row of table.rows) {
    const rowStr = table.columns.map((_, i) => (row[i] !== undefined ? String(row[i]) : '')).join(' & ');
    lines.push(`${rowStr} \\\\`);
  }
  lines.push('\\hline');
  lines.push('\\end{tabular}');
  lines.push('\\end{table}');
  return lines.join('\n');
}

/**
 * Converts table to HTML table
 */
export function tableToHtml(table: DoclingTable): string {
  const lines: string[] = [];
  lines.push('<table class="docling-table" border="1" cellpadding="8" cellspacing="0" style="border-collapse: collapse; width: 100%;">');
  if (table.title) {
    lines.push(`  <caption style="font-weight: bold; margin-bottom: 8px;">${table.title}</caption>`);
  }
  lines.push('  <thead>');
  lines.push('    <tr style="background-color: #1e293b; color: white;">');
  for (const col of table.columns) {
    lines.push(`      <th style="padding: 10px; text-align: left;">${col}</th>`);
  }
  lines.push('    </tr>');
  lines.push('  </thead>');
  lines.push('  <tbody>');
  table.rows.forEach((row, idx) => {
    const bg = idx % 2 === 0 ? '#f8fafc' : '#ffffff';
    lines.push(`    <tr style="background-color: ${bg};">`);
    for (let i = 0; i < table.columns.length; i++) {
      lines.push(`      <td style="padding: 8px; color: #1e293b;">${row[i] !== undefined ? row[i] : ''}</td>`);
    }
    lines.push('    </tr>');
  });
  lines.push('  </tbody>');
  lines.push('</table>');
  return lines.join('\n');
}

/**
 * Downloads plain text/content as a file
 */
export function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Copies text to clipboard
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Failed to copy text: ', err);
    return false;
  }
}
