import {createContext, useContext} from 'react';
import {Easing, SpringConfig, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {BeatEntry} from './review';

export type {BeatEntry};

export type WordTiming = {
  word: string;
  startFrame: number;
  endFrame: number;
};

export type CaptionLine = {
  text: string;
  startFrame: number;
  endFrame: number;
};

export type AudioSegment = {
  id: string;
  title?: string;
  startFrame: number;
  durationFrames: number;
  audio?: string;
  audioOffsetFrames?: number;
  audioDurationFrames?: number;
  words?: WordTiming[];
  captions?: CaptionLine[];
};

export type VideoManifest = {
  id: string;
  fps: number;
  width?: number;
  height?: number;
  totalFrames: number;
  cues: Record<string, number>;
  segments: AudioSegment[];
};

export const ManifestCtx = createContext<VideoManifest | null>(null);
export const BeatCollectorCtx = createContext<((entry: BeatEntry) => void) | null>(null);

export const SPRING_PRESETS: Record<'snappy' | 'smooth' | 'heavy' | 'gentle', Partial<SpringConfig>> = {
  snappy: {mass: 0.7, stiffness: 220, damping: 22},
  smooth: {mass: 1, stiffness: 130, damping: 20},
  heavy: {mass: 1.6, stiffness: 95, damping: 22},
  gentle: {mass: 1.1, stiffness: 75, damping: 18},
};

const defaultEase = Easing.bezier(0.22, 1, 0.36, 1);

export const useTimeline = () => {
  const manifest = useContext(ManifestCtx);
  if (!manifest) {
    throw new Error('useTimeline() must be used inside VideoShell');
  }
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();

  const at = (cueOrFrame: string | number): number => {
    if (typeof cueOrFrame === 'number') return cueOrFrame;
    const resolved = manifest.cues[cueOrFrame];
    if (resolved === undefined) {
      const seg = manifest.segments.find((s) => s.id === cueOrFrame);
      if (seg) return seg.startFrame;
      throw new Error(`Unknown timeline cue or segment "${cueOrFrame}"`);
    }
    return resolved;
  };

  const springAt = (
    cueOrFrame: string | number,
    delayFrames = 0,
    preset: keyof typeof SPRING_PRESETS | Partial<SpringConfig> = 'smooth',
  ): number => {
    const start = at(cueOrFrame) + delayFrames;
    const config = typeof preset === 'string' ? SPRING_PRESETS[preset] : preset;
    return spring({
      frame: f - start,
      fps,
      config,
    });
  };

  const progress = (
    cueOrFrame: string | number,
    durationFrames = Math.round(fps * 0.5),
    delayFrames = 0,
    easing = defaultEase,
  ): number => {
    const start = at(cueOrFrame) + delayFrames;
    return interpolate(f, [start, start + Math.max(1, durationFrames)], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing,
    });
  };

  const window = (
    fromCueOrFrame: string | number,
    toCueOrFrame?: string | number,
    fadeFrames = Math.round(fps * 0.35),
  ): number => {
    const enter = progress(fromCueOrFrame, fadeFrames);
    if (toCueOrFrame === undefined) return enter;
    const exit = progress(toCueOrFrame, fadeFrames);
    return enter * (1 - exit);
  };

  return {
    f,
    fps,
    sec: f / fps,
    manifest,
    at,
    springAt,
    progress,
    window,
  };
};
