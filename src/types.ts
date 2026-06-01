export interface VideoClip {
  id: string;
  start: number; // in seconds
  end: number;   // in seconds
}

export interface TextOverlay {
  id: string;
  text: string;
  x: number;             // 0 to 1 relative coordinate
  y: number;             // 0 to 1 relative coordinate
  fontSize: number;      // in pixels for base rendering
  color: string;
  backgroundColor: string; // e.g., "transparent", "rgba(0,0,0,0.5)", etc.
  fontFamily: string;
  shadow: boolean;
  shadowColor: string;
  isGlobal: boolean;
  startTime: number;
  endTime: number;
}

export type VideoFilter =
  | 'none'
  | 'grayscale'
  | 'sepia'
  | 'invert'
  | 'vintage'
  | 'cinematic'
  | 'blur'
  | 'hueshift'
  | 'warm'
  | 'cool';
