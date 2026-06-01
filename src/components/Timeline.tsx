import React, { useRef } from 'react';
import { VideoClip } from '../types';
import { 
  Clock, 
  ChevronsLeft, 
  ChevronsRight, 
  Maximize, 
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

interface TimelineProps {
  duration: number;
  currentTime: number;
  clips: VideoClip[];
  activeClipIndex: number;
  onScrub: (time: number) => void;
  onSelectClip: (idx: number) => void;
  onUpdateClipBounds: (start: number, end: number) => void;
  hasVideoLoaded: boolean;
}

export const Timeline: React.FC<TimelineProps> = ({
  duration,
  currentTime,
  clips,
  activeClipIndex,
  onScrub,
  onSelectClip,
  onUpdateClipBounds,
  hasVideoLoaded,
}) => {
  const barRef = useRef<HTMLDivElement>(null);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    const ms = Math.floor((secs % 1) * 100);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
  };

  const handleTimelineBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!hasVideoLoaded || !duration || !barRef.current) return;
    const rect = barRef.current.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    const targetTime = Math.max(0, Math.min(duration, ratio * duration));
    onScrub(targetTime);
  };

  const activeClip = clips[activeClipIndex];

  const handleStartTrimChange = (newVal: number) => {
    if (!activeClip) return;
    // Cap newVal below activeClip.end
    const startVal = Math.max(0, Math.min(activeClip.end - 0.1, newVal));
    onUpdateClipBounds(startVal, activeClip.end);
  };

  const handleEndTrimChange = (newVal: number) => {
    if (!activeClip) return;
    // Cap newVal above activeClip.start
    const endVal = Math.min(duration, Math.max(activeClip.start + 0.1, newVal));
    onUpdateClipBounds(activeClip.start, endVal);
  };

  // Safe percentages
  const activeStartPercent = activeClip ? (activeClip.start / (duration || 1)) * 100 : 0;
  const activeEndPercent = activeClip ? (activeClip.end / (duration || 1)) * 100 : 100;
  const playheadPercent = (currentTime / (duration || 1)) * 100;

  return (
    <div className="bg-[#0c0c0e] border-t border-white/5 px-6 py-5 flex flex-col gap-4 select-none shrink-0" id="timeline-controls-track">
      
      {/* Upper Time Indicators */}
      <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
        <div className="flex items-center gap-2">
          <Clock size={12} className="text-indigo-400" />
          <span className="text-white font-semibold text-xs">{formatTime(currentTime)}</span>
          <span className="text-slate-600">/</span>
          <span>{formatTime(duration)}</span>
        </div>

        {activeClip && (
          <div className="flex items-center gap-3 bg-white/5 px-3.5 py-1 rounded-full border border-white/10 text-[10px] tracking-wider font-mono">
            <span className="text-indigo-400 font-bold uppercase text-[9px]">TRIM TARGET:</span>
            <span>IN: <b className="text-white font-medium">{formatTime(activeClip.start)}</b></span>
            <span>OUT: <b className="text-white font-medium">{formatTime(activeClip.end)}</b></span>
            <span>SPAN: <b className="text-[#34d399] font-medium font-sans">{(activeClip.end - activeClip.start).toFixed(2)}s</b></span>
          </div>
        )}
      </div>

      {/* Embedded Slider Scrubber Control */}
      <div className="relative w-full">
        <input
          type="range"
          min="0"
          max={duration || 100}
          step="0.01"
          value={currentTime}
          disabled={!hasVideoLoaded}
          onChange={(e) => onScrub(parseFloat(e.target.value))}
          className="w-full h-2 rounded-lg cursor-pointer bg-white/10 accent-indigo-500 outline-none hover:accent-indigo-400 disabled:opacity-30 disabled:cursor-not-allowed"
          title="Manual Scrubber"
        />
      </div>

      {/* Horizontal Multi-Clip Block Visual Monitor Wrapper */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span className="text-[9px] uppercase font-bold tracking-widest text-slate-500">Visual Timeline track</span>
          <span className="text-[9px] uppercase tracking-widest text-[#6366f1]/85 font-mono">WebGL Blocks editor</span>
        </div>

        {/* Combined Relative Container of Rails */}
        <div 
          ref={barRef}
          onClick={handleTimelineBarClick}
          className={`w-full h-11 bg-[#050506] border border-white/5 rounded-xl relative overflow-hidden transition ${
            hasVideoLoaded ? 'cursor-ew-resize' : 'opacity-35 cursor-not-allowed'
          }`}
        >
          {/* Subtle 1-Second Grid Tick Marks */}
          {hasVideoLoaded && duration > 0 && (
            <div className="absolute inset-0 flex justify-between pointer-events-none opacity-20">
              {Array.from({ length: Math.min(30, Math.floor(duration)) }).map((_, i) => (
                <div 
                  key={i} 
                  className="h-2 w-[1px] bg-slate-400" 
                  style={{ left: `${(i / duration) * 100}%` }} 
                />
              ))}
            </div>
          )}

          {/* Render All Segment Blocks with Absolute Left & Width Percentages */}
          {hasVideoLoaded && clips.map((clip, idx) => {
            const left = (clip.start / duration) * 100;
            const width = ((clip.end - clip.start) / duration) * 100;
            const isSelected = idx === activeClipIndex;

            return (
              <div
                key={clip.id}
                onClick={(e) => {
                  e.stopPropagation(); // prevent seek
                  onSelectClip(idx);
                }}
                style={{ left: `${left}%`, width: `${width}%` }}
                className={`absolute top-1.5 bottom-1.5 rounded-lg border flex items-center justify-center cursor-pointer transition-all duration-200 ${
                  isSelected
                    ? 'bg-gradient-to-r from-indigo-600/90 to-indigo-500/90 border-indigo-400 text-white shadow-lg shadow-indigo-500/25 active:scale-95'
                    : 'bg-white/5 border-white/5 hover:border-white/10 hover:bg-white/10 text-slate-400'
                }`}
                title={`Clip ${idx + 1}`}
              >
                <span className="text-[9px] font-sans font-bold tracking-wider uppercase truncate max-w-full px-1.5 text-center drop-shadow-sm pointer-events-none select-none">
                  Asset {idx + 1}
                </span>

                {/* Sub-handle markers to visualize trimmer endpoints */}
                {isSelected && (
                  <>
                    <div className="absolute left-0 top-0 bottom-0 w-1 rounded-l bg-white border-r border-indigo-400" />
                    <div className="absolute right-0 top-0 bottom-0 w-1 rounded-r bg-white border-l border-indigo-400" />
                  </>
                )}
              </div>
            );
          })}

          {/* Visual Red vertical runner playhead indicator */}
          {hasVideoLoaded && duration > 0 && (
            <div 
              className="absolute top-0 bottom-0 w-[2px] bg-red-500 shadow-sm shadow-red-500/50 pointer-events-none z-10"
              style={{ left: `${playheadPercent}%` }}
            >
              <div className="absolute top-0 -translate-x-1/2 w-2 h-2 rounded-full bg-red-500" />
            </div>
          )}
        </div>
      </div>

      {/* Dual Handle Micro Trimming Controls Sub-section */}
      {hasVideoLoaded && activeClip ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#050506] p-3 rounded-xl border border-white/5 text-xs">
          
          {/* Left Trim Handle */}
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center text-slate-400">
              <span className="flex items-center gap-1 font-semibold select-none"><SlidersHorizontal size={11} className="text-indigo-400" /> IN-POINT TRIMMER</span>
              <span className="font-mono text-xs text-indigo-400">{formatTime(activeClip.start)}</span>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => handleStartTrimChange(activeClip.start - 0.5)}
                disabled={activeClip.start <= 0}
                className="bg-white/5 border border-white/10 p-1 text-slate-400 hover:text-white rounded disabled:opacity-20 cursor-pointer"
                title="Shift back -0.5s"
              >
                <ChevronLeft size={13} />
              </button>
              <input
                type="range"
                min="0"
                max={duration || 100}
                step="0.05"
                value={activeClip.start}
                onChange={(e) => handleStartTrimChange(parseFloat(e.target.value))}
                className="flex-1"
              />
              <button 
                onClick={() => handleStartTrimChange(activeClip.start + 0.5)}
                disabled={activeClip.start >= activeClip.end - 0.2}
                className="bg-white/5 border border-white/10 p-1 text-slate-400 hover:text-white rounded disabled:opacity-20 cursor-pointer"
                title="Shift forward +0.5s"
              >
                <ChevronRight size={13} />
              </button>
            </div>
          </div>

          {/* Right Trim Handle */}
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center text-slate-400">
              <span className="flex items-center gap-1 font-semibold select-none"><SlidersHorizontal size={11} className="text-indigo-400" /> OUT-POINT TRIMMER</span>
              <span className="font-mono text-xs text-indigo-400">{formatTime(activeClip.end)}</span>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => handleEndTrimChange(activeClip.end - 0.5)}
                disabled={activeClip.end <= activeClip.start + 0.2}
                className="bg-white/5 border border-white/10 p-1 text-slate-400 hover:text-white rounded disabled:opacity-20 cursor-pointer"
                title="Shift back -0.5s"
              >
                <ChevronLeft size={13} />
              </button>
              <input
                type="range"
                min="0"
                max={duration || 100}
                step="0.05"
                value={activeClip.end}
                onChange={(e) => handleEndTrimChange(parseFloat(e.target.value))}
                className="flex-1"
              />
              <button 
                onClick={() => handleEndTrimChange(activeClip.end + 0.5)}
                disabled={activeClip.end >= duration}
                className="bg-white/5 border border-white/10 p-1 text-slate-400 hover:text-white rounded disabled:opacity-20 cursor-pointer"
                title="Shift forward +0.5s"
              >
                <ChevronRight size={13} />
              </button>
            </div>
          </div>

        </div>
      ) : (
        <div className="text-center py-1 text-[11px] text-slate-500 select-none">
          {hasVideoLoaded ? 'Select a clip asset on the track above to tweak trimmer limits with precision.' : 'Upload or load a sample video to activate trimming sliders.'}
        </div>
      )}

    </div>
  );
};
