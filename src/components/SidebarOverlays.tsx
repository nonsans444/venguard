import React from 'react';
import { TextOverlay } from '../types';
import { 
  Plus, 
  Trash2, 
  Type, 
  Settings, 
  Sliders, 
  Maximize, 
  AlignLeft, 
  Clock, 
  Languages 
} from 'lucide-react';

interface SidebarOverlaysProps {
  overlays: TextOverlay[];
  selectedOverlayId: string | null;
  videoDuration: number;
  onSelectOverlay: (id: string | null) => void;
  onAddOverlay: () => void;
  onUpdateOverlay: (id: string, updated: Partial<TextOverlay>) => void;
  onDeleteOverlay: (id: string) => void;
}

const FONT_FAMILIES = [
  { name: 'Sans-Serif (Inter)', value: 'sans-serif' },
  { name: 'Monospace (JetBrains)', value: "monospace" },
  { name: 'Display (Space Grotesk)', value: 'Space Grotesk, sans-serif' },
  { name: 'Serif (Playfair)', value: 'serif' },
  { name: 'Impact / Dynamic', value: 'Impact, sans-serif' },
];

const COLORS_PRESETS = [
  '#ffffff', // White
  '#ffeb3b', // Yellow
  '#ff5722', // Red/Orange
  '#00e676', // Green
  '#00b0ff', // Blue
  '#f50057', // Pink
  '#000000', // Black
];

const BG_COLOR_PRESETS = [
  { name: 'Transparent', value: 'transparent' },
  { name: 'Dark Semi', value: 'rgba(0,0,0,0.5)' },
  { name: 'Solid Black', value: '#000000' },
  { name: 'Frosted Blue', value: 'rgba(59,130,246,0.3)' },
];

export const SidebarOverlays: React.FC<SidebarOverlaysProps> = ({
  overlays,
  selectedOverlayId,
  videoDuration,
  onSelectOverlay,
  onAddOverlay,
  onUpdateOverlay,
  onDeleteOverlay,
}) => {
  const activeOverlay = overlays.find(o => o.id === selectedOverlayId);

  // Quick alignment helpers
  const handleQuickAlign = (align: string) => {
    if (!activeOverlay) return;
    let x = 0.5;
    let y = 0.5;

    switch (align) {
      case 'TL': x = 0.1; y = 0.15; break;
      case 'TC': x = 0.5; y = 0.15; break;
      case 'TR': x = 0.9; y = 0.15; break;
      case 'ML': x = 0.1; y = 0.5; break;
      case 'MC': x = 0.5; y = 0.5; break;
      case 'MR': x = 0.9; y = 0.5; break;
      case 'BL': x = 0.1; y = 0.85; break;
      case 'BC': x = 0.5; y = 0.85; break;
      case 'BR': x = 0.9; y = 0.85; break;
    }
    onUpdateOverlay(activeOverlay.id, { x, y });
  };

  return (
    <div className="w-72 bg-[#0c0c0e] border-l border-white/5 flex flex-col h-full text-slate-300 font-sans" id="sidebar-overlays">
      {/* Sidebar Header */}
      <div className="p-4 border-b border-white/5 flex items-center justify-between h-14 shrink-0">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-indigo-600 rounded-lg text-white">
            <Type size={16} />
          </div>
          <span className="font-semibold tracking-wide text-white font-sans text-xs uppercase">Text Overlays</span>
        </div>
        <button
          onClick={onAddOverlay}
          className="p-1.5 bg-white/5 hover:bg-indigo-600 hover:text-white rounded-lg transition duration-200 text-indigo-400 border border-white/10 cursor-pointer"
          title="Add Text Overlay"
        >
          <Plus size={14} />
        </button>
      </div>

      {/* Overlay Selection Area */}
      <div className="p-4 border-b border-white/5 flex flex-col gap-2 max-h-[160px] overflow-y-auto shrink-0">
        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Overlays Layer ({overlays.length})</label>
        
        {overlays.length === 0 ? (
          <div className="text-center text-xs text-slate-500 py-3 bg-[#08080a] rounded-lg border border-white/5">
            No overlays on screen. Click "+" to create.
          </div>
        ) : (
          <div className="flex flex-col gap-1.5">
            {overlays.map((ov, index) => {
              const works = ov.id === selectedOverlayId;
              return (
                <div
                  key={ov.id}
                  onClick={() => onSelectOverlay(ov.id)}
                  className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition ${
                    works 
                      ? 'bg-indigo-950/40 border-indigo-500 border text-white' 
                      : 'bg-white/5 border-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate flex-1 min-w-0">
                    <span className="text-[10px] bg-white/10 px-1.5 py-0.5 rounded text-slate-400 uppercase font-bold shrink-0">
                      T{index + 1}
                    </span>
                    <span className="text-xs truncate font-medium">
                      {ov.text || '(empty text)'}
                    </span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteOverlay(ov.id);
                    }}
                    className="p-1 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded ml-2 cursor-pointer"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Overlay Configuration Controls */}
      {activeOverlay ? (
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
          <div className="flex items-center gap-1.5 text-indigo-400 border-b border-white/5 pb-2 shrink-0">
            <Settings size={13} />
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Style Controls</span>
          </div>

          {/* Text Input */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-semibold text-slate-400">Display Text</label>
            <textarea
              value={activeOverlay.text}
              onChange={(e) => onUpdateOverlay(activeOverlay.id, { text: e.target.value })}
              className="w-full bg-[#131316] border border-white/10 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 resize-none h-16"
              placeholder="Enter text..."
            />
          </div>

          {/* Quick Real Estate Alignments */}
          <div className="flex flex-col gap-1.5">
            <span className="text-[11px] font-semibold text-slate-400 flex items-center justify-between">
              <span>Quick Align</span>
              <span className="text-[9px] text-slate-500">Or drag on video preview!</span>
            </span>
            <div className="grid grid-cols-3 gap-1 bg-[#131316] p-1 rounded-lg border border-white/10">
              {['TL', 'TC', 'TR', 'ML', 'MC', 'MR', 'BL', 'BC', 'BR'].map(align => (
                <button
                  key={align}
                  onClick={() => handleQuickAlign(align)}
                  className="bg-white/5 hover:bg-indigo-600 hover:text-white text-slate-300 text-[10px] py-1 rounded transition border border-white/5 cursor-pointer"
                >
                  {align}
                </button>
              ))}
            </div>
          </div>

          {/* Precise XY Manual Controls */}
          <div className="grid grid-cols-2 gap-2 bg-[#08080a] p-2.5 rounded-lg border border-white/5">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] text-slate-500">X coordinate</label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={activeOverlay.x}
                onChange={(e) => onUpdateOverlay(activeOverlay.id, { x: parseFloat(e.target.value) })}
                className="w-full"
              />
              <span className="text-[10px] text-slate-400 font-mono text-center">{(activeOverlay.x * 100).toFixed(0)}%</span>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] text-slate-500">Y coordinate</label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={activeOverlay.y}
                onChange={(e) => onUpdateOverlay(activeOverlay.id, { y: parseFloat(e.target.value) })}
                className="w-full"
              />
              <span className="text-[10px] text-slate-400 font-mono text-center">{(activeOverlay.y * 100).toFixed(0)}%</span>
            </div>
          </div>

          {/* Typography */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-semibold text-slate-400">Font Style</label>
            <select
              value={activeOverlay.fontFamily}
              onChange={(e) => onUpdateOverlay(activeOverlay.id, { fontFamily: e.target.value })}
              className="w-full bg-[#131316] border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-indigo-500"
            >
              {FONT_FAMILIES.map(font => (
                <option key={font.value} value={font.value}>{font.name}</option>
              ))}
            </select>
          </div>

          {/* Size */}
          <div className="flex flex-col gap-1">
            <div className="flex justify-between text-xs text-slate-400">
              <span className="font-semibold text-slate-400 text-[11px]">Font Size</span>
              <span className="font-mono text-xs">{activeOverlay.fontSize}px</span>
            </div>
            <input
              type="range"
              min="10"
              max="90"
              step="1"
              value={activeOverlay.fontSize}
              onChange={(e) => onUpdateOverlay(activeOverlay.id, { fontSize: parseInt(e.target.value) })}
              className="w-full"
            />
          </div>

          {/* Color & Presets */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-semibold text-slate-400">Text Color</label>
            <div className="flex gap-1.5 flex-wrap items-center mt-1">
              {COLORS_PRESETS.map(color => (
                <button
                  key={color}
                  onClick={() => onUpdateOverlay(activeOverlay.id, { color })}
                  style={{ backgroundColor: color }}
                  className={`w-5 h-5 rounded-full border border-white/10 cursor-pointer transition ${
                    activeOverlay.color === color ? 'ring-2 ring-indigo-500 border-white scale-110' : ''
                  }`}
                  title={color}
                />
              ))}
              <input
                type="color"
                value={activeOverlay.color}
                onChange={(e) => onUpdateOverlay(activeOverlay.id, { color: e.target.value })}
                className="w-5 h-5 rounded-full border-none cursor-pointer bg-transparent"
              />
            </div>
          </div>

          {/* Background Highlight Presets */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-semibold text-slate-400">Background Wrap</label>
            <div className="flex flex-wrap gap-1">
              {BG_COLOR_PRESETS.map(bg => (
                <button
                  key={bg.value}
                  onClick={() => onUpdateOverlay(activeOverlay.id, { backgroundColor: bg.value })}
                  className={`text-[10px] px-2 py-1 rounded transition border cursor-pointer ${
                    activeOverlay.backgroundColor === bg.value
                      ? 'bg-indigo-600 text-white border-indigo-500'
                      : 'bg-white/5 border-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {bg.name}
                </button>
              ))}
            </div>
          </div>

          {/* Text Shadow */}
          <div className="flex items-center justify-between bg-[#08080a] p-2.5 rounded-lg border border-white/5">
            <span className="text-[11px] font-semibold text-slate-400">Text Shadow Backdrop</span>
            <button
              onClick={() => onUpdateOverlay(activeOverlay.id, { shadow: !activeOverlay.shadow })}
              className={`w-9 h-5 rounded-full transition-colors relative duration-200 outline-none cursor-pointer ${
                activeOverlay.shadow ? 'bg-indigo-600' : 'bg-white/10'
              }`}
            >
              <span
                className={`w-3.5 h-3.5 bg-white rounded-full absolute top-[3px] transition-all duration-200 ${
                  activeOverlay.shadow ? 'left-[18px]' : 'left-[3px]'
                }`}
              />
            </button>
          </div>

          {/* Overlay Timing Bounds */}
          <div className="border-white/5 border bg-[#131316] rounded-lg p-3 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-400">Always Visible</span>
              <button
                onClick={() => {
                  const global = !activeOverlay.isGlobal;
                  onUpdateOverlay(activeOverlay.id, { 
                    isGlobal: global,
                    startTime: 0,
                    endTime: videoDuration || 5
                  });
                }}
                className={`w-9 h-5 rounded-full transition-colors relative duration-200 outline-none cursor-pointer ${
                  activeOverlay.isGlobal ? 'bg-indigo-600' : 'bg-white/10'
                }`}
              >
                <span
                  className={`w-3.5 h-3.5 bg-white rounded-full absolute top-[3px] transition-all duration-200 ${
                    activeOverlay.isGlobal ? 'left-[18px]' : 'left-[3px]'
                  }`}
                />
              </button>
            </div>

            {!activeOverlay.isGlobal && (
              <div className="flex flex-col gap-2 border-t border-white/5 pt-2.5">
                <span className="text-[10px] text-slate-500 uppercase tracking-widest flex items-center gap-1">
                  <Clock size={10} /> Visibility Interval
                </span>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <label className="text-[10px] text-slate-500">Show at (s)</label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max={videoDuration || 100}
                      value={activeOverlay.startTime}
                      onChange={(e) => onUpdateOverlay(activeOverlay.id, { startTime: parseFloat(e.target.value) || 0 })}
                      className="w-full bg-[#08080a] border border-white/10 rounded p-1 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500">Hide at (s)</label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max={videoDuration || 100}
                      value={activeOverlay.endTime}
                      onChange={(e) => onUpdateOverlay(activeOverlay.id, { endTime: parseFloat(e.target.value) || 5 })}
                      className="w-full bg-[#08080a] border border-white/10 rounded p-1 text-white font-mono"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-slate-500">
          <AlignLeft size={28} className="text-slate-600 mb-2" />
          <p className="text-xs">Select any text layer above or click the "+" button to create a customizable visual text overlay on the canvas.</p>
        </div>
      )}
    </div>
  );
};
