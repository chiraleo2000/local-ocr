import React, { useState, useMemo } from 'react';
import {
  Eye,
  EyeOff,
  Layers,
  Table as TableIcon,
  Heading,
  AlignLeft,
  Key,
  Info,
  FileText,
  Image as ImageIcon,
} from 'lucide-react';
import type { DoclingDocument, DoclingElement, ElementType, PageImage } from '../types';

interface VisualLayoutViewerProps {
  document: DoclingDocument;
  selectedElementId: string | null;
  onSelectElement: (id: string | null) => void;
}

export const VisualLayoutViewer: React.FC<VisualLayoutViewerProps> = ({
  document,
  selectedElementId,
  onSelectElement,
}) => {
  const [showBoxes, setShowBoxes] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [activeFilters, setActiveFilters] = useState<Record<string, boolean>>({
    heading: true,
    title: true,
    paragraph: true,
    table: true,
    image: true,
    key_value: true,
    caption: true,
    code: true,
  });
  const [hoveredElement, setHoveredElement] = useState<DoclingElement | null>(null);

  const toggleFilter = (type: string) =>
    setActiveFilters((prev) => ({ ...prev, [type]: !prev[type] }));

  // Build the list of pages to render. Prefer per-page images (local OCR);
  // fall back to previewImageUrl (bundled samples) as a single page.
  const pages: PageImage[] = useMemo(() => {
    if (document.pageImages && document.pageImages.length > 0) {
      return [...document.pageImages].sort((a, b) => a.page - b.page);
    }
    if (document.previewImageUrl) {
      return [
        {
          page: 1,
          dataUrl: document.previewImageUrl,
          width: document.metadata.imageDimensions?.width ?? 800,
          height: document.metadata.imageDimensions?.height ?? 1000,
        },
      ];
    }
    return [];
  }, [document]);

  const getTypeColor = (type: ElementType) => {
    switch (type) {
      case 'title':
      case 'heading':
        return { bg: 'bg-red-500/15', border: 'border-red-500', badge: 'bg-red-600 text-white', text: 'text-red-700' };
      case 'table':
        return { bg: 'bg-blue-500/15', border: 'border-blue-500', badge: 'bg-blue-600 text-white', text: 'text-blue-700' };
      case 'image':
        return { bg: 'bg-purple-500/15', border: 'border-purple-500', badge: 'bg-purple-600 text-white', text: 'text-purple-700' };
      case 'key_value':
        return { bg: 'bg-amber-500/15', border: 'border-amber-500', badge: 'bg-amber-600 text-white', text: 'text-amber-700' };
      case 'code':
      case 'caption':
        return { bg: 'bg-cyan-500/15', border: 'border-cyan-500', badge: 'bg-cyan-600 text-white', text: 'text-cyan-700' };
      default:
        return { bg: 'bg-emerald-500/15', border: 'border-emerald-500', badge: 'bg-emerald-600 text-white', text: 'text-emerald-700' };
    }
  };

  const passesFilter = (el: DoclingElement) => {
    if (!showBoxes) return false;
    if (el.type === 'title' || el.type === 'heading') return activeFilters.heading || activeFilters.title;
    return activeFilters[el.type] !== false;
  };

  // Group elements by page for quick per-page lookup.
  const elementsByPage = useMemo(() => {
    const map = new Map<number, DoclingElement[]>();
    for (const el of document.elements) {
      const p = el.page || 1;
      if (!map.has(p)) map.set(p, []);
      map.get(p)!.push(el);
    }
    return map;
  }, [document.elements]);

  const filterChips: { key: string; label: string; icon: React.ReactNode; on: string }[] = [
    { key: 'heading', label: 'Headings', icon: <Heading className="w-3 h-3" />, on: 'bg-red-50 text-red-700 border-red-300' },
    { key: 'paragraph', label: 'Paragraphs', icon: <AlignLeft className="w-3 h-3" />, on: 'bg-emerald-50 text-emerald-700 border-emerald-300' },
    { key: 'key_value', label: 'Key-Values', icon: <Key className="w-3 h-3" />, on: 'bg-amber-50 text-amber-700 border-amber-300' },
    { key: 'table', label: 'Tables', icon: <TableIcon className="w-3 h-3" />, on: 'bg-blue-50 text-blue-700 border-blue-300' },
    { key: 'image', label: 'Images', icon: <ImageIcon className="w-3 h-3" />, on: 'bg-purple-50 text-purple-700 border-purple-300' },
  ];

  const inspected = hoveredElement || document.elements.find((e) => e.id === selectedElementId) || null;

  return (
    <div className="flex flex-col h-full bg-white border border-slate-200/90 rounded-xl overflow-hidden shadow-xs">
      {/* Sticky toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-slate-50 border-b border-slate-200 text-xs shrink-0">
        <div className="flex items-center space-x-1.5 flex-wrap gap-y-1">
          <span className="text-slate-600 font-semibold flex items-center space-x-1 mr-1">
            <Layers className="w-3.5 h-3.5 text-slate-500" />
            <span>Layers</span>
          </span>
          {filterChips.map((chip) => (
            <button
              key={chip.key}
              onClick={() => toggleFilter(chip.key)}
              className={`flex items-center space-x-1 px-2.5 py-1 rounded-md transition-all font-semibold border ${
                activeFilters[chip.key]
                  ? `${chip.on} shadow-xs`
                  : 'bg-white text-slate-400 border-slate-200 hover:text-slate-700'
              }`}
            >
              {chip.icon}
              <span>{chip.label}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center space-x-2">
          <span className="hidden sm:flex items-center space-x-1 text-slate-500 font-medium">
            <FileText className="w-3.5 h-3.5" />
            <span>{pages.length} page{pages.length === 1 ? '' : 's'}</span>
          </span>
          <button
            onClick={() => setShowLabels((v) => !v)}
            className={`px-2.5 py-1 rounded-lg border transition-colors shadow-xs font-semibold ${
              showLabels ? 'bg-white text-slate-700 border-slate-200' : 'bg-white text-slate-400 border-slate-200'
            }`}
            title="Toggle type labels"
          >
            Labels
          </button>
          <button
            onClick={() => setShowBoxes((v) => !v)}
            className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-lg border transition-colors shadow-xs font-semibold ${
              showBoxes ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-600 border-slate-200'
            }`}
            title={showBoxes ? 'Hide regions' : 'Show regions'}
          >
            {showBoxes ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>Regions</span>
          </button>
        </div>
      </div>

      {/* Scrollable multi-page canvas */}
      <div className="flex-1 overflow-y-auto bg-slate-100" onClick={() => onSelectElement(null)}>
        {pages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 p-8">
            <Info className="w-8 h-8 mb-2 text-slate-300" />
            <p className="text-sm font-medium">No page preview available</p>
          </div>
        ) : (
          <div className="mx-auto max-w-[860px] px-4 sm:px-6 py-6 space-y-8">
            {pages.map((pg) => {
              const pageEls = (elementsByPage.get(pg.page) || []).filter(passesFilter);
              return (
                <div key={pg.page} className="scroll-mt-4">
                  {/* Page header */}
                  <div className="flex items-center justify-between mb-2 px-0.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Page {pg.page} <span className="text-slate-400">of {pages.length}</span>
                    </span>
                    <span className="text-[11px] text-slate-400 font-medium">
                      {(elementsByPage.get(pg.page) || []).length} regions
                    </span>
                  </div>

                  {/* Page image with overlays */}
                  <div className="relative w-full bg-white rounded-lg overflow-hidden border border-slate-200 shadow-sm select-none">
                    <img
                      src={pg.dataUrl}
                      alt={`Page ${pg.page}`}
                      className="w-full h-auto block"
                      draggable={false}
                    />
                    {pageEls.map((el) => {
                      const colors = getTypeColor(el.type);
                      const isSelected = selectedElementId === el.id;
                      const isHovered = hoveredElement?.id === el.id;
                      const style = {
                        top: `${(el.bbox.ymin / 1000) * 100}%`,
                        left: `${(el.bbox.xmin / 1000) * 100}%`,
                        width: `${((el.bbox.xmax - el.bbox.xmin) / 1000) * 100}%`,
                        height: `${((el.bbox.ymax - el.bbox.ymin) / 1000) * 100}%`,
                      };
                      return (
                        <div
                          key={el.id}
                          id={`bbox-${el.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectElement(isSelected ? null : el.id);
                          }}
                          onMouseEnter={() => setHoveredElement(el)}
                          onMouseLeave={() => setHoveredElement(null)}
                          style={style}
                          className={`absolute cursor-pointer transition-all duration-150 border-2 rounded-[2px] ${
                            isSelected
                              ? 'border-blue-600 ring-4 ring-blue-500/30 bg-blue-500/20 z-20'
                              : isHovered
                                ? `${colors.border} ${colors.bg} z-10`
                                : `${colors.border} ${colors.bg} opacity-80 hover:opacity-100`
                          }`}
                        >
                          {showLabels && (
                            <div
                              className={`absolute -top-3 left-0 px-1.5 py-0.5 rounded text-[9px] font-bold tracking-wider uppercase shadow-xs whitespace-nowrap ${colors.badge}`}
                            >
                              {el.label || el.type}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Inspector status bar */}
      <div className="p-3 bg-white border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 shrink-0">
        {inspected ? (
          <div className="flex items-center space-x-2 min-w-0">
            <span className={`font-bold uppercase tracking-wider shrink-0 ${getTypeColor(inspected.type).text}`}>
              {inspected.label || inspected.type}
            </span>
            <span className="text-slate-800 font-medium truncate">
              {inspected.text ||
                inspected.tableData?.title ||
                (inspected.keyValue ? `${inspected.keyValue.key} = ${inspected.keyValue.value}` : 'Structured block')}
            </span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-mono border border-slate-200 shrink-0">
              {Math.round(inspected.confidence * 100)}%
            </span>
          </div>
        ) : (
          <span>Scroll to read every page. Click any highlighted region to inspect it.</span>
        )}
      </div>
    </div>
  );
};
