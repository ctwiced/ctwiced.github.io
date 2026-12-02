export interface RiveMediaOptions {
  src: string;
  label?: string;
  artboard?: string;
  animation?: string;
  stateMachine?: string;
  fit?: 'contain' | 'cover';
  playback?: 'file' | 'once' | 'loop';
  /** Static timeline position in seconds when reduced motion is enabled. */
  reducedMotionTime?: number;
}
