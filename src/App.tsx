import React, { useState } from 'react';
import { Header } from './components/Header';
import { VisualLayoutViewer } from './components/VisualLayoutViewer';
import { StructureInspector } from './components/StructureInspector';
import { DocumentUploader } from './components/DocumentUploader';
import { ProcessingOverlay } from './components/ProcessingOverlay';
import { SAMPLE_DOCUMENTS } from './utils/sampleDocuments';
import { generateDocxBlob, downloadDocx } from './utils/docxExport';
import type { OcrProgress } from './services/ocrEngine';
import type { DoclingDocument, ActiveTab, SampleDoc } from './types';
import { CheckCircle2, FileText, Download, UploadCloud } from 'lucide-react';

export default function App() {
  // Default to pre-loaded rich financial document sample
  const [currentDoc, setCurrentDoc] = useState<DoclingDocument | null>(SAMPLE_DOCUMENTS[0].data);
  const [activeTab, setActiveTab] = useState<ActiveTab>('visual');
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [ocrProgress, setOcrProgress] = useState<OcrProgress | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const isProcessing = ocrProgress !== null;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleExportDocx = async () => {
    if (!currentDoc) return;
    setIsExporting(true);
    try {
      // Client-side docx generation with TableFormer styling
      const blob = await generateDocxBlob(currentDoc);
      const filename = currentDoc.metadata.filename.replace(/\.[^/.]+$/, '') + '.docx';
      downloadDocx(blob, filename);
      showToast(`Successfully exported ${filename}`);
    } catch (err: any) {
      console.error('Export failed, trying server-side route:', err);
      try {
        const response = await fetch('/api/export-docx', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(currentDoc)
        });
        if (!response.ok) throw new Error('Server export failed');
        const blob = await response.blob();
        downloadDocx(blob, currentDoc.metadata.filename.replace(/\.[^/.]+$/, '') + '.docx');
        showToast(`Exported ${currentDoc.metadata.filename}.docx`);
      } catch (fallbackErr: any) {
        alert('Failed to generate DOCX file: ' + (fallbackErr.message || err.message));
      }
    } finally {
      setIsExporting(false);
    }
  };

  const handleDocumentParsed = (doc: DoclingDocument) => {
    setCurrentDoc(doc);
    setOcrProgress(null);
    setIsUploadModalOpen(false);
    setActiveTab('visual');
    setSelectedElementId(null);
    showToast(`Extracted ${doc.summary.totalWords} words from ${doc.metadata.filename}`);
  };

  const handleSelectSample = (sample: SampleDoc) => {
    setCurrentDoc(sample.data);
    setActiveTab('visual');
    setSelectedElementId(null);
    setIsUploadModalOpen(false);
    showToast(`Loaded sample: ${sample.name}`);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col font-sans selection:bg-blue-500 selection:text-white">
      {/* Top Navigation Bar */}
      <Header
        currentDoc={currentDoc}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenUpload={() => setIsUploadModalOpen(true)}
        onExportDocx={handleExportDocx}
        isExporting={isExporting}
      />

      {/* Main Content Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 flex flex-col gap-4">
        {currentDoc ? (
          <>
            {/* Document Quick Metadata Strip */}
            <div className="bg-white border border-slate-200/90 shadow-xs rounded-xl px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center space-x-3 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-sm text-slate-900 truncate max-w-xs sm:max-w-md">
                      {currentDoc.metadata.filename}
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-medium border border-slate-200">
                      {currentDoc.metadata.fileType.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex items-center space-x-3 text-xs text-slate-500 mt-0.5">
                    <span>{currentDoc.elements.length} elements</span>
                    <span>•</span>
                    <span>{currentDoc.metadata.pageCount} page{currentDoc.metadata.pageCount === 1 ? '' : 's'}</span>
                    <span>•</span>
                    <span>{(currentDoc.metadata.processingTimeMs / 1000).toFixed(1)}s to process</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setIsUploadModalOpen(true)}
                  className="px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-200 shadow-xs transition-colors flex items-center space-x-1.5"
                >
                  <UploadCloud className="w-3.5 h-3.5 text-slate-500" />
                  <span>Change Document</span>
                </button>
                <button
                  onClick={handleExportDocx}
                  disabled={isExporting}
                  className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors flex items-center space-x-1.5 disabled:opacity-50"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isExporting ? 'Exporting...' : 'Export DOCX'}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 flex-1 min-h-[calc(100vh-12rem)]">
              {/* Left Column: Visual Document Canvas & Bounding Boxes */}
              <div className="lg:col-span-7 flex flex-col min-h-[520px] lg:min-h-0">
                <VisualLayoutViewer
                  document={currentDoc}
                  selectedElementId={selectedElementId}
                  onSelectElement={setSelectedElementId}
                />
              </div>

              {/* Right Column: Structure Inspector (Tree, TableFormer, Export, Code) */}
              <div className="lg:col-span-5 flex flex-col min-h-[520px] lg:min-h-0">
                <StructureInspector
                  document={currentDoc}
                  activeTab={activeTab}
                  onTabChange={setActiveTab}
                  selectedElementId={selectedElementId}
                  onSelectElement={setSelectedElementId}
                  onExportDocx={handleExportDocx}
                  isExporting={isExporting}
                />
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center p-4">
            <DocumentUploader
              onDocumentParsed={handleDocumentParsed}
              onSelectSample={handleSelectSample}
              onProgress={setOcrProgress}
            />
          </div>
        )}
      </main>

      {/* Upload Modal */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          <div className="relative max-w-4xl w-full">
            <button
              onClick={() => setIsUploadModalOpen(false)}
              className="absolute -top-3 -right-3 z-50 w-8 h-8 rounded-full bg-white hover:bg-slate-100 text-slate-600 flex items-center justify-center border border-slate-200 shadow-md font-bold text-xs"
            >
              ✕
            </button>
            <DocumentUploader
              onDocumentParsed={handleDocumentParsed}
              onSelectSample={handleSelectSample}
              onProgress={setOcrProgress}
              onClose={() => setIsUploadModalOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Processing Overlay with real OCR progress */}
      {isProcessing && <ProcessingOverlay progress={ocrProgress} />}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center space-x-2.5 px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-semibold shadow-xl animate-in fade-in slide-in-from-bottom-3 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
