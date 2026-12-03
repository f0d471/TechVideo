import React from 'react';
import {AbsoluteFill} from 'remotion';
import {defineModelSheet} from '../../../src/core/VideoShell';
import {HeroObjectView} from './objects';
import {initialState} from './sim';

export const PLATES = ['00-cast'];

const ModelSheet: React.FC<{plate: number}> = () => {
  const s = initialState();
  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#F3F1EC',
        color: '#0C0E12',
        fontFamily: '"Inter", "Noto Sans SC", sans-serif',
        padding: '64px 96px',
      }}
    >
      <div
        style={{
          fontFamily: '"JetBrains Mono", "Noto Sans SC", monospace',
          fontSize: 15,
          fontWeight: 700,
          color: '#1847B8',
          letterSpacing: '0.12em',
        }}
      >
        00 // OBJECT MODEL SHEET · __ID__
      </div>
      <div style={{fontSize: 40, fontWeight: 700, marginTop: 12, letterSpacing: '-0.025em'}}>
        __TITLE__
      </div>
      <div style={{marginTop: 48, display: 'flex', justifyContent: 'flex-start'}}>
        <HeroObjectView state={s} />
      </div>
    </AbsoluteFill>
  );
};

export default defineModelSheet('__ID__', PLATES, ModelSheet);
