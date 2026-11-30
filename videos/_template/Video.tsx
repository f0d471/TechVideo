import React from 'react';
import {defineVideo} from '../../src/core/VideoShell';
import {HeroHeading, StageBeat} from '../../src/core/motion';
import {SoundStage} from '../../src/core/sfx';
import {VideoManifest} from '../../src/core/timeline';
import manifest from './build/manifest.json';

const Stage: React.FC = () => {
  return (
    <>
      <SoundStage
        ambient={{volume: 0.04}}
        events={[{at: 'intro', sound: 'reveal', volume: 0.18}]}
      />
      <StageBeat from="intro">
        <HeroHeading title="__TITLE__" />
      </StageBeat>
    </>
  );
};

export default defineVideo('__ID__', manifest as VideoManifest, Stage, {
  theme: 'daylight',
  captions: true,
});
