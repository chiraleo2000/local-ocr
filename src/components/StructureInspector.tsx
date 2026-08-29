import React, { useState } from 'react';
import {
  FileText,
  Table as TableIcon,
  Download,
  Copy,
  Check,
  Code2,
  FileCode,
  Terminal,
  Layers,
  Heading,
  AlignLeft,
  Key,
  ExternalLink,
  ChevronDown,
  ChevronRight,
  Search,
  Sparkles,
  Cloud,
  FileSpreadsheet
} from 'lucide-react';
import type { DoclingDocument, DoclingTable, DoclingElement, ActiveTab } from '../types';
import {
  generateMarkdown,
  generateDoclingJson,
  tableToCsv,
  tableToLatex,
  tableToHtml,
  downloadFile,
  copyToClipboard
} from '../utils/exportHelpers';

interface StructureInspectorProps {
  document: DoclingDocument;
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  selectedElementId: string | null;
  onSelectElement: (id: string | null) => void;
  onExportDocx: () => void;
  isExporting: boolean;
}

export const StructureInspector: React.FC<StructureInspectorProps> = ({
  document,
  activeTab,
  onTabChange,
  selectedElementId,
  onSelectElement,
  onExportDocx,
  isExporting
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [selectedTableIndex, setSelectedTableIndex] = useState<number>(0);
  const [tableSearchQuery, setTableSearchQuery] = useState<string>('');
  const [expandedElements, setExpandedElements] = useState<Record<string, boolean>>({});

  const handleCopy = async (text: string, key: string) => {
    const success = await copyToClipboard(text);
    if (success) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    }
  };

  const toggleElementExpand = (id: string) => {
    setExpandedElements(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const currentTable = document.tables[selectedTableIndex] || document.tables[0];

  return (
    <div className="flex flex-col h-full bg-white border border-slate-200/90 rounded-xl overflow-hidden shadow-xs">
      {/* Sub-Header Navigation */}
      <div className="flex items-center justify-between p-2.5 bg-slate-50 border-b border-slate-200">
        <div className="flex items-center space-x-1">
          <button
            id="tab-btn-tree"
            onClick={() => onTabChange('tree')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'tree' || activeTab === 'visual'
                ? 'bg-white text-blue-600 shadow-xs border border-slate-200/90'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Document Tree ({document.elements.length})</span>
          </button>

          <button
            id="tab-btn-tables"
            onClick={() => onTabChange('tables')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'tables'
                ? 'bg-white text-blue-600 shadow-xs border border-slate-200/90'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <TableIcon className="w-3.5 h-3.5" />
            <span>TableFormer ({document.tables.length})</span>
          </button>

          <button
            id="tab-btn-export"
            onClick={() => onTabChange('export')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'export'
                ? 'bg-white text-blue-600 shadow-xs border border-slate-200/90'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Center</span>
          </button>
        </div>

        {/* Quick doc summary pill */}
        <div className="hidden sm:flex items-center space-x-2 text-[11px] text-slate-500 font-mono">
          <span>{document.summary.totalWords} words</span>
          <span>•</span>
          <span>{document.metadata.processingTimeMs}ms</span>
        </div>
      </div>

      {/* Tab Contents */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5">
        {/* TAB 1: Document Tree & Elements */}
        {(activeTab === 'tree' || activeTab === 'visual') && (
          <div className="space-y-3">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                  <span>Extracted Structural Elements</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-mono font-normal border border-slate-200">
                    {document.elements.length} blocks
                  </span>
                </h3>
                <p className="text-xs text-slate-500">
                  Ordered sequential reading stream with Docling classification &amp; bounding boxes.
                </p>
              </div>
            </div>

            <div className="space-y-2">
              {document.elements.map((el, index) => {
                const isSelected = selectedElementId === el.id;
                const isExpanded = expandedElements[el.id] !== false;

                return (
                  <div
                    key={el.id}
                    id={`tree-el-${el.id}`}
                    onClick={() => onSelectElement(isSelected ? null : el.id)}
                    className={`rounded-xl border p-3.5 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50/70 border-blue-400 shadow-xs ring-2 ring-blue-500/20'
                        : 'bg-white hover:bg-slate-50 border-slate-200 shadow-xs'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center space-x-2">
                        <span className="text-[11px] font-mono text-slate-400">#{index + 1}</span>

                        {/* Label Badge */}
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                            el.type === 'title' || el.type === 'heading'
                              ? 'bg-red-50 text-red-700 border-red-200'
                              : el.type === 'table'
                              ? 'bg-blue-50 text-blue-700 border-blue-200'
                              : el.type === 'key_value'
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          }`}
                        >
                          {el.label || el.type}
                          {el.level ? ` (H${el.level})` : ''}
                        </span>

                        <span className="text-[10px] text-slate-500 font-mono">
                          BBox: [{el.bbox.ymin}, {el.bbox.xmin}, {el.bbox.ymax}, {el.bbox.xmax}]
                        </span>
                      </div>

                      <div className="flex items-center space-x-2">
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                          {Math.round(el.confidence * 100)}% conf
                        </span>
                        <button
                          onClick={e => {
                            e.stopPropagation();
                            toggleElementExpand(el.id);
                          }}
                          className="text-slate-400 hover:text-slate-700"
                        >
                          {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>

                    {/* Content Preview */}
                    {isExpanded && (
                      <div className="mt-2 text-xs text-slate-700 leading-relaxed font-sans">
                        {el.type === 'table' && el.tableData ? (
                          <div className="mt-2 bg-slate-50 rounded-lg p-2.5 border border-slate-200 overflow-x-auto">
                            <div className="flex items-center justify-between text-[11px] text-blue-700 font-semibold mb-1.5">
                              <span>{el.tableData.title || 'Table Matrix'}</span>
                              <span className="font-mono text-slate-500 text-[10px]">
                                {el.tableData.rowCount} rows × {el.tableData.colCount} cols
                              </span>
                            </div>
                            <table className="w-full text-left text-[11px] border-collapse bg-white rounded border border-slate-200">
                              <thead>
                                <tr className="border-b border-slate-200 bg-slate-100/70">
                                  {el.tableData.columns.map((col, cIdx) => (
                                    <th key={cIdx} className="p-1.5 text-slate-700 font-semibold truncate max-w-32">
                                      {col}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {el.tableData.rows.slice(0, 3).map((row, rIdx) => (
                                  <tr key={rIdx} className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50">
                                    {row.map((cell, cIdx) => (
                                      <td key={cIdx} className="p-1.5 text-slate-700 font-mono truncate max-w-32">
                                        {cell}
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                            {el.tableData.rows.length > 3 && (
                              <p className="text-[10px] text-slate-500 mt-1.5 font-medium">
                                + {el.tableData.rows.length - 3} more rows in TableFormer tab
                              </p>
                            )}
                          </div>
                        ) : el.type === 'key_value' && el.keyValue ? (
                          <div className="flex items-center space-x-2 bg-amber-50/60 p-2 rounded-lg border border-amber-200 font-mono text-[11px]">
                            <span className="text-amber-800 font-bold">{el.keyValue.key}:</span>
                            <span className="text-slate-800">{el.keyValue.value}</span>
                          </div>
                        ) : (
                          <p className="text-slate-800 break-words">{el.text}</p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: TableFormer Table Viewer */}
        {activeTab === 'tables' && (
          <div className="space-y-4">
            {document.tables.length === 0 ? (
              <div className="text-center py-12 bg-slate-50 rounded-xl border border-slate-200 p-8">
                <TableIcon className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                <h4 className="text-base font-semibold text-slate-700">No Tabular Grids Detected</h4>
                <p className="text-xs text-slate-500 mt-1">
                  This document contains predominantly textual or non-grid content.
                </p>
              </div>
            ) : (
              <>
                {/* Table Picker if multiple */}
                {document.tables.length > 1 && (
                  <div className="flex items-center space-x-2 overflow-x-auto pb-2">
                    {document.tables.map((t, idx) => (
                      <button
                        key={t.id}
                        onClick={() => setSelectedTableIndex(idx)}
                        className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shrink-0 ${
                          selectedTableIndex === idx
                            ? 'bg-blue-600 text-white shadow-xs'
                            : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200 shadow-xs'
                        }`}
                      >
                        <TableIcon className="w-3.5 h-3.5" />
                        <span>{t.title || `Table #${idx + 1}`}</span>
                        <span className="text-[10px] opacity-80 font-mono">
                          ({t.rowCount}x{t.colCount})
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Active Table Details */}
                {currentTable && (
                  <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-xs space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="text-xs px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-semibold border border-blue-200">
                            TableFormer Recovered
                          </span>
                          <h4 className="text-sm font-bold text-slate-900">{currentTable.title || 'Recovered Data Table'}</h4>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {currentTable.rowCount} data rows • {currentTable.colCount} columns • Confidence: {Math.round(currentTable.confidence * 100)}%
                        </p>
                      </div>

                      {/* Export Table Formats */}
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleCopy(currentTable.csv, 'table-csv')}
                          className="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 text-xs font-semibold transition-colors border border-slate-200 shadow-xs"
                          title="Copy as CSV"
                        >
                          {copiedKey === 'table-csv' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>CSV</span>
                        </button>

                        <button
                          onClick={() => handleCopy(currentTable.markdown, 'table-md')}
                          className="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 text-xs font-semibold transition-colors border border-slate-200 shadow-xs"
                          title="Copy as Markdown Table"
                        >
                          {copiedKey === 'table-md' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>Markdown</span>
                        </button>

                        <button
                          onClick={() => handleCopy(tableToLatex(currentTable), 'table-latex')}
                          className="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 text-xs font-semibold transition-colors border border-slate-200 shadow-xs"
                          title="Copy LaTeX Tabular"
                        >
                          {copiedKey === 'table-latex' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>LaTeX</span>
                        </button>

                        <button
                          onClick={() => downloadFile(currentTable.csv, `${(currentTable.title || 'table').replace(/\s+/g, '_')}.csv`, 'text/csv')}
                          className="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors"
                          title="Download CSV"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download CSV</span>
                        </button>
                      </div>
                    </div>

                    {/* Table Data Grid */}
                    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                            {currentTable.columns.map((col, idx) => (
                              <th key={idx} className="p-3 font-semibold text-slate-800 border-r border-slate-200 last:border-r-0">
                                {col}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {currentTable.rows.map((row, rIdx) => (
                            <tr key={rIdx} className={rIdx % 2 === 0 ? 'bg-white hover:bg-slate-50/70' : 'bg-slate-50/40 hover:bg-slate-50/80'}>
                              {currentTable.columns.map((_, cIdx) => (
                                <td key={cIdx} className="p-3 text-slate-800 font-mono text-[11px] border-r border-slate-100 last:border-r-0">
                                  {row[cIdx] !== undefined ? String(row[cIdx]) : ''}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* TAB 3: Export Center */}
        {activeTab === 'export' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Export &amp; Conversion Formats</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Download structured documents directly or copy into your data pipelines and RAG vector stores.
              </p>
            </div>

            {/* Main DOCX Banner */}
            <div className="p-5 rounded-2xl bg-slate-900 text-white border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg">
              <div className="flex items-start space-x-3.5">
                <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center text-white shrink-0 shadow-md">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h4 className="text-base font-bold text-white">Microsoft Word (.docx)</h4>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-blue-500/30 text-blue-200 font-semibold border border-blue-400/40">
                      Phase 1 Pipeline
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-1 max-w-lg">
                    Faithfully formatted Word file with styled TableFormer grids, headers, typography, alternating row shading, and line spacing.
                  </p>
                </div>
              </div>

              <button
                onClick={onExportDocx}
                disabled={isExporting}
                className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-blue-500 hover:bg-blue-400 text-white text-xs font-bold shadow-md transition-all shrink-0 disabled:opacity-50"
              >
                <Download className="w-4 h-4" />
                <span>{isExporting ? 'Building Word Document...' : 'Download .docx'}</span>
              </button>
            </div>

            {/* Format Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Markdown */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between space-y-3 shadow-xs">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-slate-900 flex items-center space-x-1.5">
                      <FileCode className="w-3.5 h-3.5 text-blue-600" />
                      <span>Markdown (.md)</span>
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">LLM &amp; RAG Ready</span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    GitHub Flavored Markdown with embedded GFM tables and reading hierarchy.
                  </p>
                </div>
                <div className="flex items-center space-x-2 pt-2 border-t border-slate-100">
                  <button
                    onClick={() => handleCopy(generateMarkdown(document), 'md-copy')}
                    className="flex-1 flex items-center justify-center space-x-1.5 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition-colors border border-slate-200 shadow-xs"
                  >
                    {copiedKey === 'md-copy' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>Copy Markdown</span>
                  </button>
                  <button
                    onClick={() => downloadFile(generateMarkdown(document), `${document.metadata.filename.replace(/\.[^/.]+$/, '')}.md`, 'text/markdown')}
                    className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors shadow-xs"
                    title="Download Markdown"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Docling JSON */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between space-y-3 shadow-xs">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-slate-900 flex items-center space-x-1.5">
                      <Code2 className="w-3.5 h-3.5 text-purple-600" />
                      <span>Docling Core Schema (.json)</span>
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">v1.0.0 Schema</span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Docling standardized JSON object with bounding boxes, dataframes, and item iterator hierarchy.
                  </p>
                </div>
                <div className="flex items-center space-x-2 pt-2 border-t border-slate-100">
                  <button
                    onClick={() => handleCopy(generateDoclingJson(document), 'json-copy')}
                    className="flex-1 flex items-center justify-center space-x-1.5 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition-colors border border-slate-200 shadow-xs"
                  >
                    {copiedKey === 'json-copy' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>Copy JSON</span>
                  </button>
                  <button
                    onClick={() => downloadFile(generateDoclingJson(document), `${document.metadata.filename.replace(/\.[^/.]+$/, '')}_docling.json`, 'application/json')}
                    className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors shadow-xs"
                    title="Download JSON"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Markdown Preview Area */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-md">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-200">Live Markdown Preview</span>
                <button
                  onClick={() => handleCopy(generateMarkdown(document), 'md-preview-copy')}
                  className="text-xs text-blue-400 hover:text-blue-300 flex items-center space-x-1 font-semibold"
                >
                  {copiedKey === 'md-preview-copy' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedKey === 'md-preview-copy' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <pre className="p-3.5 rounded-lg bg-slate-950 text-slate-300 text-xs font-mono overflow-x-auto max-h-72 whitespace-pre-wrap leading-relaxed border border-slate-800/80">
                {generateMarkdown(document)}
              </pre>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
