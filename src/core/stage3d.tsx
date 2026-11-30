import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, staticFile} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {H, W} from './theme';
import {useTimeline} from './timeline';

/**
 * Deterministic frame-synced Three.js / R3F 3D Stage.
 * Renders WebGL shaders, PBR hardware meshes, or instanced GPU thread arrays
 * at exact frame timestamps, composited seamlessly with 2D vector overlays.
 */
export const Stage3D: React.FC<{
  camera?: {position?: [number, number, number]; fov?: number; near?: number; far?: number};
  orthographic?: boolean;
  opacity?: number;
  children: React.ReactNode;
}> = ({
  camera = {position: [0, 4, 10], fov: 38, near: 0.1, far: 200},
  orthographic = false,
  opacity = 1,
  children,
}) => {
  if (opacity <= 0.001) return null;
  return (
    <AbsoluteFill style={{opacity}}>
      <ThreeCanvas
        width={W}
        height={H}
        orthographic={orthographic}
        camera={camera}
        gl={{antialias: true, alpha: true, powerPreference: 'high-performance'}}
      >
        {children}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

/**
 * Composites pre-rendered Blender Cycles/EEVEE footage (e.g. MP4 or transparent WebM)
 * onto the timeline with frame-exact decoding via Remotion's OffthreadVideo.
 */
export const BlenderClip: React.FC<{
  src: string; // Relative to videos/ publicDir, e.g. '<id>/renders/die-zoom.webm'
  at?: string | number;
  durationInFrames: number;
  transparent?: boolean;
  opacity?: number;
  mixBlendMode?: React.CSSProperties['mixBlendMode'];
}> = ({src, at = 0, durationInFrames, transparent = false, opacity = 1, mixBlendMode}) => {
  const {at: resolveAt} = useTimeline();
  const from = resolveAt(at);
  return (
    <Sequence from={from} durationInFrames={durationInFrames} layout="none">
      <AbsoluteFill style={{opacity, mixBlendMode}}>
        <OffthreadVideo
          src={staticFile(src)}
          transparent={transparent}
          style={{width: '100%', height: '100%', objectFit: 'cover'}}
        />
      </AbsoluteFill>
    </Sequence>
  );
};
