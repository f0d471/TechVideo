import React from 'react';
import {defineVideo} from '../../src/core/VideoShell';
import {SoundStage} from '../../src/core/sfx';
import {VideoManifest} from '../../src/core/timeline';
import manifest from './build/manifest.json';
import {Act1BandwidthWall} from './scenes/Act1BandwidthWall';
import {Act2CStackAndMalloc} from './scenes/Act2CStackAndMalloc';
import {Act3CpuFiveStageMmio} from './scenes/Act3CpuFiveStageMmio';
import {Act4PioVsDma} from './scenes/Act4PioVsDma';
import {Act5NsightAndScaling} from './scenes/Act5NsightAndScaling';
import {ColdOpenTitle} from './scenes/ColdOpenTitle';

const Stage: React.FC = () => (
  <>
    <SoundStage
      ambient={{volume: 0.022}}
      events={[
        {at: 'cold_open', sound: 'reveal', volume: 0.14},
        {at: 'seg1_bandwidth_wall', sound: 'whoosh', volume: 0.12},
        {at: 'official_mem_spaces', sound: 'tick', volume: 0.11},
        {at: 'seg2_stack_and_malloc', sound: 'whoosh', volume: 0.12},
        {at: 'by_value_bug', sound: 'latch', volume: 0.13},
        {at: 'by_ptr_writeback', sound: 'pulse', volume: 0.13},
        {at: 'seg3_cpu5_mmio', sound: 'whoosh', volume: 0.12},
        {at: 'mmio_doorbell', sound: 'pulse', volume: 0.14},
        {at: 'mmio_page_fault', sound: 'latch', volume: 0.13},
        {at: 'seg4_pio_vs_dma', sound: 'whoosh', volume: 0.12},
        {at: 'dma_engine', sound: 'tick', volume: 0.12},
        {at: 'fence_and_free', sound: 'latch', volume: 0.12},
        {at: 'seg5_complete_and_nsight', sound: 'whoosh', volume: 0.12},
        {at: 'nsight_waveform', sound: 'tick', volume: 0.12},
        {at: 'nsight_kernel_d2h', sound: 'pulse', volume: 0.13},
        {at: 'official_copy_overlap', sound: 'tick', volume: 0.11},
        {at: 'seg6_scaling_and_unit2', sound: 'reveal', volume: 0.14},
        {at: 'k40_k100', sound: 'latch', volume: 0.13},
        {at: 'unit2_ep05_bridge', sound: 'pulse', volume: 0.13},
      ]}
    />
    <ColdOpenTitle />
    <Act1BandwidthWall />
    <Act2CStackAndMalloc />
    <Act3CpuFiveStageMmio />
    <Act4PioVsDma />
    <Act5NsightAndScaling />
  </>
);

export default defineVideo('gpu-ep04-host-device-flow', manifest as VideoManifest, Stage, {
  theme: 'daylight',
  captions: true,
});
