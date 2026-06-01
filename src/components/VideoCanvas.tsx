import React, { useState, useRef, useEffect } from 'react';
import { VideoFilter, TextOverlay } from '../types';
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Volume2, 
  VolumeX, 
  RotateCcw, 
  Maximize2,
  ListFilter,
  Move
} from 'lucide-react';

interface VideoCanvasProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  isPlaying: boolean;
  onPlayPause: () => void;
  onStep: (seconds: number) => void;
  volume: number;
  onVolumeChange: (vol: number) => void;
  isMuted: boolean;
  onMuteToggle: () => void;
  loop: boolean;
  onLoopToggle: () => void;
  activeFilter: VideoFilter;
  onFilterChange: (filter: VideoFilter) => void;
  overlays: TextOverlay[];
  selectedOverlayId: string | null;
  onUpdateOverlay: (id: string, updated: Partial<TextOverlay>) => void;
  onSelectOverlay: (id: string | null) => void;
  hasVideoLoaded: boolean;
}

const FILTERS: { name: string; value: VideoFilter; desc: string }[] = [
  { name: '✨ Original', value: 'none', desc: 'No modifications' },
  { name: '🔘 Grayscale', value: 'grayscale', desc: 'Sleek black & white' },
  { name: '🍂 Vintage Sepia', value: 'sepia', desc: 'Classic warm antique' },
  { name: '🎞️ Cinematic', value: 'cinematic', desc: 'High saturation & contrast' },
  { name: '❄️ Cold Ice', value: 'cool', desc: 'Cyanized cool tone' },
  { name: '☀️ Golden Warmth', value: 'warm', desc: 'Sunny saturated glow' },
  { name: '🌈 Hue Shift', value: 'hueshift', desc: 'Trippy cycle effect' },
  { name: '🧪 Invert Colors', value: 'invert', desc: 'X-ray negative colorway' },
  { name: '🌫️ Gaussian Blur', value: 'blur', desc: 'Soft outer focus blur' },
];

export const VideoCanvas: React.FC<VideoCanvasProps> = ({
  canvasRef,
  videoRef,
  isPlaying,
  onPlayPause,
  onStep,
  volume,
  onVolumeChange,
  isMuted,
  onMuteToggle,
  loop,
  onLoopToggle,
  activeFilter,
  onFilterChange,
  overlays,
  selectedOverlayId,
  onUpdateOverlay,
  onSelectOverlay,
  hasVideoLoaded,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Translate relative page coordinates to canvas ratio coordinates
  const handleCanvasInteraction = (clientX: number, clientY: number) => {
    if (!canvasRef.current || !selectedOverlayId) return;
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    
    // Bounds check
    const rawX = clientX - rect.left;
    const rawY = clientY - rect.top;
    
    const x = Math.max(0, Math.min(1, rawX / rect.width));
    const y = Math.max(0, Math.min(1, rawY / rect.height));
    
    onUpdateOverlay(selectedOverlayId, { x, y });
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!hasVideoLoaded) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Check if an overlay is clicked, otherwise we select nothing or the closest one
    const rect = canvas.getBoundingClientRect();
    const clickX = (e.clientX - rect.left) / rect.width;
    const clickY = (e.clientY - rect.top) / rect.height;

    // Is there any overlay close to this click point?
    let matchedOverlayId: string | null = null;
    let minDistance = 0.12; // activation threshold

    overlays.forEach(ov => {
      const dist = Math.sqrt(Math.pow(ov.x - clickX, 2) + Math.pow(ov.y - clickY, 2));
      if (dist < minDistance) {
        minDistance = dist;
        matchedOverlayId = ov.id;
      }
    });

    if (matchedOverlayId) {
      onSelectOverlay(matchedOverlayId);
    }

    setIsDragging(true);
    handleCanvasInteraction(e.clientX, e.clientY);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging || !selectedOverlayId) return;
    handleCanvasInteraction(e.clientX, e.clientY);
  };

  useEffect(() => {
    const handleMouseUp = () => {
      setIsDragging(false);
    };
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  // Frame stepper help
  const handlePrevFrame = () => onStep(-0.05);
  const handleNextFrame = () => onStep(0.05);

  return (
    <div className="flex-1 bg-[#050506] flex flex-col min-w-0 relative" id="center-editor-container">
      {/* Visual Canvas Display Frame */}
      <div 
        ref={containerRef}
        className="flex-1 flex items-center justify-center p-6 relative overflow-hidden select-none"
      >
        {hasVideoLoaded ? (
          <div className="relative group/canvas flex flex-col items-center">
            {/* Draggable Active Pointer Overlay Indicator */}
            {selectedOverlayId && (
              <div className="absolute top-2 left-2 bg-indigo-600/95 text-white px-2.5 py-1 rounded text-[10px] font-medium z-10 flex items-center gap-1.5 shadow-lg shadow-indigo-500/20">
                <Move size={10} className="animate-pulse" /> Drag on canvas to reposition text layer
              </div>
            )}
            
            <canvas
              ref={canvasRef}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              id="editor-preview-canvas"
              className={`rounded-lg border border-white/10 shadow-2xl transition-all duration-300 max-h-[70vh] bg-black ${
                selectedOverlayId ? 'cursor-move ring-2 ring-indigo-500/50 border-indigo-500' : 'cursor-pointer'
              }`}
            />
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center p-8 max-w-md bg-[#0c0c0e] border border-white/5 rounded-2xl shadow-xl">
            <div className="w-14 h-14 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-4">
              <Play size={24} className="text-indigo-400 stroke-[2] ml-0.5" />
            </div>
            <h3 className="text-sm font-semibold text-white tracking-wider uppercase">Preview Monitor Offline</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Drag a local video file inside the Media Assets library, or load one of our beautiful pre-bundled sandbox environments to activate WebGL real-time frame compositing.
            </p>
          </div>
        )}
      </div>

      {/* Embedded Controls & Quick Sound Filters (Vanguard Foot toolbar) */}
      <div className="bg-[#0c0c0e] border-t border-white/5 px-4 h-14 flex shrink-0 flex-col sm:flex-row gap-4 justify-between items-center text-slate-300">
        
        {/* Playback Controls Row */}
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrevFrame}
            disabled={!hasVideoLoaded}
            title="Step Back (-1 Frame)"
            className="p-2 hover:bg-white/10 rounded-lg transition text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
          >
            <SkipBack size={14} />
          </button>

          <button
            onClick={onPlayPause}
            disabled={!hasVideoLoaded}
            title={isPlaying ? 'Pause space' : 'Play space'}
            className={`w-9 h-9 flex items-center justify-center rounded-full text-white transition disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer ${
              isPlaying ? 'bg-indigo-550 hover:bg-indigo-500' : 'bg-indigo-600 hover:bg-indigo-550'
            }`}
          >
            {isPlaying ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" className="ml-0.5" />}
          </button>

          <button
            onClick={handleNextFrame}
            disabled={!hasVideoLoaded}
            title="Step Forward (+1 Frame)"
            className="p-2 hover:bg-white/10 rounded-lg transition text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
          >
            <SkipForward size={14} />
          </button>

          <span className="text-[10px] bg-white/5 px-2 py-0.5 border border-white/10 rounded text-slate-400 font-mono">
            0.05s Step
          </span>
        </div>

        {/* Filters Quick Action Bar (Pristine layout) */}
        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto max-w-[340px] px-1 scrollbar-none py-1.5 sm:py-0 border-white/5 border border-dashed rounded-lg p-1 bg-[#050506]">
          <span className="text-[9px] text-slate-500 uppercase font-bold tracking-widest px-2 flex items-center gap-1 shrink-0">
            <ListFilter size={10} /> Filters
          </span>
          <div className="flex gap-1">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                onClick={() => onFilterChange(f.value)}
                title={f.desc}
                className={`text-[9px] font-bold px-2 py-1.5 rounded transition shrink-0 cursor-pointer ${
                  activeFilter === f.value
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                {(f.name.split(' ')[1] || f.name).toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Audio Volume Mixer */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={onMuteToggle}
            className="p-2 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition cursor-pointer"
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted || volume === 0 ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={isMuted ? 0 : volume}
            onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
            className="w-16 h-1 rounded-lg bg-white/10"
            title={`Volume: ${(volume * 100).toFixed(0)}%`}
          />

          {/* Loop toggle */}
          <button
            onClick={onLoopToggle}
            className={`p-1.5 rounded-lg transition border text-xs flex items-center gap-1.5 cursor-pointer ${
              loop
                ? 'bg-emerald-950/40 border-emerald-500 text-emerald-400 shadow-md shadow-emerald-500/10'
                : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/20'
            }`}
            title="Loop Active Clips"
          >
            <RotateCcw size={11} className={loop ? 'animate-spin' : ''} />
            <span className="text-[9px] font-bold uppercase font-sans">Loop</span>
          </button>
        </div>

      </div>
    </div>
  );
};
