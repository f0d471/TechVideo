import React from 'react';
import {defineVideo} from '../../src/core/VideoShell';
import {SoundStage} from '../../src/core/sfx';
import {VideoManifest} from '../../src/core/timeline';
import manifest from './build/manifest.json';
import {Act1StackAndNvcc} from './scenes/Act1StackAndNvcc';
import {Act2HelloSyncTrap} from './scenes/Act2HelloSyncTrap';
import {Act3ForToThreadIdx} from './scenes/Act3ForToThreadIdx';
import {Act4MultiBlockAndBounds} from './scenes/Act4MultiBlockAndBounds';
import {Act5PtxSassAndBridge} from './scenes/Act5PtxSassAndBridge';
import {ColdOpenTitle} from './scenes/ColdOpenTitle';

const Stage: React.FC = () => (
  <>
    <SoundStage
      ambient={{volume: 0.022}}
      events={[
        {at: 'cold_open', sound: 'reveal', volume: 0.14},
        {at: 'seg1_cpp_to_nvcc', sound: 'whoosh', volume: 0.12},
        {at: 'isa_decoder_wall', sound: 'latch', volume: 0.13},
        {at: 'cuda_qualifiers', sound: 'tick', volume: 0.12},
        {at: 'nvcc_split_flow', sound: 'pulse', volume: 0.13},
        {at: 'seg2_hello_sync_trap', sound: 'whoosh', volume: 0.12},
        {at: 'trap_no_sync', sound: 'latch', volume: 0.13},
        {at: 'fix_sync', sound: 'reveal', volume: 0.13},
        {at: 'seg3_for_to_threadidx', sound: 'whoosh', volume: 0.12},
        {at: 'gpu_space_unroll', sound: 'pulse', volume: 0.13},
        {at: 'seg4_multiblock_and_bounds', sound: 'whoosh', volume: 0.12},
        {at: 'global_idx_ruler', sound: 'tick', volume: 0.12},
        {at: 'bounds_we_gate', sound: 'latch', volume: 0.13},
        {at: 'seg5_ptx_and_sass', sound: 'whoosh', volume: 0.12},
        {at: 'sass_s2r', sound: 'tick', volume: 0.11},
        {at: 'sass_isetp', sound: 'tick', volume: 0.11},
        {at: 'seg6_malloc_crash_bridge', sound: 'latch', volume: 0.14},
        {at: 'error_700', sound: 'subdrop', volume: 0.13},
      ]}
    />
    <ColdOpenTitle />
    <Act1StackAndNvcc />
    <Act2HelloSyncTrap />
    <Act3ForToThreadIdx />
    <Act4MultiBlockAndBounds />
    <Act5PtxSassAndBridge />
  </>
);

export default defineVideo('gpu-ep03-c-to-cuda', manifest as VideoManifest, Stage, {
  theme: 'daylight',
  captions: true,
});
