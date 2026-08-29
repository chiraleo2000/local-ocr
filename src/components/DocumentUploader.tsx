import React, { useState, useRef, useCallback } from 'react';
import {
  UploadCloud,
  FileText,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet,
  Layers,
  ArrowRight,
  ShieldCheck,
  Loader2,
} from 'lucide-react';
import { SAMPLE_DOCUMENTS } from '../utils/sampleDocuments';
import { parseDocumentLocally, type OcrProgress } from '../services/ocrEngine';
import type { SampleDoc, DoclingDocument } from '../types';

interface DocumentUploaderProps {
  onDocumentParsed: (doc: DoclingDocument) => void;
  onSelectSample: (sample: SampleDoc) => void;
  onProgress?: (p: OcrProgress | null) => void;
  onClose?: () => void;
}

const ACCEPTED = '.pdf,.png,.jpg,.jpeg,.webp,.bmp,.tiff';

export const DocumentUploader: React.FC<DocumentUploaderProps> = ({
  onDocumentParsed,
  onSelectSample,
  onProgress,
  onClose,
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [localProgress, setLocalProgress] = useState<OcrProgress | null>(null);
  const [language, setLanguage] = useState<string>('tha+eng');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const LANGUAGES: { value: string; label: string }[] = [
    { value: 'tha+eng', label: 'Thai + English' },
    { value: 'tha', label: 'Thai (ไทย)' },
    { value: 'eng', label: 'English' },
    { value: 'eng+tha+chi_sim', label: 'Thai + English + Chinese' },
    { value: 'jpn+eng', label: 'Japanese + English' },
    { value: 'kor+eng', label: 'Korean + English' },
  ];

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) processFile(e.dataTransfer.files[0]);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) processFile(e.target.files[0]);
  };

  const processFile = useCallback(
    async (file: File) => {
      setUploadError(null);

      const valid =
        /\.(pdf|png|jpe?g|webp|bmp|tiff?)$/i.test(file.name) ||
        file.type === 'application/pdf' ||
        file.type.startsWith('image/');

      if (!valid) {
        setUploadError('Unsupported file. Choose a PDF or an image (PNG, JPG, WEBP, BMP, TIFF).');
        return;
      }

      setBusy(true);
      try {
        const doc = await parseDocumentLocally(
          file,
          (p) => {
            setLocalProgress(p);
            onProgress?.(p);
          },
          { languages: language },
        );
        onDocumentParsed(doc);
        onClose?.();
      } catch (err: any) {
        console.error('Local OCR failed:', err);
        setUploadError(err?.message || 'Could not read this document. Try another file.');
      } finally {
        setBusy(false);
        setLocalProgress(null);
        onProgress?.(null);
      }
    },
    [onDocumentParsed, onProgress, onClose, language],
  );

  const pct = localProgress ? Math.round(localProgress.overall * 100) : 0;

  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 max-w-3xl mx-auto shadow-sm">
      {/* Title */}
      <div className="text-center max-w-xl mx-auto mb-6">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold mb-3">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>100% local &amp; private — no API key, nothing leaves your device</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          Convert a document to text &amp; DOCX
        </h2>
        <p className="text-sm text-slate-600 mt-2">
          Drop a PDF or image below. Text is extracted right in your browser with open-source OCR.
        </p>
      </div>

      {/* Language selector */}
      <div className="flex items-center justify-center gap-2 mb-4">
        <label htmlFor="ocr-language" className="text-xs font-semibold text-slate-600">
          Document language
        </label>
        <select
          id="ocr-language"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          disabled={busy}
          className="text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg px-3 py-1.5 shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-500/40 disabled:opacity-50"
        >
          {LANGUAGES.map((l) => (
            <option key={l.value} value={l.value}>
              {l.label}
            </option>
          ))}
        </select>
      </div>

      <p className="text-center text-[11px] text-slate-400 mb-4 max-w-md mx-auto">
        Text extraction (incl. Thai) is reliable. Table &amp; figure detection is best-effort and works
        best on clean, high-resolution scans.
      </p>

      {/* Drop zone — the single, obvious primary action */}
      <button
        type="button"
        id="drop-zone"
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => !busy && fileInputRef.current?.click()}
        disabled={busy}
        className={`w-full block border-2 border-dashed rounded-2xl p-10 text-center transition-all duration-200 ${
          busy
            ? 'border-blue-300 bg-blue-50/50 cursor-wait'
            : dragActive
              ? 'border-blue-500 bg-blue-50/70 scale-[1.01] cursor-copy'
              : 'border-slate-300 hover:border-blue-400 bg-slate-50/60 hover:bg-blue-50/40 cursor-pointer'
        }`}
      >
        <input
          ref={fileInputRef}
          id="document-file-input"
          type="file"
          accept={ACCEPTED}
          className="hidden"
          onChange={handleChange}
          disabled={busy}
        />

        {busy ? (
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center mb-4 text-blue-600">
              <Loader2 className="w-8 h-8 animate-spin" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1">
              {localProgress?.message || 'Reading your document…'}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              {localProgress && localProgress.totalPages > 1
                ? `Page ${localProgress.page} of ${localProgress.totalPages}`
                : 'This runs entirely on your device'}
            </p>
            <div className="w-full max-w-sm h-2 rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full bg-blue-600 transition-all duration-300"
                style={{ width: `${Math.max(4, pct)}%` }}
              />
            </div>
            <span className="text-[11px] text-slate-500 mt-1.5 font-mono">{pct}%</span>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 rounded-2xl bg-blue-600 flex items-center justify-center mb-4 text-white shadow-sm">
              <UploadCloud className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-1">
              Drag &amp; drop your file here
            </h3>
            <p className="text-xs text-slate-500 mb-5">
              PDF, PNG, JPG, WEBP, BMP or TIFF
            </p>
            <span className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition-colors">
              <FileText className="w-4 h-4" />
              <span>Choose a file</span>
            </span>
          </div>
        )}
      </button>

      {/* Error */}
      {uploadError && (
        <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 flex items-center space-x-2 text-red-700 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}

      {/* Samples */}
      <div className="mt-8 pt-6 border-t border-slate-200">
        <div className="flex items-center space-x-2 mb-4">
          <Sparkles className="w-4 h-4 text-blue-600" />
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Or explore a sample document
          </h4>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {SAMPLE_DOCUMENTS.map((sample) => (
            <button
              key={sample.id}
              id={`sample-btn-${sample.id}`}
              onClick={() => {
                onSelectSample(sample);
                onClose?.();
              }}
              disabled={busy}
              className="group flex items-start space-x-3.5 p-3.5 rounded-xl bg-slate-50/80 hover:bg-white border border-slate-200 hover:border-blue-400 text-left transition-all hover:shadow-sm disabled:opacity-50"
            >
              <div className="w-14 h-18 rounded-lg bg-white overflow-hidden border border-slate-200 shrink-0 relative flex items-center justify-center">
                <img
                  src={sample.thumbnailUrl}
                  alt={sample.name}
                  className="w-full h-full object-cover object-top opacity-95 group-hover:scale-105 transition-transform"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-1.5 mb-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                    {sample.category}
                  </span>
                  <span className="text-[11px] text-emerald-700 font-semibold">
                    {sample.data.tables.length} Tables
                  </span>
                </div>
                <h5 className="text-xs font-bold text-slate-800 truncate group-hover:text-blue-600 transition-colors">
                  {sample.name}
                </h5>
                <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">{sample.description}</p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all self-center shrink-0" />
            </button>
          ))}
        </div>
      </div>

      {/* Capabilities */}
      <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
          <div className="flex items-center space-x-2 text-xs font-bold text-blue-700 mb-1">
            <FileText className="w-3.5 h-3.5" />
            <span>Text &amp; Layout OCR</span>
          </div>
          <p className="text-[11px] text-slate-600">
            Detects titles, headings, paragraphs, and key-value lines with positions.
          </p>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
          <div className="flex items-center space-x-2 text-xs font-bold text-purple-700 mb-1">
            <Layers className="w-3.5 h-3.5" />
            <span>Multi-page PDFs</span>
          </div>
          <p className="text-[11px] text-slate-600">
            Renders and reads each page locally with pdf.js — no upload needed.
          </p>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
          <div className="flex items-center space-x-2 text-xs font-bold text-emerald-700 mb-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>DOCX &amp; Markdown</span>
          </div>
          <p className="text-[11px] text-slate-600">
            Export a clean Word document or Markdown from the extracted content.
          </p>
        </div>
      </div>
    </div>
  );
};
