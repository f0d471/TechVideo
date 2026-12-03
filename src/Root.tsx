import React from 'react';
import {AbsoluteFill, Composition} from 'remotion';
import {H, W} from './core/theme';
import {modelSheets, videos} from '../videos/registry';

const EmptyWorkstationStandby: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: '#F5F7FA',
      backgroundImage: 'radial-gradient(ellipse 80% 60% at 50% 42%, #FFFFFF 0%, #EEF1F6 100%)',
      color: '#0F172A',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: '"Inter", "Space Grotesk", sans-serif',
    }}
  >
    <div style={{fontSize: 16, fontWeight: 600, letterSpacing: '0.22em', color: '#0066FF', textTransform: 'uppercase'}}>
      TechVideo Workstation v2.0
    </div>
    <div style={{fontSize: 54, fontWeight: 700, marginTop: 14, letterSpacing: '-0.03em'}}>Ready for Production</div>
    <div style={{fontSize: 21, color: '#64748B', marginTop: 12, fontFamily: '"JetBrains Mono", monospace'}}>
      node tools/tv.mjs new &lt;episode-id&gt; "&lt;Title&gt;"
    </div>
  </AbsoluteFill>
);

export const Root: React.FC = () => {
  if (videos.length === 0) {
    return (
      <Composition
        id="workstation-standby"
        component={EmptyWorkstationStandby}
        durationInFrames={180}
        fps={60}
        width={W}
        height={H}
      />
    );
  }

  return (
    <>
      {videos.map((v) => (
        <Composition
          key={v.id}
          id={v.id}
          component={v.Component}
          defaultProps={{reviewHud: false}}
          durationInFrames={v.manifest.totalFrames}
          fps={v.manifest.fps}
          width={v.manifest.width ?? W}
          height={v.manifest.height ?? H}
        />
      ))}
      {modelSheets.map((m) => (
        <Composition
          key={m.id}
          id={m.id}
          component={m.Component}
          durationInFrames={Math.max(1, m.plates.length)}
          fps={1}
          width={W}
          height={H}
        />
      ))}
    </>
  );
};
