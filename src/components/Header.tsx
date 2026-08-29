import React from 'react';
import {
  FileText,
  FileCode,
  Download,
  UploadCloud,
  Grid,
  Table as TableIcon
} from 'lucide-react';
import type { DoclingDocument, ActiveTab } from '../types';

interface HeaderProps {
  currentDoc: DoclingDocument | null;
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  onOpenUpload: () => void;
  onExportDocx: () => void;
  isExporting: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentDoc,
  activeTab,
  onTabChange,
  onOpenUpload,
  onExportDocx,
  isExporting
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Identity */}
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-xs">
              <div className="w-3.5 h-3.5 border-2 border-white rotate-45 transform"></div>
            </div>
            <div className="flex items-center space-x-3">
              <span className="font-bold text-lg text-slate-900 tracking-tight">
                Docling<span className="text-blue-600">.ai</span>
              </span>
              <div className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full bg-slate-100 text-[11px] font-medium text-slate-600 border border-slate-200">
                v2.4.0 • Open Source
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          {currentDoc && (
            <div className="hidden md:flex items-center space-x-1 bg-slate-100/80 p-1 rounded-xl border border-slate-200/80">
              <button
                id="tab-visual"
                onClick={() => onTabChange('visual')}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'visual'
                    ? 'bg-white text-blue-600 shadow-xs border border-slate-200/60'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
              >
                <Grid className="w-3.5 h-3.5" />
                <span>Visual Layout</span>
              </button>

              <button
                id="tab-tree"
                onClick={() => onTabChange('tree')}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'tree'
                    ? 'bg-white text-blue-600 shadow-xs border border-slate-200/60'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
              >
                <FileCode className="w-3.5 h-3.5" />
                <span>Structure Tree</span>
              </button>

              <button
                id="tab-tables"
                onClick={() => onTabChange('tables')}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'tables'
                    ? 'bg-white text-blue-600 shadow-xs border border-slate-200/60'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
              >
                <TableIcon className="w-3.5 h-3.5" />
                <span>Tables ({currentDoc.tables.length})</span>
              </button>

              <button
                id="tab-export"
                onClick={() => onTabChange('export')}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'export'
                    ? 'bg-white text-blue-600 shadow-xs border border-slate-200/60'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
              >
                <Download className="w-3.5 h-3.5" />
                <span>Exports</span>
              </button>
            </div>
          )}

          {/* Action Buttons & Status */}
          <div className="flex items-center space-x-2.5">
            {/* Local & private status */}
            <div className="hidden lg:flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700">
              <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
              <span className="text-[10px] font-semibold uppercase tracking-wider">Local &amp; Private</span>
            </div>

            {currentDoc && (
              <button
                id="header-export-docx-btn"
                onClick={onExportDocx}
                disabled={isExporting}
                className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-xs transition-all disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isExporting ? 'Generating DOCX...' : 'Download .docx'}</span>
              </button>
            )}

            <button
              id="header-upload-btn"
              onClick={onOpenUpload}
              className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-all"
            >
              <UploadCloud className="w-3.5 h-3.5" />
              <span>Upload Doc</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
