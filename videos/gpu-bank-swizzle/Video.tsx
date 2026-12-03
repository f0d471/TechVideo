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

const Stage: React.FC = () => (
  <>
    <ColdOpenTitle />
    <Act1Paradox />
    <Act2CrossbarSim />
    <Act3PaddingTrap />
    <Act4XorSwizzle />
    <Act5Finale />
    <SoundStage
      ambient={{volume: 0.028}}
      events={[
        {at: 'cold_open', sound: 'reveal', volume: 0.15},
        {at: 'row_read', sound: 'pulse', volume: 0.1},
        {at: 'col_read', sound: 'latch', volume: 0.12},
        {at: 'warp_bytes', sound: 'tick', volume: 0.08},
        {at: 'three_fields', sound: 'whoosh', volume: 0.1},
        {at: 'row_col_bits', sound: 'latch', volume: 0.1},
        {at: 'fill_banks', sound: 'reveal', volume: 0.12},
        {at: 'across_32', sound: 'pulse', volume: 0.1},
        {at: 'stack_bank2', sound: 'latch', volume: 0.12},
        {at: 'open_bank2', sound: 'whoosh', volume: 0.1},
        {at: 'precharge_wl', sound: 'tick', volume: 0.08},
        {at: 'sense_amp', sound: 'pulse', volume: 0.09},
        {at: 'short_circuit', sound: 'latch', volume: 0.13},
        {at: 'row_pass1', sound: 'pulse', volume: 0.1},
        {at: 'col_funnel', sound: 'latch', volume: 0.12},
        {at: 'reissue_32', sound: 'tick', volume: 0.09},
        {at: 'pad_shift', sound: 'whoosh', volume: 0.11},
        {at: 'pad_1pass', sound: 'pulse', volume: 0.1},
        {at: 'pad_misalign', sound: 'latch', volume: 0.12},
        {at: 'xor_bits', sound: 'pulse', volume: 0.1},
        {at: 'xor_permute', sound: 'whoosh', volume: 0.12},
        {at: 'xor_crossbar', sound: 'reveal', volume: 0.13},
        {at: 'code_write', sound: 'tick', volume: 0.09},
        {at: 'code_read', sound: 'tick', volume: 0.09},
        {at: 'final_summary', sound: 'reveal', volume: 0.12},
      ]}
    />
  </>
);

export default defineVideo('gpu-bank-swizzle', manifest as VideoManifest, Stage, {
  theme: 'daylight',
  captions: true,
});
