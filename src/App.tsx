import { useState, useRef, useEffect, useCallback } from 'react';
import { VideoClip, TextOverlay, VideoFilter } from './types';
import { SidebarClips } from './components/SidebarClips';
import { SidebarOverlays } from './components/SidebarOverlays';
import { VideoCanvas } from './components/VideoCanvas';
import { Timeline } from './components/Timeline';
import { ExportModal } from './components/ExportModal';
import { 
  Film, 
  Settings, 
  HelpCircle,
  FileDown
} from 'lucide-react';

export default function App() {
  // --- Core Media State ---
  const [videoSrc, setVideoSrc] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');
  const [duration, setDuration] = useState<number>(0);
  const [currentTime, setCurrentTime] = useState<number>(0);
  
  // --- Video Editor Blocks State ---
  const [clips, setClips] = useState<VideoClip[]>([]);
  const [activeClipIndex, setActiveClipIndex] = useState<number>(0);
  const [overlays, setOverlays] = useState<TextOverlay[]>([]);
  const [selectedOverlayId, setSelectedOverlayId] = useState<string | null>(null);
  
  // --- Playback Settings ---
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(0.8);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [loop, setLoop] = useState<boolean>(true);
  const [activeFilter, setActiveFilter] = useState<VideoFilter>('none');

  // --- Exporting States ---
  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<number>(0);
  const [exportedUrl, setExportedUrl] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [exportAspectRatio, setExportAspectRatio] = useState<'fit' | '16-9' | '9-16' | '1-1'>('fit');

  // --- HTML Elements Ref Hookers ---
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const requestRef = useRef<number | null>(null);

  // --- Quick Helper: Extract Active Clip bounds ---
  const getActiveClip = useCallback(() => {
    return clips[activeClipIndex] || { start: 0, end: duration };
  }, [clips, activeClipIndex, duration]);

  // --- Global Drawing routine for Video + Overlays + Filters ---
  const drawFrame = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < 2) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 1. Establish canvas dimensions based on chosen layout ratio
    let width = video.videoWidth || 640;
    let height = video.videoHeight || 360;

    let targetAspect = width / height;
    if (exportAspectRatio === '16-9') targetAspect = 16 / 9;
    else if (exportAspectRatio === '9-16') targetAspect = 9 / 16;
    else if (exportAspectRatio === '1-1') targetAspect = 1 / 1;

    // Fit canvas in its parent size perfectly but preserve target ratio bounds
    const maxW = 850;
    const maxH = 430;

    if (maxW / maxH > targetAspect) {
      canvas.height = maxH;
      canvas.width = maxH * targetAspect;
    } else {
      canvas.width = maxW;
      canvas.height = maxW / targetAspect;
    }

    const cw = canvas.width;
    const ch = canvas.height;

    // Clear Canvas frame
    ctx.clearRect(0, 0, cw, ch);

    // 2. Render letterboxed / centered video layer
    const vAspect = video.videoWidth / video.videoHeight;
    const cAspect = cw / ch;

    let dx = 0;
    let dy = 0;
    let dw = cw;
    let dh = ch;

    if (vAspect > cAspect) {
      dh = cw / vAspect;
      dy = (ch - dh) / 2;
    } else {
      dw = ch * vAspect;
      dx = (cw - dw) / 2;
    }

    // Apply Filter to Canvas first
    let filterStr = 'none';
    switch (activeFilter) {
      case 'grayscale': filterStr = 'grayscale(100%)'; break;
      case 'sepia': filterStr = 'sepia(100%)'; break;
      case 'invert': filterStr = 'invert(100%)'; break;
      case 'vintage': filterStr = 'sepia(50%) saturate(130%) contrast(110%) brightness(95%) hue-rotate(-10deg)'; break;
      case 'cinematic': filterStr = 'contrast(135%) saturate(115%) brightness(90%)'; break;
      case 'cool': filterStr = 'hue-rotate(15deg) saturate(110%) contrast(110%) brightness(95%)'; break;
      case 'warm': filterStr = 'sepia(30%) saturate(135%) brightness(105%)'; break;
      case 'blur': filterStr = 'blur(6px)'; break;
      case 'hueshift': filterStr = 'hue-rotate(90deg)'; break;
    }

    ctx.filter = filterStr;
    
    // Draw base video frame
    ctx.drawImage(video, 0, 0, video.videoWidth, video.videoHeight, dx, dy, dw, dh);

    // RESET filter to 'none' so that typography overlays remain pristine, sharp, and high contrast!
    ctx.filter = 'none';

    // 3. Render active overlays
    const curTime = video.currentTime;
    overlays.forEach((ov) => {
      // Logic for Visibility Schedule
      const shouldShow = ov.isGlobal || (curTime >= ov.startTime && curTime <= ov.endTime);
      if (!shouldShow) return;

      ctx.save();
      
      // Determine font specification
      ctx.font = `${ov.fontSize}px ${ov.fontFamily}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Dimensions math
      const targetX = ov.x * cw;
      const targetY = ov.y * ch;
      
      const lines = ov.text.split('\n');
      const lineHeight = ov.fontSize + 6;

      // Draw backdrop if configured
      if (ov.backgroundColor !== 'transparent') {
        ctx.fillStyle = ov.backgroundColor;
        lines.forEach((line, index) => {
          const metrics = ctx.measureText(line);
          const w = metrics.width + 16;
          const h = ov.fontSize + 10;
          const yOffset = index * lineHeight;
          
          ctx.beginPath();
          // Draw a neat modern rounded rect
          const rx = targetX - w / 2;
          const ry = targetY + yOffset - h / 2;
          ctx.roundRect?.(rx, ry, w, h, 6);
          ctx.fill();
        });
      }

      // Configure Shadow layer
      if (ov.shadow) {
        ctx.shadowColor = ov.shadowColor || 'rgba(0,0,0,0.85)';
        ctx.shadowBlur = 4;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 2;
      }

      // Render actual characters
      ctx.fillStyle = ov.color;
      lines.forEach((line, index) => {
        const yOffset = index * lineHeight;
        ctx.fillText(line, targetX, targetY + yOffset);
      });

      ctx.restore();
    });
  }, [activeFilter, overlays, exportAspectRatio]);

  // --- Real-time Animation Loop ---
  const loopRender = useCallback(() => {
    if (!isPlaying) return;
    drawFrame();

    const video = videoRef.current;
    if (video) {
      setCurrentTime(video.currentTime);
      
      // Clamp / looping mechanism inside active clip segment
      const clip = getActiveClip();
      if (video.currentTime >= clip.end) {
        if (loop) {
          video.currentTime = clip.start;
        } else {
          video.pause();
          setIsPlaying(false);
          video.currentTime = clip.start;
        }
      }
    }
    requestRef.current = requestAnimationFrame(loopRender);
  }, [isPlaying, loop, getActiveClip, drawFrame]);

  // --- Setup key listeners or handle changes ---
  useEffect(() => {
    if (isPlaying) {
      requestRef.current = requestAnimationFrame(loopRender);
    } else {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isPlaying, loopRender]);

  // Initial draw upon video settings or seek modifications
  useEffect(() => {
    drawFrame();
  }, [videoSrc, activeFilter, overlays, exportAspectRatio, drawFrame]);

  // Spacebar hotkey listener helper
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        const active = document.activeElement;
        // Skip hotkey behavior if typing inside input fields for pristine UX
        if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) {
          return;
        }
        e.preventDefault();
        handlePlayPause();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [videoSrc, isPlaying]);

  // --- Action Handlers ---

  const handlePlayPause = () => {
    const video = videoRef.current;
    if (!video || !videoSrc) return;

    if (isPlaying) {
      video.pause();
      setIsPlaying(false);
    } else {
      // Ensure we bounds-clamp before triggering actual play
      const clip = getActiveClip();
      if (video.currentTime < clip.start || video.currentTime >= clip.end) {
        video.currentTime = clip.start;
      }
      video.play().then(() => {
        setIsPlaying(true);
      }).catch(err => {
        console.error("Playback start issue:", err);
      });
    }
  };

  const handleStep = (seconds: number) => {
    const video = videoRef.current;
    if (!video || !videoSrc) return;
    
    // Jump time directly
    const target = Math.max(0, Math.min(duration, video.currentTime + seconds));
    video.currentTime = target;
    setCurrentTime(target);
    drawFrame();
  };

  const handleVolumeChange = (vol: number) => {
    setVolume(vol);
    const video = videoRef.current;
    if (video) {
      video.volume = vol;
    }
  };

  const handleMuteToggle = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    const video = videoRef.current;
    if (video) {
      video.muted = nextMuted;
    }
  };

  // Trimming bounds update for selected clip segment
  const handleUpdateClipBounds = (start: number, end: number) => {
    const upClips = [...clips];
    const clip = upClips[activeClipIndex];
    if (clip) {
      clip.start = Number(start.toFixed(2));
      clip.end = Number(end.toFixed(2));
      setClips(upClips);

      // Seek video to boundary to offer instant frame feedback!
      const video = videoRef.current;
      if (video) {
        video.currentTime = start;
        setCurrentTime(start);
        drawFrame();
      }
    }
  };

  // Clips splitting algorithm
  const handleSplit = () => {
    if (!videoSrc || !duration) return;
    const video = videoRef.current;
    if (!video) return;

    const playhead = video.currentTime;
    const activeClip = clips[activeClipIndex];
    if (!activeClip) return;

    // Reject splits too close to edges
    if (playhead <= activeClip.start + 0.2 || playhead >= activeClip.end - 0.2) return;

    // Create secondary segment splitting cleanly
    const clip1: VideoClip = {
      id: `${Date.now()}-c1`,
      start: activeClip.start,
      end: Number(playhead.toFixed(2)),
    };
    const clip2: VideoClip = {
      id: `${Date.now()}-c2`,
      start: Number(playhead.toFixed(2)),
      end: activeClip.end,
    };

    const nextClips = [...clips];
    // Replace old active clip with the split pair
    nextClips.splice(activeClipIndex, 1, clip1, clip2);
    setClips(nextClips);
    setActiveClipIndex(activeClipIndex + 1); // select subsequent part automatically
  };

  const handleDeleteClip = (idx: number) => {
    if (clips.length <= 1) return;
    const next = clips.filter((_, i) => i !== idx);
    setClips(next);
    // Safe adjustment
    const safetyIdx = Math.max(0, idx - 1);
    setActiveClipIndex(safetyIdx);
  };

  // Load custom local video files
  const handleFileUpload = (file: File) => {
    const url = URL.createObjectURL(file);
    setVideoSrc(url);
    setFileName(file.name);
    setIsPlaying(false);
    setActiveFilter('none');
    setOverlays([]);
    setSelectedOverlayId(null);
  };

  // Load sample template playbacks
  const handleLoadSample = (url: string, name: string) => {
    setVideoSrc(url);
    setFileName(name);
    setIsPlaying(false);
    setActiveFilter('none');
    setOverlays([]);
    setSelectedOverlayId(null);
  };

  const handleMetadataLoaded = () => {
    const video = videoRef.current;
    if (!video) return;

    const dur = video.duration || 10;
    setDuration(dur);
    setCurrentTime(0);

    // Initial default complete coverage clip segment
    setClips([
      {
        id: `${Date.now()}-init`,
        start: 0,
        end: Number(dur.toFixed(2)),
      }
    ]);
    setActiveClipIndex(0);
    drawFrame();
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;
    setCurrentTime(video.currentTime);
    drawFrame();
  };

  // --- Overlays API Logic ---

  const handleAddOverlay = () => {
    const id = `${Date.now()}-overlay`;
    const newOverlay: TextOverlay = {
      id,
      text: 'Double click to edit text',
      x: 0.5,
      y: 0.45,
      fontSize: 22,
      color: '#ffffff',
      backgroundColor: 'transparent',
      fontFamily: 'sans-serif',
      shadow: true,
      shadowColor: 'rgba(0,0,0,0.85)',
      isGlobal: true,
      startTime: 0,
      endTime: duration || 10,
    };
    setOverlays([...overlays, newOverlay]);
    setSelectedOverlayId(id);
  };

  const handleUpdateOverlay = (id: string, updated: Partial<TextOverlay>) => {
    setOverlays(
      overlays.map((ov) => (ov.id === id ? { ...ov, ...updated } : ov))
    );
  };

  const handleDeleteOverlay = (id: string) => {
    setOverlays(overlays.filter((ov) => ov.id !== id));
    if (selectedOverlayId === id) setSelectedOverlayId(null);
  };

  // --- Micro Sequenced WebM Canvas Recording & Native Rendering Exporter ---

  const handleStartExport = async (aspect: 'fit' | '16-9' | '9-16' | '1-1') => {
    setExportAspectRatio(aspect);
    setIsExporting(true);
    setExportProgress(0);
    setExportError(null);
    setExportedUrl(null);

    // Close any prior dynamic play items
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || clips.length === 0) {
      setExportError('Required components are offline. Ensure video is loaded.');
      setIsExporting(false);
      return;
    }

    // Capture Canvas frame output - 30 FPS sequential
    const canvasStream = canvas.captureStream(30);
    const videoStream = (video as any).captureStream ? (video as any).captureStream() : null;
    const combinedStream = new MediaStream();

    // Map video elements
    canvasStream.getVideoTracks().forEach((t) => combinedStream.addTrack(t));
    if (videoStream) {
      videoStream.getAudioTracks().forEach((at) => combinedStream.addTrack(at));
    }

    // Determine secure mime type supporting audio + video codecs
    let typeModel = 'video/webm; codecs=vp9';
    if (!MediaRecorder.isTypeSupported(typeModel)) {
      typeModel = 'video/webm; codecs=vp8';
    }
    if (!MediaRecorder.isTypeSupported(typeModel)) {
      typeModel = 'video/webm';
    }

    let mediaRecorder: MediaRecorder;
    try {
      mediaRecorder = new MediaRecorder(combinedStream, { mimeType: typeModel });
    } catch (e: any) {
      setExportError(`Codec issue: ${e.message || e}`);
      setIsExporting(false);
      return;
    }

    const recordedChunks: Blob[] = [];
    mediaRecorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) {
        recordedChunks.push(ev.data);
      }
    };

    mediaRecorder.onstop = () => {
      const finalBlob = new Blob(recordedChunks, { type: typeModel });
      const finalUrl = URL.createObjectURL(finalBlob);
      setExportedUrl(finalUrl);
      setIsExporting(false);
      setExportProgress(100);
      
      // Restores ambient configs
      video.muted = isMuted;
    };

    // Sequential Segment play and capture workflow
    mediaRecorder.start();
    
    // Ensure raw capture speeds
    video.playbackRate = 1.0;
    // Mute is disabled transiently so MediaRecorder stream harvests audio tracks fully!
    video.muted = false;

    // Sum-up total duration of export clips to scale fluid progression percentages
    const totalSelectedDuration = clips.reduce((acc, c) => acc + (c.end - c.start), 0) || 1;
    let accumulatedFinishedTime = 0;

    const playSegmentSequentially = async (clip: VideoClip) => {
      return new Promise<void>((resolve, reject) => {
        video.currentTime = clip.start;
        
        const onSeeked = () => {
          video.removeEventListener('seeked', onSeeked);
          video.play()
            .then(() => {
              const monitorInterval = setInterval(() => {
                const currentDurationDone = video.currentTime - clip.start;
                const ratioOfThis = currentDurationDone / (clip.end - clip.start);
                const percentage = ((accumulatedFinishedTime + currentDurationDone) / totalSelectedDuration) * 98;
                setExportProgress(Math.min(98, percentage));

                if (video.currentTime >= clip.end || video.paused) {
                  clearInterval(monitorInterval);
                  video.pause();
                  accumulatedFinishedTime += (clip.end - clip.start);
                  resolve();
                }
              }, 40);
            })
            .catch((err) => {
              reject(err);
            });
        };

        video.addEventListener('seeked', onSeeked);
        // Force manual trigger in case seek was instantaneous
        if (Math.abs(video.currentTime - clip.start) < 0.02) {
          onSeeked();
        }
      });
    };

    try {
      for (const clip of clips) {
        await playSegmentSequentially(clip);
      }
    } catch (err: any) {
      console.error(err);
      setExportError(`Rendering interrupted: ${err.message || err}`);
    } finally {
      mediaRecorder.stop();
    }
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#08080a] select-none text-slate-300 font-sans" id="main-editor-application">
      
      {/* Dynamic Embedded HTML5 Player Element (Completely Invisible) */}
      <video
        ref={videoRef}
        src={videoSrc}
        onLoadedMetadata={handleMetadataLoaded}
        onTimeUpdate={handleTimeUpdate}
        className="hidden"
        crossOrigin="anonymous"
        playsInline
      />

      {/* Global Toolbar Header (Immersive UI Vanguard style) */}
      <header className="bg-[#0c0c0e] border-b border-white/5 px-6 h-14 flex items-center justify-between shrink-0" id="app-header">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-500/20">
            V
          </div>
          <div className="flex flex-col">
            <h1 className="text-sm font-semibold tracking-wider text-white uppercase font-sans flex items-center gap-1.5">
              Vanguard Editor <span className="text-slate-500 font-normal ml-1 text-[11px] lowercase">v4.2</span>
            </h1>
            <span className="text-[9px] text-[#6366f1] font-mono tracking-wider uppercase">WebGL Compositing Engine</span>
          </div>
        </div>

        {/* Action button triggers */}
        <div className="flex items-center gap-4">
          {videoSrc && duration > 0 && (
            <div className="hidden md:flex items-center gap-2 text-xs font-mono bg-black/40 px-3 py-1.5 rounded-full border border-white/5 text-slate-400">
              <span className="text-emerald-500 text-[10px] animate-pulse">●</span>
              <span>LIVE FEED</span>
            </div>
          )}
          <button
            onClick={() => setIsExportModalOpen(true)}
            disabled={!videoSrc || clips.length === 0}
            className="px-4 py-1.5 bg-indigo-500 hover:bg-indigo-400 disabled:opacity-30 disabled:hover:bg-indigo-500 text-white text-xs font-bold rounded-md shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/40 transition duration-200 flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed"
          >
            <FileDown size={13} />
            EXPORT PROJECT
          </button>
        </div>
      </header>

      {/* Main Split Layout Workspace Panels */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        
        {/* Left Module: Media & Clips Blocks */}
        <SidebarClips
          fileName={fileName}
          duration={duration}
          clips={clips}
          activeClipIndex={activeClipIndex}
          currentTime={currentTime}
          onSelectClip={(idx) => {
            setActiveClipIndex(idx);
            const clip = clips[idx];
            if (clip && videoRef.current) {
              videoRef.current.currentTime = clip.start;
              setCurrentTime(clip.start);
              drawFrame();
            }
          }}
          onSplit={handleSplit}
          onDeleteClip={handleDeleteClip}
          onFileUpload={handleFileUpload}
          onLoadSample={handleLoadSample}
        />

        {/* Center Canvas Module */}
        <VideoCanvas
          canvasRef={canvasRef}
          videoRef={videoRef}
          isPlaying={isPlaying}
          onPlayPause={handlePlayPause}
          onStep={handleStep}
          volume={volume}
          onVolumeChange={handleVolumeChange}
          isMuted={isMuted}
          onMuteToggle={handleMuteToggle}
          loop={loop}
          onLoopToggle={() => setLoop(!loop)}
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          overlays={overlays}
          selectedOverlayId={selectedOverlayId}
          onUpdateOverlay={handleUpdateOverlay}
          onSelectOverlay={setSelectedOverlayId}
          hasVideoLoaded={!!videoSrc}
        />

        {/* Right Module: Subtitles layers & Properties */}
        <SidebarOverlays
          overlays={overlays}
          selectedOverlayId={selectedOverlayId}
          videoDuration={duration}
          onSelectOverlay={setSelectedOverlayId}
          onAddOverlay={handleAddOverlay}
          onUpdateOverlay={handleUpdateOverlay}
          onDeleteOverlay={handleDeleteOverlay}
        />

      </div>

      {/* Active Timeline Scrub & Crop Rail Bounds wrapper */}
      <Timeline
        duration={duration}
        currentTime={currentTime}
        clips={clips}
        activeClipIndex={activeClipIndex}
        onScrub={(target) => {
          const video = videoRef.current;
          if (video) {
            video.currentTime = target;
            setCurrentTime(target);
            drawFrame();
          }
        }}
        onSelectClip={(idx) => {
          setActiveClipIndex(idx);
          const clip = clips[idx];
          if (clip && videoRef.current) {
            videoRef.current.currentTime = clip.start;
            setCurrentTime(clip.start);
            drawFrame();
          }
        }}
        onUpdateClipBounds={handleUpdateClipBounds}
        hasVideoLoaded={!!videoSrc}
      />

      {/* Modern Pop-up Export Screen overlay */}
      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => {
          setIsExportModalOpen(false);
          setExportedUrl(null);
          setExportProgress(0);
          setExportError(null);
        }}
        onStartExport={handleStartExport}
        isExporting={isExporting}
        exportProgress={exportProgress}
        exportedUrl={exportedUrl}
        exportError={exportError}
      />

    </div>
  );
}
