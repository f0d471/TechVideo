import React from 'react';
import {defineVideo} from '../../src/core/VideoShell';
import {CeramicCard, HeroHeading, StageBeat} from '../../src/core/motion';
import {SoundStage} from '../../src/core/sfx';
import {VideoManifest} from '../../src/core/timeline';
import manifest from './build/manifest.json';
import {HeroObjectView} from './model/objects';
import {initialState} from './model/sim';

const Stage: React.FC = () => {
  const state = initialState();
  return (
    <>
      <SoundStage
        ambient={{volume: 0.028}}
        events={[{at: 'intro', sound: 'reveal', volume: 0.15}]}
      />
      <StageBeat from="intro">
        <HeroHeading
          kicker="核心结构 · 原理拆解"
          title="__TITLE__"
          subtitle="主舞台 1808px · 0px 瑞士工程制图规范"
        />
        <CeramicCard style={{padding: '24px 36px'}}>
          <HeroObjectView state={state} />
        </CeramicCard>
      </StageBeat>
    </>
  );
};

export default defineVideo('__ID__', manifest as VideoManifest, Stage, {
  theme: 'daylight',
  captions: true,
});
