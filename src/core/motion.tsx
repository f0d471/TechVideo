import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring} from 'remotion';
import {useTheme} from './theme';
import {useTimeline} from './timeline';

const easeOut = Easing.bezier(0.22, 1, 0.36, 1);
const easeInOut = Easing.bezier(0.4, 0, 0.2, 1);

/**
 * Single-Focus Temporal Beat Container.
 * Ensures at most ONE visual hero occupies the canvas at any moment:
 * exits cleanly BEFORE `to` arrives so sequential beats never ghost-overlap on bright canvases.
 */
export const StageBeat: React.FC<{
  from: string | number;
  to?: string | number;
  enterOffset?: number;
  exitOffset?: number;
  fadeInFrames?: number;
  fadeOutFrames?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({
  from,
  to,
  enterOffset = 0,
  exitOffset = 0,
  fadeInFrames = 15,
  fadeOutFrames = 14,
  style,
  children,
}) => {
  const {f, fps, at} = useTimeline();

  const startF = at(from) + enterOffset;
  const enterOp = interpolate(f, [startF, startF + fadeInFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeOut,
  });
  const enterSpring = spring({
    frame: f - startF,
    fps,
    config: {mass: 1, stiffness: 140, damping: 22},
  });

  let exitProgress = 0;
  if (to !== undefined) {
    const endF = at(to) + exitOffset;
    exitProgress = interpolate(f, [endF - fadeOutFrames, endF], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: easeInOut,
    });
  }

  const opacity = enterOp * (1 - exitProgress);
  if (opacity <= 0.004) return null;

  const translateY = (1 - enterSpring) * 22 - exitProgress * 16;
  const scale = (0.976 + 0.024 * enterSpring) * (1 + exitProgress * 0.012);

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        paddingBottom: 68,
        opacity,
        transform: `translateY(${translateY}px) scale(${scale})`,
        pointerEvents: 'none',
        ...style,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/**
 * Tactile floating porcelain/ceramic surface for a single hero artifact.
 * Never nest CeramicCard inside CeramicCard — keep hierarchy flat and airy.
 */
export const CeramicCard: React.FC<{
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({style, children}) => {
  const theme = useTheme();
  return (
    <div
      style={{
        borderRadius: 28,
        backgroundColor: theme.surface,
        border: `1px solid ${theme.border}`,
        boxShadow: theme.shadowCard,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/**
 * Minimal, box-free Apple Keynote section title lockup above a central hero diagram.
 */
export const HeroHeading: React.FC<{
  kicker?: string;
  kickerColor?: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  marginBottom?: number;
}> = ({kicker, kickerColor, title, subtitle, marginBottom = 42}) => {
  const theme = useTheme();
  return (
    <div style={{textAlign: 'center', marginBottom}}>
      {kicker ? (
        <div
          style={{
            fontFamily: theme.fonts.mono,
            fontSize: 15,
            fontWeight: 600,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: kickerColor ?? theme.accentPrimary,
            marginBottom: 10,
          }}
        >
          {kicker}
        </div>
      ) : null}
      <div
        style={{
          fontFamily: theme.fonts.display,
          fontSize: 44,
          fontWeight: 700,
          letterSpacing: '-0.03em',
          lineHeight: 1.18,
          color: theme.ink,
        }}
      >
        {title}
      </div>
      {subtitle ? (
        <div
          style={{
            marginTop: 10,
            fontFamily: theme.fonts.sans,
            fontSize: 22,
            fontWeight: 400,
            color: theme.inkSecondary,
          }}
        >
          {subtitle}
        </div>
      ) : null}
    </div>
  );
};
