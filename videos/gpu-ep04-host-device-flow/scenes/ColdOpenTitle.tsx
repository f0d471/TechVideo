import React from 'react';
import {CeramicCard, StageBeat} from '../../../src/core/motion';
import {C, MONO, MotherboardBandwidthAndVramView, SANS} from '../model/objects';

export const ColdOpenTitle: React.FC = () => (
  <StageBeat from="cold_open" to="seg1_bandwidth_wall" layout="centered">
    <div style={{width: 1808, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 40}}>
      <div style={{width: 640}}>
        <div
          style={{
            display: 'inline-block',
            padding: '5px 12px',
            borderRadius: 0,
            background: C.ink,
            color: '#FAF9F6',
            fontFamily: MONO,
            fontSize: 13.5,
            fontWeight: 700,
            letterSpacing: '0.08em',
            marginBottom: 18,
          }}
        >
          EPISODE 04 · UNIT 01 // HOST, DEVICE, MMIO &amp; DMA
        </div>
        <div
          style={{
            fontFamily: SANS,
            fontSize: 44,
            fontWeight: 800,
            lineHeight: 1.2,
            letterSpacing: '-0.025em',
            color: C.ink,
          }}
        >
          数据怎样跨过主板进显卡：
          <br />
          从五级流水看透 Host、
          <br />
          Device、MMIO 与 DMA
        </div>
        <div style={{marginTop: 22, fontSize: 19.5, lineHeight: 1.62, color: C.inkSec}}>
          接续上集错误码 700，用本科计组 CPU 五级流水线 + 总线模型一步推导出独立显存、二级指针写回、MMIO 门铃、DMA 引擎与显存常驻加速。
        </div>
      </div>

      <CeramicCard accentColor={C.amber} style={{width: 1128, padding: 14}}>
        <MotherboardBandwidthAndVramView width={1100} height={450} mode="isolated_vram" />
      </CeramicCard>
    </div>
  </StageBeat>
);
