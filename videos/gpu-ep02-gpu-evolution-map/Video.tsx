import React from 'react';
import {defineVideo} from '../../src/core/VideoShell';
import {SoundStage} from '../../src/core/sfx';
import {VideoManifest} from '../../src/core/timeline';
import manifest from './build/manifest.json';
import {Act1Evolution} from './scenes/Act1Evolution';
import {Act2LoadBalanceAndGpgpu} from './scenes/Act2LoadBalanceAndGpgpu';
import {Act3UnifiedAndFermi} from './scenes/Act3UnifiedAndFermi';
import {Act4FullChipMap} from './scenes/Act4FullChipMap';
import {Act5GpcSmAndCrossPlatform} from './scenes/Act5GpcSmAndCrossPlatform';
import {ColdOpenTitle} from './scenes/ColdOpenTitle';

const Stage: React.FC = () => (
  <>
    <SoundStage
      ambient={{volume: 0.022}}
      events={[
        {at: 'cold_open', sound: 'reveal', volume: 0.14},
        {at: 'seg1_3d_and_programmable', sound: 'whoosh', volume: 0.12},
        {at: 'shader_prog', sound: 'latch', volume: 0.14},
        {at: 'seg2_load_imbalance', sound: 'whoosh', volume: 0.12},
        {at: 'sim_pix', sound: 'tick', volume: 0.12},
        {at: 'sim_unified', sound: 'pulse', volume: 0.14},
        {at: 'seg3_gpgpu_to_cuda', sound: 'whoosh', volume: 0.12},
        {at: 'lane_cuda', sound: 'latch', volume: 0.14},
        {at: 'fermi_pillars', sound: 'reveal', volume: 0.14},
        {at: 'seg4_full_chip_map', sound: 'whoosh', volume: 0.12},
        {at: 'map_compute', sound: 'tick', volume: 0.11},
        {at: 'map_cache_mem', sound: 'pulse', volume: 0.12},
        {at: 'seg5_sm_and_matrix', sound: 'whoosh', volume: 0.12},
        {at: 'mat_tensor', sound: 'latch', volume: 0.13},
        {at: 'seg6_three_platforms', sound: 'reveal', volume: 0.14},
        {at: 'next_ep', sound: 'latch', volume: 0.13},
      ]}
    />
    <ColdOpenTitle />
    <Act1Evolution />
    <Act2LoadBalanceAndGpgpu />
    <Act3UnifiedAndFermi />
    <Act4FullChipMap />
    <Act5GpcSmAndCrossPlatform />
  </>
);

export default defineVideo('gpu-ep02-gpu-evolution-map', manifest as VideoManifest, Stage, {
  theme: 'daylight',
  captions: true,
});
