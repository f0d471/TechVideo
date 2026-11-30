import React from 'react';
import {AbsoluteFill} from 'remotion';
import {H, W} from './theme';
import {SPRING_PRESETS, useTimeline} from './timeline';

export type CameraKeyframe = {
  at: string | number;
  x: number; // World X coordinate placed at viewport center
  y: number; // World Y coordinate placed at viewport center
  zoom?: number; // 1 = 100%, >1 zooms in, <1 zooms out
  rotateX?: number; // 2.5D pitch tilt in degrees
  rotateZ?: number; // 2.5D yaw rotation in degrees
  preset?: keyof typeof SPRING_PRESETS;
};

/**
 * Infinite 2D / 2.5D World Camera Rig.
 * Accumulates physically-sprung camera deltas across timeline keyframes so scenes
 * exist continuously in one spatial world rather than flipping discrete slides.
 */
export const CameraRig: React.FC<{
  keyframes: CameraKeyframe[];
  perspectivePx?: number;
  children: React.ReactNode;
}> = ({keyframes, perspectivePx = 1800, children}) => {
  const {springAt} = useTimeline();

  if (keyframes.length === 0) {
    return <AbsoluteFill>{children}</AbsoluteFill>;
  }

  const base = keyframes[0];
  let camX = base.x;
  let camY = base.y;
  let camZoom = base.zoom ?? 1;
  let rotX = base.rotateX ?? 0;
  let rotZ = base.rotateZ ?? 0;

  for (let i = 1; i < keyframes.length; i++) {
    const prev = keyframes[i - 1];
    const curr = keyframes[i];
    const w = springAt(curr.at, 0, curr.preset ?? 'smooth');
    camX += (curr.x - prev.x) * w;
    camY += (curr.y - prev.y) * w;
    camZoom += ((curr.zoom ?? 1) - (prev.zoom ?? 1)) * w;
    rotX += ((curr.rotateX ?? 0) - (prev.rotateX ?? 0)) * w;
    rotZ += ((curr.rotateZ ?? 0) - (prev.rotateZ ?? 0)) * w;
  }

  const tx = W / 2 - camX;
  const ty = H / 2 - camY;

  return (
    <AbsoluteFill
      style={{
        overflow: 'hidden',
        perspective: `${perspectivePx}px`,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: W,
          height: H,
          transformOrigin: `${W / 2}px ${H / 2}px`,
          transform: `scale(${camZoom}) rotateX(${rotX}deg) rotateZ(${rotZ}deg) translate3d(${tx}px, ${ty}px, 0px)`,
          transformStyle: 'preserve-3d',
          willChange: 'transform',
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

/**
 * Depth-of-field focus wrapper to dim and softly blur non-focal regions when zooming in.
 */
export const FocusGroup: React.FC<{
  focus?: number; // 1 = sharp focal subject, 0 = dimmed background context
  dimOpacity?: number;
  blurPx?: number;
  children: React.ReactNode;
}> = ({focus = 1, dimOpacity = 0.28, blurPx = 4, children}) => {
  const clamped = Math.max(0, Math.min(1, focus));
  const opacity = dimOpacity + (1 - dimOpacity) * clamped;
  const blur = (1 - clamped) * blurPx;
  return (
    <div
      style={{
        opacity,
        filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : undefined,
      }}
    >
      {children}
    </div>
  );
};
