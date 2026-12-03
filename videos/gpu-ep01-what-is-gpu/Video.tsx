import React from 'react';
import {defineVideo} from '../../src/core/VideoShell';
import {SoundStage} from '../../src/core/sfx';
import {VideoManifest} from '../../src/core/timeline';
import manifest from './build/manifest.json';
import {ColdOpenTitle} from './scenes/ColdOpenTitle';
import {Act1Workloads} from './scenes/Act1Workloads';
import {Act2DiePartition} from './scenes/Act2DiePartition';
import {Act3SoftwareAndSim} from './scenes/Act3SoftwareAndSim';
import {Act4LatencyHiding} from './scenes/Act4LatencyHiding';
import {Act5HeteroOutro} from './scenes/Act5HeteroOutro';

const Stage: React.FC = () => (
  <>
    <ColdOpenTitle />
    <Act1Workloads />
    <Act2DiePartition />
    <Act3SoftwareAndSim />
    <Act4LatencyHiding />
    <Act5HeteroOutro />
    <SoundStage
      ambient={{volume: 0.028}}
      events={[
        {at: 'cold_open', sound: 'reveal', volume: 0.14},
        {at: 'serial_task', sound: 'tick', volume: 0.09},
        {at: 'serial_raw', sound: 'tick', volume: 0.09},
        {at: 'serial_branch', sound: 'latch', volume: 0.11},
        {at: 'parallel_task', sound: 'whoosh', volume: 0.11},
        {at: 'pixel_indep', sound: 'pulse', volume: 0.1},
        {at: 'seg2_cpu_die', sound: 'reveal', volume: 0.11},
        {at: 'cpu_control', sound: 'tick', volume: 0.08},
        {at: 'cpu_cache', sound: 'tick', volume: 0.08},
        {at: 'seg3_gpu_die', sound: 'whoosh', volume: 0.11},
        {at: 'gpu_alus', sound: 'pulse', volume: 0.11},
        {at: 'gpu_summary', sound: 'reveal', volume: 0.11},
        {at: 'seg4_software', sound: 'whoosh', volume: 0.1},
        {at: 'sw_gpu', sound: 'whoosh', volume: 0.1},
        {at: 'sw_launch', sound: 'pulse', volume: 0.12},
        {at: 'run_serial', sound: 'tick', volume: 0.09},
        {at: 'serial_result', sound: 'latch', volume: 0.11},
        {at: 'run_parallel', sound: 'tick', volume: 0.09},
        {at: 'gpu_finish', sound: 'reveal', volume: 0.13},
        {at: 'single_group', sound: 'latch', volume: 0.11},
        {at: 'five_groups', sound: 'whoosh', volume: 0.11},
        {at: 'full_100', sound: 'reveal', volume: 0.12},
        {at: 'seg8_hetero_outro', sound: 'reveal', volume: 0.12},
        {at: 'next_ep', sound: 'pulse', volume: 0.09},
      ]}
    />
  </>
);

export default defineVideo('gpu-ep01-what-is-gpu', manifest as VideoManifest, Stage, {
  theme: 'daylight',
  captions: true,
});
