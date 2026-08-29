import React, { useState, useRef, useEffect } from 'react';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  RotateCcw,
  Eye,
  EyeOff,
  Layers,
  Table as TableIcon,
  Heading,
  AlignLeft,
  Key,
  Info,
  Check
} from 'lucide-react';
import type { DoclingDocument, DoclingElement, ElementType } from '../types';

interface VisualLayoutViewerProps {
  document: DoclingDocument;
  selectedElementId: string | null;
  onSelectElement: (id: string | null) => void;
}

export const VisualLayoutViewer: React.FC<VisualLayoutViewerProps> = ({
  document,
  selectedElementId,
  onSelectElement
}) => {
  const [zoom, setZoom] = useState(1);
  const [showBoxes, setShowBoxes] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [activeFilters, setActiveFilters] = useState<Record<string, boolean>>({
    heading: true,
    title: true,
    paragraph: true,
    table: true,
    key_value: true,
    caption: true,
    code: true
  });
  const [hoveredElement, setHoveredElement] = useState<DoclingElement | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const toggleFilter = (type: string) => {
    setActiveFilters(prev => ({ ...prev, [type]: !prev[type] }));
  };

  const handleZoom = (delta: number) => {
    setZoom(prev => Math.min(Math.max(0.5, prev + delta), 2.5));
  };

  const resetZoom = () => setZoom(1);

  // Color mapping based on element type
  const getTypeColor = (type: ElementType) => {
    switch (type) {
      case 'title':
      case 'heading':
        return {
          bg: 'bg-red-500/15',
          border: 'border-red-500',
          borderHover: 'hover:border-red-600',
          badge: 'bg-red-600 text-white',
          text: 'text-red-700',
          chipActive: 'bg-red-50 text-red-700 border-red-300 shadow-xs'
        };
      case 'table':
        return {
          bg: 'bg-blue-500/15',
          border: 'border-blue-500',
          borderHover: 'hover:border-blue-600',
          badge: 'bg-blue-600 text-white',
          text: 'text-blue-700',
          chipActive: 'bg-blue-50 text-blue-700 border-blue-300 shadow-xs'
        };
      case 'key_value':
        return {
          bg: 'bg-amber-500/15',
          border: 'border-amber-500',
          borderHover: 'hover:border-amber-600',
          badge: 'bg-amber-600 text-white',
          text: 'text-amber-700',
          chipActive: 'bg-amber-50 text-amber-700 border-amber-300 shadow-xs'
        };
      case 'code':
      case 'caption':
        return {
          bg: 'bg-cyan-500/15',
          border: 'border-cyan-500',
          borderHover: 'hover:border-cyan-600',
          badge: 'bg-cyan-600 text-white',
          text: 'text-cyan-700',
          chipActive: 'bg-cyan-50 text-cyan-700 border-cyan-300 shadow-xs'
        };
      default:
        return {
          bg: 'bg-emerald-500/15',
          border: 'border-emerald-500',
          borderHover: 'hover:border-emerald-600',
          badge: 'bg-emerald-600 text-white',
          text: 'text-emerald-700',
          chipActive: 'bg-emerald-50 text-emerald-700 border-emerald-300 shadow-xs'
        };
    }
  };

  // Filter elements to display
  const visibleElements = document.elements.filter(el => {
    if (!showBoxes) return false;
    if (el.type === 'title' || el.type === 'heading') return activeFilters.heading || activeFilters.title;
    return activeFilters[el.type] !== false;
  });

  return (
    <div className="flex flex-col h-full bg-white border border-slate-200/90 rounded-xl overflow-hidden shadow-xs">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-slate-50 border-b border-slate-200 text-xs">
        {/* Layer Filters */}
        <div className="flex items-center space-x-1.5 overflow-x-auto py-1">
          <span className="text-slate-600 font-semibold flex items-center space-x-1 mr-1">
            <Layers className="w-3.5 h-3.5 text-slate-500" />
            <span>Layers:</span>
          </span>

          <button
            onClick={() => toggleFilter('heading')}
            className={`flex items-center space-x-1 px-2.5 py-1 rounded-md transition-all font-semibold border ${
              activeFilters.heading
                ? 'bg-red-50 text-red-700 border-red-300 shadow-xs'
                : 'bg-white text-slate-500 border-slate-200 hover:text-slate-700'
            }`}
          >
            <Heading className="w-3 h-3" />
            <span>Headings</span>
          </button>

          <button
            onClick={() => toggleFilter('table')}
            className={`flex items-center space-x-1 px-2.5 py-1 rounded-md transition-all font-semibold border ${
              activeFilters.table
                ? 'bg-blue-50 text-blue-700 border-blue-300 shadow-xs'
                : 'bg-white text-slate-500 border-slate-200 hover:text-slate-700'
            }`}
          >
            <TableIcon className="w-3 h-3" />
            <span>Tables</span>
          </button>

          <button
            onClick={() => toggleFilter('paragraph')}
            className={`flex items-center space-x-1 px-2.5 py-1 rounded-md transition-all font-semibold border ${
              activeFilters.paragraph
                ? 'bg-emerald-50 text-emerald-700 border-emerald-300 shadow-xs'
                : 'bg-white text-slate-500 border-slate-200 hover:text-slate-700'
            }`}
          >
            <AlignLeft className="w-3 h-3" />
            <span>Paragraphs</span>
          </button>

          <button
            onClick={() => toggleFilter('key_value')}
            className={`flex items-center space-x-1 px-2.5 py-1 rounded-md transition-all font-semibold border ${
              activeFilters.key_value
                ? 'bg-amber-50 text-amber-700 border-amber-300 shadow-xs'
                : 'bg-white text-slate-500 border-slate-200 hover:text-slate-700'
            }`}
          >
            <Key className="w-3 h-3" />
            <span>Key-Values</span>
          </button>
        </div>

        {/* Zoom & View Controls */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowBoxes(!showBoxes)}
            className={`p-1.5 rounded-lg border transition-colors shadow-xs ${
              showBoxes
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900'
            }`}
            title={showBoxes ? 'Hide Bounding Boxes' : 'Show Bounding Boxes'}
          >
            {showBoxes ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          </button>

          <div className="flex items-center bg-white rounded-lg p-0.5 border border-slate-200 shadow-xs">
            <button
              onClick={() => handleZoom(-0.15)}
              className="p-1 text-slate-600 hover:text-slate-900 rounded hover:bg-slate-100 transition-colors"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 font-mono text-[11px] text-slate-700 font-medium min-w-10 text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => handleZoom(0.15)}
              className="p-1 text-slate-600 hover:text-slate-900 rounded hover:bg-slate-100 transition-colors"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={resetZoom}
              className="p-1 text-slate-400 hover:text-slate-700 rounded hover:bg-slate-100 transition-colors border-l border-slate-200 ml-0.5"
              title="Reset Zoom"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Canvas Viewer */}
      <div
        ref={containerRef}
        className="flex-1 overflow-auto p-4 sm:p-8 flex items-center justify-center bg-slate-100 relative"
      >
        <div
          className="relative transition-transform duration-100 ease-out origin-center select-none shadow-md rounded-lg overflow-hidden border border-slate-200 bg-white"
          style={{
            transform: `scale(${zoom})`,
            maxWidth: '100%'
          }}
        >
          {/* Document Base Image / Scan Preview */}
          {document.previewImageUrl ? (
            <img
              src={document.previewImageUrl}
              alt={document.metadata.filename}
              className="w-full max-w-[800px] h-auto block"
            />
          ) : (
            <div className="w-[750px] h-[950px] bg-white p-8 flex flex-col justify-center items-center text-slate-400">
              <Info className="w-8 h-8 mb-2 text-slate-300" />
              <p className="text-sm font-medium">Document Render View</p>
            </div>
          )}

          {/* Interactive Bounding Box Overlays */}
          {visibleElements.map(el => {
            const colors = getTypeColor(el.type);
            const isSelected = selectedElementId === el.id;
            const isHovered = hoveredElement?.id === el.id;

            // Normalized coordinates (0-1000 to percentages)
            const top = `${(el.bbox.ymin / 1000) * 100}%`;
            const left = `${(el.bbox.xmin / 1000) * 100}%`;
            const height = `${((el.bbox.ymax - el.bbox.ymin) / 1000) * 100}%`;
            const width = `${((el.bbox.xmax - el.bbox.xmin) / 1000) * 100}%`;

            return (
              <div
                key={el.id}
                id={`bbox-${el.id}`}
                onClick={e => {
                  e.stopPropagation();
                  onSelectElement(isSelected ? null : el.id);
                }}
                onMouseEnter={() => setHoveredElement(el)}
                onMouseLeave={() => setHoveredElement(null)}
                style={{ top, left, width, height }}
                className={`absolute cursor-pointer transition-all duration-150 border-2 rounded-xs ${
                  isSelected
                    ? 'border-blue-600 ring-4 ring-blue-500/30 bg-blue-500/20 z-20 shadow-md'
                    : isHovered
                    ? `${colors.border} ${colors.bg} z-10 scale-[1.005]`
                    : `${colors.border} ${colors.bg} opacity-85 hover:opacity-100`
                }`}
              >
                {/* Element Type Badge */}
                {showLabels && (
                  <div
                    className={`absolute -top-3 left-1 px-1.5 py-0.2 rounded text-[9px] font-bold tracking-wider uppercase shadow-xs flex items-center space-x-1 ${colors.badge}`}
                  >
                    <span>{el.label || el.type}</span>
                    {el.tableData && (
                      <span className="opacity-90 font-mono">
                        ({el.tableData.rowCount}x{el.tableData.colCount})
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Floating Info Tooltip / Inspector Status Bar */}
      <div className="p-3 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between text-xs text-slate-500">
        <div className="flex items-center space-x-3">
          {hoveredElement || selectedElementId ? (
            (() => {
              const el = hoveredElement || document.elements.find(e => e.id === selectedElementId);
              if (!el) return null;
              const color = getTypeColor(el.type);
              return (
                <div className="flex items-center space-x-2">
                  <span className={`font-bold uppercase tracking-wider ${color.text}`}>
                    {el.label || el.type}:
                  </span>
                  <span className="text-slate-800 font-medium truncate max-w-md">
                    {el.text || el.tableData?.title || (el.keyValue ? `${el.keyValue.key} = ${el.keyValue.value}` : 'Structured block')}
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-mono border border-slate-200">
                    Conf: {Math.round(el.confidence * 100)}%
                  </span>
                </div>
              );
            })()
          ) : (
            <span>Hover or click any highlighted region on the page to inspect layout block.</span>
          )}
        </div>

        <div className="text-[11px] text-slate-500 font-mono">
          {document.elements.length} layout elements • {document.tables.length} tables recovered
        </div>
      </div>
    </div>
  );
};
