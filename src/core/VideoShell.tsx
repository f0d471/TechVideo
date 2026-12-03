import React, {useCallback, useContext, useEffect, useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/space-grotesk/500.css';
import '@fontsource/space-grotesk/700.css';
import '@fontsource/noto-sans-sc/400.css';
import '@fontsource/noto-sans-sc/500.css';
import '@fontsource/noto-sans-sc/700.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/jetbrains-mono/700.css';
import {
  BeatEntry,
  beatSignature,
  formatFrameTag,
  formatPageTag,
  formatTimecode,
  normalizeBeats,
  resolveActiveAnchor,
  resolvePage,
} from './review';
import {FILM_GRAIN_DATA_URI} from './grainTexture';
import {PRESET_THEMES, ThemeProvider, ThemeTokens, useTheme} from './theme';
import {BeatCollectorCtx, ManifestCtx, VideoManifest} from './timeline';

const FontGate: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [handle] = useState(() => delayRender('workstation-fonts'));
  useEffect(() => {
    const loads: Promise<FontFace>[] = [];
    document.fonts.forEach((face) => {
      if (/Inter|Space Grotesk|Noto Sans SC|JetBrains Mono/.test(face.family)) {
        loads.push(face.load());
      }
    });
    Promise.all(loads)
      .then(() => document.fonts.ready)
      .then(() => continueRender(handle))
      .catch(() => continueRender(handle));
  }, [handle]);
  return <>{children}</>;
};

/**
 * Cinema Documentary Subtitle Strip.
 * Zero rounded SaaS pill bubbles — crisp 0px archival white editorial bar with carbon-ink type.
 */
const StreamCaptions: React.FC = () => {
  const manifest = useContext(ManifestCtx)!;
  const theme = useTheme();
  const f = useCurrentFrame();

  for (const seg of manifest.segments) {
    for (const cap of seg.captions ?? []) {
      if (f >= cap.startFrame && f < cap.endFrame) {
        const fade = Math.min(1, (f - cap.startFrame + 2) / 5, (cap.endFrame - f + 2) / 5);
        return (
          <div
            style={{
              position: 'absolute',
              left: 140,
              right: 140,
              bottom: 24,
              display: 'flex',
              justifyContent: 'center',
              pointerEvents: 'none',
              opacity: Math.max(0, fade),
            }}
          >
            <div
              style={{
                padding: '7px 22px',
                borderRadius: 0,
                backgroundColor: theme.isDark ? 'rgba(12, 14, 18, 0.90)' : 'rgba(255, 255, 255, 0.96)',
                border: `1px solid ${theme.isDark ? 'rgba(255, 255, 255, 0.18)' : 'rgba(12, 14, 18, 0.22)'}`,
                borderLeft: `3px solid ${theme.accentPrimary}`,
                fontFamily: theme.fonts.sans,
                fontSize: 25,
                fontWeight: 600,
                letterSpacing: '0.02em',
                color: theme.isDark ? '#FAF9F6' : theme.ink,
                textAlign: 'center',
              }}
            >
              {cap.text}
            </div>
          </div>
        );
      }
    }
  }
  return null;
};

/**
 * Subtle 35mm Cinema Grain & Architectural Crop Marks.
 * Eliminates sterile digital flatness without competing with foreground diagrams.
 */
const CinemaFrameOverlay: React.FC = () => {
  const theme = useTheme();
  const markColor = theme.isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(12, 14, 18, 0.18)';
  const corners: React.CSSProperties[] = [
    {left: 24, top: 24, borderLeft: `1px solid ${markColor}`, borderTop: `1px solid ${markColor}`},
    {right: 24, top: 24, borderRight: `1px solid ${markColor}`, borderTop: `1px solid ${markColor}`},
    {left: 24, bottom: 24, borderLeft: `1px solid ${markColor}`, borderBottom: `1px solid ${markColor}`},
    {right: 24, bottom: 24, borderRight: `1px solid ${markColor}`, borderBottom: `1px solid ${markColor}`},
  ];

  return (
    <AbsoluteFill style={{pointerEvents: 'none', zIndex: 9990}}>
      {corners.map((c, idx) => (
        <div
          key={idx}
          style={{
            position: 'absolute',
            width: 12,
            height: 12,
            ...c,
          }}
        />
      ))}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `url(${FILM_GRAIN_DATA_URI})`,
          backgroundRepeat: 'repeat',
          backgroundSize: '64px 64px',
          opacity: theme.isDark ? 0.036 : 0.028,
          mixBlendMode: theme.isDark ? 'screen' : 'multiply',
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * Review Burn-in HUD (Pipeline / QA only — disabled on clean masters).
 * Positioned in the top-right safe corner so video player bottom control bars
 * never occlude it when paused for frame-by-frame review.
 */
const ReviewHud: React.FC<{beats: readonly BeatEntry[]}> = ({beats}) => {
  const manifest = useContext(ManifestCtx)!;
  const theme = useTheme();
  const f = useCurrentFrame();

  const page = resolvePage(f, beats, manifest.segments);
  const pageTag = formatPageTag(page, true);
  const anchor = resolveActiveAnchor(f, manifest.segments, manifest.cues);
  const timecode = formatTimecode(f, manifest.fps);
  const frameTag = formatFrameTag(f, manifest.totalFrames);

  return (
    <div
      style={{
        position: 'absolute',
        right: 28,
        top: 20,
        zIndex: 9999,
        pointerEvents: 'none',
        padding: '6px 12px',
        borderRadius: 0,
        backgroundColor: theme.isDark ? 'rgba(12, 14, 18, 0.9)' : 'rgba(250, 249, 246, 0.94)',
        border: `1px solid ${theme.borderHighlight}`,
        borderTop: `2px solid ${theme.accentPrimary}`,
        fontFamily: theme.fonts.mono,
        fontVariantNumeric: 'tabular-nums',
        textAlign: 'right',
        lineHeight: 1.32,
      }}
    >
      <div
        style={{
          fontSize: 11,
          fontWeight: 500,
          color: theme.inkMuted,
          letterSpacing: '0.02em',
        }}
      >
        {anchor}
      </div>
      <div
        style={{
          fontSize: 13.5,
          fontWeight: 600,
          color: theme.ink,
          letterSpacing: '0.02em',
        }}
      >
        <span style={{color: theme.accentPrimary, fontWeight: 700}}>{pageTag}</span>
        <span style={{color: theme.inkMuted}}> · </span>
        <span>{timecode}</span>
        <span style={{color: theme.inkMuted}}> · </span>
        <span>{frameTag}</span>
      </div>
    </div>
  );
};

/**
 * Optional quiet editorial beat/page number (static per StageBeat, never ticks per frame).
 * Disabled by default to keep final masters minimal and free of player-corner collisions.
 */
const EditorialPageNumber: React.FC<{beats: readonly BeatEntry[]}> = ({beats}) => {
  const manifest = useContext(ManifestCtx)!;
  const theme = useTheme();
  const f = useCurrentFrame();

  const page = resolvePage(f, beats, manifest.segments);
  return (
    <div
      style={{
        position: 'absolute',
        right: 40,
        bottom: 34,
        zIndex: 9998,
        pointerEvents: 'none',
        fontFamily: theme.fonts.mono,
        fontVariantNumeric: 'tabular-nums',
        fontSize: 13,
        fontWeight: 600,
        letterSpacing: '0.08em',
        color: theme.inkMuted,
      }}
    >
      {formatPageTag(page, false)}
    </div>
  );
};

const ShellInner: React.FC<{
  showCaptions: boolean;
  reviewHud: boolean;
  pageNumber: boolean;
  children: React.ReactNode;
}> = ({showCaptions, reviewHud, pageNumber, children}) => {
  const manifest = useContext(ManifestCtx)!;
  const theme = useTheme();

  const beatMapRef = useRef<Map<string, BeatEntry>>(new Map());
  const lastManifestRef = useRef(manifest);
  const lastSigRef = useRef('');
  const [beats, setBeats] = useState<BeatEntry[]>([]);

  if (lastManifestRef.current !== manifest) {
    beatMapRef.current.clear();
    lastManifestRef.current = manifest;
    lastSigRef.current = '';
  }

  const registerBeat = useCallback((entry: BeatEntry) => {
    beatMapRef.current.set(`${entry.startFrame}:${entry.endFrame}:${entry.id}`, entry);
  }, []);

  const needBeatIndex = reviewHud || pageNumber;
  useLayoutEffect(() => {
    if (!needBeatIndex) return;
    const sorted = normalizeBeats(beatMapRef.current.values());
    const sig = beatSignature(sorted);
    if (sig !== lastSigRef.current) {
      lastSigRef.current = sig;
      setBeats(sorted);
    }
  });

  const studioLight = theme.isDark
    ? 'radial-gradient(ellipse 80% 50% at 50% 0%, rgba(255, 255, 255, 0.03) 0%, rgba(5, 5, 7, 0) 100%)'
    : [
        'radial-gradient(ellipse 92% 86% at 50% 46%, rgba(255, 254, 250, 0.42) 0%, rgba(243, 241, 236, 0) 68%, rgba(12, 14, 18, 0.038) 100%)',
        'linear-gradient(to right, rgba(12, 14, 18, 0.022) 1px, transparent 1px)',
        'linear-gradient(to bottom, rgba(12, 14, 18, 0.022) 1px, transparent 1px)',
      ].join(', ');

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.bg,
        backgroundImage: studioLight,
        backgroundSize: theme.isDark ? undefined : '100% 100%, 48px 48px, 48px 48px',
        color: theme.ink,
        fontFamily: theme.fonts.sans,
      }}
    >
      <BeatCollectorCtx.Provider value={registerBeat}>{children}</BeatCollectorCtx.Provider>
      <CinemaFrameOverlay />
      {showCaptions ? <StreamCaptions /> : null}
      {reviewHud ? <ReviewHud beats={beats} /> : pageNumber ? <EditorialPageNumber beats={beats} /> : null}
      {manifest.segments
        .filter((s) => s.audio)
        .map((s) => (
          <Sequence
            key={s.id}
            from={s.startFrame + (s.audioOffsetFrames ?? 0)}
            durationInFrames={(s.audioDurationFrames ?? s.durationFrames) + 4}
            layout="none"
          >
            <Audio src={staticFile(s.audio!)} />
          </Sequence>
        ))}
    </AbsoluteFill>
  );
};

export type VideoInputProps = {
  reviewHud?: boolean;
  pageNumber?: boolean;
};

export type VideoShellOptions = {
  theme?: ThemeTokens | keyof typeof PRESET_THEMES;
  captions?: boolean;
  pageNumber?: boolean;
};

export type VideoDef = {
  id: string;
  manifest: VideoManifest;
  Component: React.FC<VideoInputProps>;
};

export const defineVideo = (
  id: string,
  manifest: VideoManifest,
  Stage: React.FC,
  options?: VideoShellOptions,
): VideoDef => ({
  id,
  manifest,
  Component: (inputProps: VideoInputProps = {}) => (
    <ManifestCtx.Provider value={manifest}>
      <ThemeProvider theme={options?.theme}>
        <FontGate>
          <ShellInner
            showCaptions={options?.captions ?? true}
            reviewHud={Boolean(inputProps.reviewHud)}
            pageNumber={inputProps.pageNumber ?? options?.pageNumber ?? false}
          >
            <Stage />
          </ShellInner>
        </FontGate>
      </ThemeProvider>
    </ManifestCtx.Provider>
  ),
});

// ── 对象模型表（Model Sheet）────────────────────────────────────────────
// 每集在写脚本之前先建模：model/sim.ts 定义对象，model/ModelSheet.tsx 把每个对象
// 画成全片唯一的标准形态（一帧一张图版）。注册为 `<id>-model` 合成，用 `tv.mjs model <id>` 出图。
export type ModelSheetDef = {
  id: string;
  plates: string[];
  Component: React.FC;
};

const PlateSwitch: React.FC<{Plate: React.FC<{plate: number}>}> = ({Plate}) => {
  const f = useCurrentFrame();
  return <Plate plate={f} />;
};

export const defineModelSheet = (
  videoId: string,
  plates: string[],
  Plate: React.FC<{plate: number}>,
  options?: Pick<VideoShellOptions, 'theme'>,
): ModelSheetDef => ({
  id: `${videoId}-model`,
  plates,
  Component: () => (
    <ThemeProvider theme={options?.theme ?? 'daylight'}>
      <FontGate>
        <PlateSwitch Plate={Plate} />
      </FontGate>
    </ThemeProvider>
  ),
});
