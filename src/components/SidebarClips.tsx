import React, { useRef } from 'react';
import { VideoClip } from '../types';
import { 
  Scissors, 
  Trash2, 
  Video, 
  Plus, 
  Sparkles, 
  Clock, 
  BadgeHelp,
  FileVideo
} from 'lucide-react';

interface SidebarClipsProps {
  fileName: string;
  duration: number;
  clips: VideoClip[];
  activeClipIndex: number;
  currentTime: number;
  onSelectClip: (index: number) => void;
  onSplit: () => void;
  onDeleteClip: (index: number) => void;
  onFileUpload: (file: File) => void;
  onLoadSample: (url: string, name: string) => void;
}

const SAMPLE_VIDEOS = [
  {
    name: "🚗 Tokyo Highway (Short)",
    url: "https://assets.mixkit.co/videos/preview/mixkit-tokyo-street-at-night-with-neon-lights-and-cars-4089-large.mp4",
  },
  {
    name: "🏔️ Serene Mountains",
    url: "https://assets.mixkit.co/videos/preview/mixkit-forest-stream-in-the-sunlight-529-large.mp4",
  },
  {
    name: "🌊 Ocean Waves",
    url: "https://assets.mixkit.co/videos/preview/mixkit-waves-crashing-on-rocks-from-above-4876-large.mp4",
  }
];

export const SidebarClips: React.FC<SidebarClipsProps> = ({
  fileName,
  duration,
  clips,
  activeClipIndex,
  currentTime,
  onSelectClip,
  onSplit,
  onDeleteClip,
  onFileUpload,
  onLoadSample,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    const ms = Math.floor((secs % 1) * 100);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('video/')) {
      onFileUpload(file);
    }
  };

  return (
    <div className="w-72 bg-[#0c0c0e] border-r border-white/5 flex flex-col h-full text-slate-300 font-sans" id="sidebar-clips">
      {/* Header Visual */}
      <div className="p-4 border-b border-white/5 flex items-center justify-between h-14 shrink-0">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-indigo-600 rounded-lg text-white">
            <Video size={16} />
          </div>
          <span className="font-semibold tracking-wide text-white font-sans text-xs uppercase">Media Assets</span>
        </div>
      </div>

      {/* Upload/Source Section */}
      <div className="p-4 border-b border-white/5 flex flex-col gap-3 shrink-0">
        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Video Source</label>
        
        {/* Drag/Drop Box */}
        <div
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className="cursor-pointer border border-dashed border-white/10 hover:border-indigo-500/50 rounded-xl p-4 text-center transition bg-white/5 flex flex-col items-center justify-center gap-2 hover:bg-white/10"
        >
          <FileVideo size={24} className="text-slate-400" />
          <span className="text-xs font-medium text-slate-300">Drag & drop video, or click</span>
          <span className="text-[9px] text-slate-500">Supports standard video files</span>
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onFileUpload(file);
            }}
          />
        </div>

        {/* Loaded Info */}
        {fileName ? (
          <div className="bg-white/5 px-3 py-2 rounded-lg border border-white/10">
            <p className="text-xs font-semibold text-indigo-400 truncate" title={fileName}>
              📄 {fileName}
            </p>
            <p className="text-[10px] text-slate-500 mt-1 flex justify-between">
              <span>Duration:</span>
              <span className="font-mono text-slate-300">{formatTime(duration)}</span>
            </p>
          </div>
        ) : (
          <div className="text-xs text-slate-400 text-center py-1.5 bg-white/5 rounded-lg border border-white/5">
            No custom video loaded yet
          </div>
        )}

        {/* Demo Samples */}
        <div className="flex flex-col gap-1.5 mt-1">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1">
            <Sparkles size={10} className="text-amber-500" /> Quick Sandbox Samples
          </span>
          {SAMPLE_VIDEOS.map((sample, idx) => (
            <button
              key={idx}
              onClick={() => onLoadSample(sample.url, sample.name)}
              className="text-left text-xs bg-white/5 hover:bg-white/10 active:bg-black/40 px-3 py-2 rounded-lg text-slate-300 border border-white/5 hover:border-white/10 transition truncate w-full flex items-center gap-1.5 cursor-pointer"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
              {sample.name}
            </button>
          ))}
        </div>
      </div>

      {/* Clip Cut / Splitting Tools */}
      <div className="p-4 border-b border-white/5 flex flex-col gap-2.5 shrink-0">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Clips Management</span>
        <button
          onClick={onSplit}
          disabled={!duration}
          className="w-full bg-white/5 hover:bg-indigo-600 hover:text-white disabled:opacity-40 disabled:hover:bg-white/5 disabled:hover:text-slate-400 disabled:cursor-not-allowed text-slate-300 font-bold text-xs px-3 py-2.5 rounded-lg border border-white/10 flex items-center justify-center gap-2 transition cursor-pointer"
        >
          <Scissors size={13} className="text-indigo-400 group-hover:text-white" />
          Split Clip at Playhead
        </button>
        <div className="text-[9px] text-slate-500 leading-relaxed flex items-start gap-1">
          <BadgeHelp size={12} className="shrink-0 mt-0.5" />
          <span>Click on clip items below, then drag their respective edge points on the timeline footer track to trim boundaries.</span>
        </div>
      </div>

      {/* Core Clip Listing (Scrollable) */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">
          Arranged Blocks ({clips.length})
        </span>

        {clips.length === 0 ? (
          <div className="text-xs text-center text-slate-500 py-6">
            Upload or select a video to begin.
          </div>
        ) : (
          clips.map((clip, idx) => {
            const isActive = idx === activeClipIndex;
            return (
              <div
                key={clip.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelectClip(idx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    onSelectClip(idx);
                  }
                }}
                className={`group flex items-center justify-between p-2.5 rounded-lg border text-left cursor-pointer transition ${
                  isActive
                    ? 'bg-indigo-950/40 border-indigo-500 text-white shadow-lg shadow-indigo-500/10'
                    : 'bg-white/5 border-white/5 hover:border-white/10 hover:bg-white/10 text-slate-300'
                }`}
              >
                <div className="flex flex-col gap-0.5">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold">
                      Clip {idx + 1}
                    </span>
                    {isActive && (
                      <span className="px-1.5 py-0.5 text-[8px] bg-indigo-600 text-white rounded font-bold uppercase tracking-wider">
                        Active
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                    <Clock size={10} />
                    {formatTime(clip.start)} - {formatTime(clip.end)}
                  </span>
                </div>

                <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition">
                  {clips.length > 1 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteClip(idx);
                      }}
                      title="Delete Clip Segment"
                      className="p-1 hover:bg-red-500/10 hover:text-red-400 rounded transition text-slate-400 cursor-pointer"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
