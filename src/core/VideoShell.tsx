import React, {useContext, useEffect, useState} from 'react';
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
import {PRESET_THEMES, ThemeProvider, ThemeTokens, useTheme} from './theme';
import {ManifestCtx, VideoManifest} from './timeline';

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

const StreamCaptions: React.FC = () => {
  const manifest = useContext(ManifestCtx)!;
  const theme = useTheme();
  const f = useCurrentFrame();

  for (const seg of manifest.segments) {
    for (const cap of seg.captions ?? []) {
      if (f >= cap.startFrame && f < cap.endFrame) {
        const fade = Math.min(1, (f - cap.startFrame + 2) / 6, (cap.endFrame - f + 2) / 6);
        return (
          <div
            style={{
              position: 'absolute',
              left: 140,
              right: 140,
              bottom: 34,
              display: 'flex',
              justifyContent: 'center',
              pointerEvents: 'none',
              opacity: Math.max(0, fade),
            }}
          >
            <div
              style={{
                padding: '8px 24px',
                borderRadius: 999,
                backgroundColor: theme.isDark ? 'rgba(10, 10, 14, 0.62)' : 'rgba(255, 255, 255, 0.88)',
                border: theme.isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(15, 23, 42, 0.075)',
                boxShadow: theme.isDark
                  ? '0 8px 28px rgba(0, 0, 0, 0.55)'
                  : '0 10px 30px rgba(15, 23, 42, 0.065), 0 2px 6px rgba(15, 23, 42, 0.03)',
                backdropFilter: 'blur(16px)',
                fontFamily: theme.fonts.sans,
                fontSize: 27,
                fontWeight: 500,
                letterSpacing: '0.01em',
                color: theme.ink,
                textShadow: theme.isDark ? '0 2px 12px rgba(0, 0, 0, 0.85)' : 'none',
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

const ShellInner: React.FC<{
  showCaptions: boolean;
  children: React.ReactNode;
}> = ({showCaptions, children}) => {
  const manifest = useContext(ManifestCtx)!;
  const theme = useTheme();

  const studioLight = theme.isDark
    ? 'radial-gradient(ellipse 75% 45% at 50% 0%, rgba(255, 255, 255, 0.035) 0%, rgba(5, 5, 7, 0) 100%)'
    : `radial-gradient(ellipse 80% 62% at 50% 42%, #FFFFFF 0%, ${theme.bg} 100%)`;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.bg,
        backgroundImage: studioLight,
        color: theme.ink,
        fontFamily: theme.fonts.sans,
      }}
    >
      {children}
      {showCaptions ? <StreamCaptions /> : null}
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

export type VideoShellOptions = {
  theme?: ThemeTokens | keyof typeof PRESET_THEMES;
  captions?: boolean;
};

export type VideoDef = {
  id: string;
  manifest: VideoManifest;
  Component: React.FC;
};

export const defineVideo = (
  id: string,
  manifest: VideoManifest,
  Stage: React.FC,
  options?: VideoShellOptions,
): VideoDef => ({
  id,
  manifest,
  Component: () => (
    <ManifestCtx.Provider value={manifest}>
      <ThemeProvider theme={options?.theme}>
        <FontGate>
          <ShellInner showCaptions={options?.captions ?? true}>
            <Stage />
          </ShellInner>
        </FontGate>
      </ThemeProvider>
    </ManifestCtx.Provider>
  ),
});
