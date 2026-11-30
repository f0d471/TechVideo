import React from 'react';
import {defineVideo} from '../../src/core/VideoShell';
import {SoundStage} from '../../src/core/sfx';
import {VideoManifest} from '../../src/core/timeline';
import manifest from './build/manifest.json';
import {Act1Paradox} from './scenes/Act1Paradox';
import {Act2CrossbarSim} from './scenes/Act2CrossbarSim';
import {Act3PaddingTrap} from './scenes/Act3PaddingTrap';
import {Act4XorSwizzle} from './scenes/Act4XorSwizzle';
import {Act5Finale} from './scenes/Act5Finale';
import {ColdOpenTitle} from './scenes/HudChrome';

const Stage: React.FC = () => {
  return (
    <>
      <SoundStage
        ambient={{volume: 0.035}}
        events={[
          {at: 'open_die', sound: 'reveal', volume: 0.16},
          {at: 'title_in', sound: 'tick', volume: 0.12},
          {at: 'act1_start', sound: 'whoosh', volume: 0.13},
          {at: 'row_fast', sound: 'pulse', volume: 0.16},
          {at: 'col_crash', sound: 'latch', volume: 0.2},
          {at: 'zoom_banks', sound: 'whoosh', volume: 0.13},
          {at: 'split_banks', sound: 'tick', volume: 0.16},
          {at: 'matrix_32', sound: 'whoosh', volume: 0.12},
          {at: 'col_same_bank', sound: 'latch', volume: 0.18},
          {at: 'sim_row_ok', sound: 'pulse', volume: 0.16},
          {at: 'sim_col_hit', sound: 'latch', volume: 0.2},
          {at: 'act3_padding', sound: 'whoosh', volume: 0.13},
          {at: 'pad_shift', sound: 'tick', volume: 0.15},
          {at: 'pad_trap', sound: 'whoosh', volume: 0.13},
          {at: 'pad_misalign', sound: 'latch', volume: 0.18},
          {at: 'act4_swizzle', sound: 'whoosh', volume: 0.13},
          {at: 'swizzle_formula', sound: 'reveal', volume: 0.18},
          {at: 'zoom_8x8', sound: 'whoosh', volume: 0.12},
          {at: 'bijection_row', sound: 'pulse', volume: 0.15},
          {at: 'bijection_col', sound: 'pulse', volume: 0.17},
          {at: 'all_32_green', sound: 'reveal', volume: 0.17},
          {at: 'act5_finale', sound: 'whoosh', volume: 0.13},
          {at: 'code_write', sound: 'tick', volume: 0.15},
          {at: 'code_read', sound: 'tick', volume: 0.15},
          {at: 'summary_table', sound: 'whoosh', volume: 0.12},
          {at: 'summary_swizzle', sound: 'reveal', volume: 0.18},
          {at: 'closing_brand', sound: 'reveal', volume: 0.16},
        ]}
      />

      {/* Luminous Daylight Studio Canvas — Sequential Single-Focus Beats */}
      <ColdOpenTitle />
      <Act1Paradox />
      <Act2CrossbarSim />
      <Act3PaddingTrap />
      <Act4XorSwizzle />
      <Act5Finale />
    </>
  );
};

export default defineVideo('gpu-bank-swizzle', manifest as VideoManifest, Stage, {
  theme: 'daylight',
  captions: true,
});
