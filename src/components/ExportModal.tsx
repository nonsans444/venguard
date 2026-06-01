import React, { useState } from 'react';
import { 
  Download, 
  X, 
  Settings, 
  Loader2, 
  CheckCircle, 
  Tv, 
  Smartphone, 
  Instagram 
} from 'lucide-react';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartExport: (aspectRatio: 'fit' | '16-9' | '9-16' | '1-1') => void;
  isExporting: boolean;
  exportProgress: number; // 0 to 100
  exportedUrl: string | null;
  exportError: string | null;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  onStartExport,
  isExporting,
  exportProgress,
  exportedUrl,
  exportError,
}) => {
  const [aspectRatio, setAspectRatio] = useState<'fit' | '16-9' | '9-16' | '1-1'>('fit');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div 
        className="w-full max-w-md bg-[#0c0c0e] border border-white/5 rounded-2xl shadow-2xl p-6 relative text-slate-300 font-sans"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button unless we are actively rendering */}
        {!isExporting && (
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-white transition p-1.5 hover:bg-white/5 rounded-full cursor-pointer"
          >
            <X size={16} />
          </button>
        )}

        {/* Header */}
        <div className="flex items-center gap-2 mb-4">
          <Settings className="text-indigo-400" size={18} />
          <h2 className="text-sm font-semibold text-white tracking-wider uppercase">Export Master Project</h2>
        </div>

        {/* State 1: Choose settings and begin */}
        {!isExporting && !exportedUrl && (
          <div className="flex flex-col gap-4">
            <p className="text-xs text-slate-400 leading-relaxed">
              Your edits, trimmed clips, active filters, and customized subtitle layers will be baked directly into an offline WebM canvas container. Select your desired export layout below:
            </p>

            {/* Aspect Ratio Cards List */}
            <div className="flex flex-col gap-2">
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">Layout Ratio</span>
              <div className="grid grid-cols-2 gap-2">
                
                {/* Ratio: Fit (Native) */}
                <button
                  onClick={() => setAspectRatio('fit')}
                  className={`flex flex-col items-center gap-2 p-3 rounded-xl border text-center transition cursor-pointer ${
                    aspectRatio === 'fit'
                      ? 'bg-indigo-600/10 border-indigo-500 text-white'
                      : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10 hover:text-slate-200'
                  }`}
                >
                  <Tv size={16} />
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold">Native Ratio</span>
                    <span className="text-[9px] text-slate-500 mt-0.5">Preserve container dimensions</span>
                  </div>
                </button>

                {/* Ratio: 16:9 Landscape */}
                <button
                  onClick={() => setAspectRatio('16-9')}
                  className={`flex flex-col items-center gap-2 p-3 rounded-xl border text-center transition cursor-pointer ${
                    aspectRatio === '16-9'
                      ? 'bg-indigo-600/10 border-indigo-500 text-white'
                      : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10 hover:text-slate-200'
                  }`}
                >
                  <Tv size={16} />
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold">16:9 HD</span>
                    <span className="text-[9px] text-slate-500 mt-0.5">Widescreen / TV / YouTube</span>
                  </div>
                </button>

                {/* Ratio: 9:16 Vertical */}
                <button
                  onClick={() => setAspectRatio('9-16')}
                  className={`flex flex-col items-center gap-2 p-3 rounded-xl border text-center transition cursor-pointer ${
                    aspectRatio === '9-16'
                      ? 'bg-indigo-600/10 border-indigo-500 text-white'
                      : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10 hover:text-slate-200'
                  }`}
                >
                  <Smartphone size={16} />
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold">9:16 Vertical</span>
                    <span className="text-[9px] text-slate-500 mt-0.5">TikTok / Shorts / Reels</span>
                  </div>
                </button>

                {/* Ratio: 1:1 Square */}
                <button
                  onClick={() => setAspectRatio('1-1')}
                  className={`flex flex-col items-center gap-2 p-3 rounded-xl border text-center transition cursor-pointer ${
                    aspectRatio === '1-1'
                      ? 'bg-indigo-600/10 border-indigo-500 text-white'
                      : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10 hover:text-slate-200'
                  }`}
                >
                  <Instagram size={16} />
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold">1:1 Square</span>
                    <span className="text-[9px] text-slate-500 mt-0.5">Instagram grid post</span>
                  </div>
                </button>

              </div>
            </div>

            <p className="text-[9px] text-slate-500 leading-normal border-t border-dashed border-white/5 pt-3">
              💡 <b>Rendering environment context:</b> The synthesis pipeline runs entirely client-side. Please keep this browser window focused during compilation to ensure perfect frame and audio track synchronization.
            </p>

            {/* Action Trigger */}
            <button
              onClick={() => onStartExport(aspectRatio)}
              className="w-full bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-bold text-xs py-2.5 rounded-lg transition duration-200 flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20 cursor-pointer"
            >
              <Download size={14} /> Start Master Render
            </button>
          </div>
        )}

        {/* State 2: Actively recording/encoding */}
        {isExporting && (
          <div className="flex flex-col items-center justify-center text-center py-6 gap-4">
            <Loader2 className="text-indigo-500 animate-spin" size={32} />
            <div className="flex flex-col gap-1 w-full">
              <span className="text-xs font-semibold text-white">Baking Frame Buffer...</span>
              <span className="text-[10px] text-slate-500">Processing chronological stream on WebGL surface</span>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden border border-white/5 mt-2">
              <div 
                className="bg-indigo-500 h-full transition-all duration-300"
                style={{ width: `${exportProgress}%` }}
              />
            </div>
            <span className="text-xs font-mono font-bold text-indigo-400">{exportProgress.toFixed(0)}% Complete</span>

            <p className="text-[10px] text-slate-500 max-w-xs leading-relaxed">
              Recording clips sequentially. Your audio is combined automatically. Do not close this window.
            </p>
          </div>
        )}

        {/* State 3: Render completed, ready to trigger download */}
        {!isExporting && exportedUrl && (
          <div className="flex flex-col items-center justify-center text-center py-4 gap-4">
            <div className="w-12 h-12 rounded-full bg-emerald-950/40 border border-emerald-500 flex items-center justify-center text-emerald-400">
              <CheckCircle size={22} />
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-sm font-semibold text-white">Master Compile Complete</span>
              <span className="text-xs text-slate-400">Your custom render has been compiled into an offline WebM file.</span>
            </div>

            <div className="w-full flex flex-col gap-2 mt-2">
              <a
                href={exportedUrl}
                download="vanguard_masterpiece.webm"
                className="w-full bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-bold text-xs py-2.5 rounded-lg transition duration-200 flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/15 cursor-pointer"
              >
                <Download size={14} /> Download masterpieces output
              </a>

              <button
                onClick={onClose}
                className="w-full bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white font-bold text-xs py-2.5 rounded-lg border border-white/5 transition cursor-pointer"
              >
                Return to Editor Workspace
              </button>
            </div>
          </div>
        )}

        {/* Error Fallback */}
        {exportError && (
          <div className="mt-4 p-3 bg-red-950/20 border border-red-500/30 rounded-xl text-xs text-red-400 text-center">
            ⚠️ <b>Export issue:</b> {exportError}
          </div>
        )}
      </div>
    </div>
  );
};
