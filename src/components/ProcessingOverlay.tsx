import React from 'react';
import { Loader2, ShieldCheck } from 'lucide-react';
import type { OcrProgress } from '../services/ocrEngine';

interface ProcessingOverlayProps {
  filename?: string;
  progress?: OcrProgress | null;
}

const STAGE_LABEL: Record<OcrProgress['stage'], string> = {
  loading: 'Preparing document',
  rendering: 'Rendering pages',
  recognizing: 'Reading text',
  assembling: 'Building structure',
  done: 'Finishing up',
};

export const ProcessingOverlay: React.FC<ProcessingOverlayProps> = ({ filename, progress }) => {
  const pct = progress ? Math.round(progress.overall * 100) : 0;
  const stageLabel = progress ? STAGE_LABEL[progress.stage] : 'Working…';

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 max-w-md w-full shadow-2xl text-center">
        <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center mx-auto mb-5 text-blue-600">
          <Loader2 className="w-7 h-7 animate-spin" />
        </div>

        <h3 className="text-lg font-bold text-slate-900 mb-1">{stageLabel}</h3>
        <p className="text-xs text-slate-500 mb-1 truncate max-w-xs mx-auto font-mono">
          {filename || 'Document'}
        </p>
        <p className="text-xs text-slate-500 mb-5">
          {progress?.message}
          {progress && progress.totalPages > 1 ? ` · page ${progress.page}/${progress.totalPages}` : ''}
        </p>

        {/* Real progress bar */}
        <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
          <div
            className="h-full bg-blue-600 transition-all duration-300"
            style={{ width: `${Math.max(4, pct)}%` }}
          />
        </div>
        <span className="text-[11px] text-slate-500 mt-1.5 inline-block font-mono">{pct}%</span>

        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-center space-x-2 text-[11px] text-slate-500">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Running locally with open-source OCR — nothing is uploaded</span>
        </div>
      </div>
    </div>
  );
};
