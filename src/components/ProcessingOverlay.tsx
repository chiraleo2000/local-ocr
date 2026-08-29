import React from 'react';
import {
  ShieldCheck,
  FileStack,
  ScanText,
  Table as TableIcon,
  Image as ImageIcon,
  Check,
  Loader2,
} from 'lucide-react';
import type { OcrProgress } from '../services/ocrEngine';

interface ProcessingOverlayProps {
  filename?: string;
  progress?: OcrProgress | null;
}

type Stage = OcrProgress['stage'];

const STEPS: { key: Stage; label: string; icon: React.ReactNode }[] = [
  { key: 'rendering', label: 'Render pages', icon: <FileStack className="w-4 h-4" /> },
  { key: 'recognizing', label: 'Read text', icon: <ScanText className="w-4 h-4" /> },
  { key: 'detecting', label: 'Find tables & figures', icon: <TableIcon className="w-4 h-4" /> },
  { key: 'assembling', label: 'Build document', icon: <Check className="w-4 h-4" /> },
];

// Order used to decide which steps are complete.
const STAGE_ORDER: Stage[] = ['loading', 'rendering', 'recognizing', 'detecting', 'assembling', 'done'];

export const ProcessingOverlay: React.FC<ProcessingOverlayProps> = ({ filename, progress }) => {
  const pct = progress ? Math.round(progress.overall * 100) : 0;
  const stage: Stage = progress?.stage ?? 'loading';
  const stageIdx = STAGE_ORDER.indexOf(stage);
  const thumbs = progress?.thumbnails ?? [];
  const activePage = progress?.page ?? 0;
  const found = progress?.found;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shrink-0">
              <Loader2 className="w-5 h-5 animate-spin" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-bold text-slate-900 leading-tight">Analyzing document</h3>
              <p className="text-xs text-slate-500 truncate font-mono">{filename || 'Document'}</p>
            </div>
            <div className="ml-auto text-right shrink-0">
              <div className="text-2xl font-bold text-slate-900 tabular-nums">{pct}%</div>
              {progress && progress.totalPages > 0 && (
                <div className="text-[11px] text-slate-500">
                  page {Math.min(activePage, progress.totalPages)}/{progress.totalPages}
                </div>
              )}
            </div>
          </div>

          {/* Progress bar */}
          <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden mt-4">
            <div
              className="h-full bg-blue-600 transition-all duration-300 ease-out"
              style={{ width: `${Math.max(4, pct)}%` }}
            />
          </div>
        </div>

        {/* Live page thumbnails — the visual heart of the overlay */}
        <div className="p-5 sm:p-6">
          {thumbs.length > 0 ? (
            <div className="flex space-x-2 overflow-x-auto pb-2 -mx-1 px-1">
              {thumbs.map((src, i) => {
                const pageNo = i + 1;
                const isActive = pageNo === activePage;
                const isDone = pageNo < activePage || stage === 'assembling' || stage === 'done';
                return (
                  <div
                    key={i}
                    className={`relative shrink-0 w-20 h-28 rounded-lg overflow-hidden border-2 transition-all ${
                      isActive
                        ? 'border-blue-500 ring-2 ring-blue-500/30 scale-[1.03]'
                        : isDone
                          ? 'border-emerald-400'
                          : 'border-slate-200 opacity-70'
                    }`}
                  >
                    <img src={src} alt={`Page ${pageNo}`} className="w-full h-full object-cover object-top" />
                    {isActive && (
                      <div className="absolute inset-0 bg-blue-500/10 flex items-center justify-center">
                        <Loader2 className="w-5 h-5 text-blue-600 animate-spin drop-shadow" />
                      </div>
                    )}
                    {isDone && !isActive && (
                      <div className="absolute top-1 right-1 w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                    )}
                    <span className="absolute bottom-0 inset-x-0 bg-slate-900/60 text-white text-[9px] text-center font-semibold py-0.5">
                      {pageNo}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="h-28 rounded-lg bg-slate-50 border border-dashed border-slate-200 flex items-center justify-center text-slate-400 text-xs">
              Preparing pages…
            </div>
          )}

          {/* Stepper */}
          <div className="flex items-center justify-between mt-5">
            {STEPS.map((step, i) => {
              const stepOrder = STAGE_ORDER.indexOf(step.key);
              const complete = stageIdx > stepOrder;
              const current = stage === step.key;
              return (
                <React.Fragment key={step.key}>
                  <div className="flex flex-col items-center text-center flex-1">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                        complete
                          ? 'bg-emerald-500 text-white'
                          : current
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      {complete ? <Check className="w-4 h-4" /> : step.icon}
                    </div>
                    <span
                      className={`text-[10px] mt-1.5 font-semibold leading-tight ${
                        current ? 'text-blue-700' : complete ? 'text-emerald-700' : 'text-slate-400'
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div className={`h-0.5 flex-1 mx-1 mb-4 rounded ${stageIdx > stepOrder ? 'bg-emerald-400' : 'bg-slate-200'}`} />
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* Live tallies */}
          {found && (
            <div className="grid grid-cols-3 gap-2 mt-5">
              <Stat icon={<ScanText className="w-3.5 h-3.5" />} label="Words" value={found.words} color="text-slate-700" />
              <Stat icon={<TableIcon className="w-3.5 h-3.5" />} label="Tables" value={found.tables} color="text-blue-700" />
              <Stat icon={<ImageIcon className="w-3.5 h-3.5" />} label="Figures" value={found.figures} color="text-emerald-700" />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-center space-x-2 text-[11px] text-slate-500">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Running locally — your document never leaves this device</span>
        </div>
      </div>
    </div>
  );
};

const Stat: React.FC<{ icon: React.ReactNode; label: string; value: number; color: string }> = ({
  icon,
  label,
  value,
  color,
}) => (
  <div className="rounded-lg bg-slate-50 border border-slate-200 p-2.5 text-center">
    <div className={`flex items-center justify-center space-x-1 ${color}`}>
      {icon}
      <span className="text-lg font-bold tabular-nums">{value}</span>
    </div>
    <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">{label}</span>
  </div>
);
