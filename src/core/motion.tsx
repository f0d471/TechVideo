import React, {useContext} from 'react';
import {AbsoluteFill, Easing, interpolate} from 'remotion';
import {useTheme} from './theme';
import {BeatCollectorCtx, useTimeline} from './timeline';

const editorialEaseOut = Easing.bezier(0.16, 1, 0.3, 1);
const editorialEaseInOut = Easing.bezier(0.4, 0, 0.2, 1);

/**
 * Single-Focus Temporal Beat Container.
 * Uses crisp planar editorial glide (zero bouncy spring scale) and exits cleanly BEFORE `to`
 * arrives so sequential beats never ghost-overlap on bright archival canvases.
 */
export const StageBeat: React.FC<{
  from: string | number;
  to?: string | number;
  label?: string;
  enterOffset?: number;
  exitOffset?: number;
  fadeInFrames?: number;
  fadeOutFrames?: number;
  layout?: 'masthead' | 'centered';
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({
  from,
  to,
  label,
  enterOffset = 0,
  exitOffset = 0,
  fadeInFrames = 12,
  fadeOutFrames = 11,
  layout = 'masthead',
  style,
  children,
}) => {
  const {f, at, manifest} = useTimeline();
  const registerBeat = useContext(BeatCollectorCtx);

  const startF = at(from) + enterOffset;
  const endF = to !== undefined ? at(to) + exitOffset : manifest.totalFrames;
  if (registerBeat) {
    registerBeat({
      id: label ?? (typeof from === 'string' ? from : `frame_${from}`),
      startFrame: startF,
      endFrame: endF,
    });
  }

  const enterOp = fadeInFrames === 0 ? Number(f >= startF) : interpolate(f, [startF, startF + fadeInFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: editorialEaseOut,
  });
  const enterGlide = fadeInFrames === 0 ? enterOp : interpolate(f, [startF, startF + Math.max(fadeInFrames, 16)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: editorialEaseOut,
  });

  let exitProgress = 0;
  if (to !== undefined) {
    exitProgress = fadeOutFrames === 0 ? Number(f >= endF) : interpolate(f, [endF - fadeOutFrames, endF], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: editorialEaseInOut,
    });
  }

  const opacity = enterOp * (1 - exitProgress);
  if (opacity <= 0.004) return null;

  const translateY = (1 - enterGlide) * 8 - exitProgress * 6;
  const isMasthead = layout === 'masthead';

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: isMasthead ? 116 : 36,
        paddingBottom: isMasthead ? 74 : 52,
        paddingLeft: 56,
        paddingRight: 56,
        opacity,
        transform: `translateY(${translateY}px)`,
        pointerEvents: 'none',
        ...style,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/**
 * Sharp-angled Swiss architectural plate surface (`0px` border radius, `1px` drafting border,
 * crisp top structural bar, zero diffused SaaS drop shadows).
 * Never nest CeramicCard inside CeramicCard — use 1px hairlines inside a plate instead.
 */
export const CeramicCard: React.FC<{
  accentColor?: string | false;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({accentColor, style, children}) => {
  const theme = useTheme();
  const topBarColor = accentColor === false ? null : (accentColor ?? theme.ink);
  return (
    <div
      style={{
        position: 'relative',
        borderRadius: 0,
        backgroundColor: theme.surface,
        borderWidth: 1,
        borderStyle: 'solid',
        borderColor: theme.border,
        boxShadow: theme.shadowCard,
        ...style,
      }}
    >
      {topBarColor ? (
        <div
          style={{
            position: 'absolute',
            left: -1,
            right: -1,
            top: -1,
            height: 2,
            backgroundColor: topBarColor,
            pointerEvents: 'none',
          }}
        />
      ) : null}
      {children}
    </div>
  );
};

/**
 * Fixed Top-Left Swiss Editorial Masthead (`pinned = true` by default).
 * Anchors the chapter kicker, concise title, and optional right-aligned spec note cleanly to
 * the top edge (`left: 56, top: 26, right: 56`, ~68px height), freeing the full 1808×860 stage
 * for large-scale diagrams and primary-source figures without wide empty margins.
 * Frontstage Hygiene Rule: `kicker` MUST use viewer-facing domain/hardware labels or citations
 * — NEVER expose internal backstage IDs (e.g. "OBJECT ①", "Beat 3", "Object-First").
 */
export const HeroHeading: React.FC<{
  kicker?: string;
  kickerColor?: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  width?: number | string;
  align?: 'left' | 'center';
  marginBottom?: number;
  pinned?: boolean;
}> = ({
  kicker,
  kickerColor,
  title,
  subtitle,
  width = 1808,
  align = 'left',
  marginBottom = 18,
  pinned = true,
}) => {
  const theme = useTheme();
  const accent = kickerColor ?? theme.accentPrimary;

  if (pinned) {
    return (
      <div
        style={{
          position: 'absolute',
          left: 56,
          right: 56,
          top: 24,
          paddingBottom: 10,
          borderBottom: `1px solid ${theme.border}`,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 32,
          pointerEvents: 'none',
        }}
      >
        <div style={{minWidth: 0, display: 'flex', flexDirection: 'column', gap: 5}}>
          {kicker ? (
            <div style={{display: 'flex', alignItems: 'center', gap: 9}}>
              <span
                style={{
                  width: 9,
                  height: 9,
                  backgroundColor: accent,
                  display: 'inline-block',
                  flexShrink: 0,
                }}
              />
              <span
                style={{
                  fontFamily: theme.fonts.mono,
                  fontSize: 13.5,
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: accent,
                  whiteSpace: 'nowrap',
                }}
              >
                {kicker}
              </span>
            </div>
          ) : null}
          <div
            style={{
              fontFamily: theme.fonts.display,
              fontSize: 34,
              fontWeight: 700,
              letterSpacing: '-0.025em',
              lineHeight: 1.16,
              color: theme.ink,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {title}
          </div>
        </div>
        {subtitle ? (
          <div
            style={{
              fontFamily: theme.fonts.sans,
              fontSize: 16,
              fontWeight: 500,
              lineHeight: 1.35,
              color: theme.inkSecondary,
              textAlign: 'right',
              flexShrink: 0,
              maxWidth: 720,
              paddingBottom: 3,
            }}
          >
            {subtitle}
          </div>
        ) : null}
      </div>
    );
  }

  const isCenter = align === 'center';
  return (
    <div
      style={{
        width,
        textAlign: isCenter ? 'center' : 'left',
        marginBottom,
      }}
    >
      {kicker ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: isCenter ? 'center' : 'flex-start',
            gap: 10,
            marginBottom: 8,
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              backgroundColor: accent,
              display: 'inline-block',
              flexShrink: 0,
            }}
          />
          <span
            style={{
              fontFamily: theme.fonts.mono,
              fontSize: 13.5,
              fontWeight: 700,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: accent,
              whiteSpace: 'nowrap',
            }}
          >
            {kicker}
          </span>
          {!isCenter ? (
            <span
              style={{
                flex: 1,
                height: 1,
                backgroundColor: theme.border,
                marginLeft: 6,
              }}
            />
          ) : null}
        </div>
      ) : null}
      <div
        style={{
          fontFamily: theme.fonts.display,
          fontSize: 34,
          fontWeight: 700,
          letterSpacing: '-0.03em',
          lineHeight: 1.16,
          color: theme.ink,
        }}
      >
        {title}
      </div>
      {subtitle ? (
        <div
          style={{
            marginTop: 6,
            fontFamily: theme.fonts.sans,
            fontSize: 17.5,
            fontWeight: 400,
            lineHeight: 1.42,
            color: theme.inkSecondary,
          }}
        >
          {subtitle}
        </div>
      ) : null}
    </div>
  );
};
