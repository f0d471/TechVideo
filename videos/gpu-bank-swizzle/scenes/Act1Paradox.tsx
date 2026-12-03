import React from 'react';
import {CeramicCard, HeroHeading, StageBeat} from '../../../src/core/motion';
import {useTimeline} from '../../../src/core/timeline';
import {
  AddressBitHeader,
  AddressBitRow,
  LogicalTileView,
  MONO,
  OBJ_COLORS as C,
  SvgDefs,
  SvgText as T,
  WarpLaneStrip,
} from '../model/objects';
import {WARP, arbitrate, place, warpRequest} from '../model/sim';

const acrossReq = warpRequest('rowMajor', 'row', 2);
const downReq = warpRequest('rowMajor', 'col', 2);
const acrossPasses = arbitrate(acrossReq).length;
const downPasses = arbitrate(downReq).length;

export const Act1Paradox: React.FC = () => {
  const {fps, progress} = useTimeline();

  // Beat 1: 对象 ② Tile + 同读 128 B 的性能反差
  const rowSweep = progress('row_read', fps * 0.65);
  const colSweep = progress('col_read', fps * 0.65);
  const whyPulse = progress('why_diff', fps * 0.5);

  // Beat 2A: 对象 ① Warp 32 条 lane 发出的字节地址
  const bytesShow = progress('warp_bytes', fps * 0.6);

  // Beat 2B: 对象 ③ 硬件地址三段切片（US 8,108,625 B1 FIG. 4）
  const row1Show = progress('three_fields', fps * 0.5, fps * 0.25);
  const row2Show = progress('row_col_bits', fps * 0.55);

  return (
    <>
      {/* ── Beat 1：对象 ② Tile 与 1 拍 vs 32 拍悬殊对比 ── */}
      <StageBeat from="seg1_question" to="seg2_address">
        <HeroHeading
          kicker="共享内存访存反差 · Warp × 32×32 矩阵"
          title="同一张 32×32 矩阵，同样读取 128 字节"
          subtitle="只把下标从 tile[2][lane] 换成 tile[lane][2]，吞吐量相差 32 倍"
          marginBottom={28}
        />
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 56,
          }}
        >
          <CeramicCard style={{padding: '28px 34px'}}>
            <svg width={760} height={690} viewBox="0 0 760 690">
              <LogicalTileView
                x={68}
                y={58}
                pitch={19.5}
                hlRow={rowSweep > 0.02 ? 2 : undefined}
                hlRowProgress={rowSweep}
                hlCol={colSweep > 0.02 ? 2 : undefined}
                hlColProgress={colSweep}
                dimNonFocus={colSweep * 0.45}
              />
            </svg>
          </CeramicCard>

          <div style={{display: 'flex', flexDirection: 'column', gap: 26, width: 640}}>
            <CeramicCard
              style={{
                padding: '30px 36px',
                borderColor: rowSweep > 0.1 ? 'rgba(0, 102, 255, 0.28)' : undefined,
                opacity: 0.35 + 0.65 * Math.max(0.4, rowSweep),
              }}
            >
              <div style={{fontFamily: MONO, fontSize: 18, color: C.cobalt, fontWeight: 700}}>
                横着读第 2 行 · tile[2][lane]
              </div>
              <div style={{display: 'flex', alignItems: 'baseline', gap: 18, marginTop: 12}}>
                <span style={{fontSize: 64, fontWeight: 700, color: C.cobalt, letterSpacing: '-0.03em'}}>
                  {acrossPasses} 拍
                </span>
                <span style={{fontSize: 24, fontWeight: 600, color: C.ink}}>
                  32 笔请求全部并行完成
                </span>
              </div>
              <div style={{marginTop: 8, fontSize: 19, color: C.ink2}}>
                传输数据量：32 × 4 B = 128 B · 有效带宽 100%
              </div>
            </CeramicCard>

            <CeramicCard
              style={{
                padding: '30px 36px',
                borderColor: colSweep > 0.1 ? 'rgba(225, 29, 72, 0.32)' : undefined,
                opacity: 0.22 + 0.78 * colSweep,
              }}
            >
              <div style={{fontFamily: MONO, fontSize: 18, color: C.red, fontWeight: 700}}>
                竖着读第 2 列 · tile[lane][2]
              </div>
              <div style={{display: 'flex', alignItems: 'baseline', gap: 18, marginTop: 12}}>
                <span style={{fontSize: 64, fontWeight: 700, color: C.red, letterSpacing: '-0.03em'}}>
                  {downPasses} 拍
                </span>
                <span style={{fontSize: 24, fontWeight: 600, color: C.ink}}>
                  被迫排队串行服务
                </span>
              </div>
              <div style={{marginTop: 8, fontSize: 19, color: C.ink2}}>
                同样读取 128 B · 有效带宽跌至 3.1%
              </div>
            </CeramicCard>

            <div
              style={{
                padding: '16px 24px',
                borderRadius: 16,
                background: C.cobaltSoft,
                color: C.cobalt,
                fontSize: 21,
                fontWeight: 600,
                textAlign: 'center',
                opacity: whyPulse,
              }}
            >
              答案不在代码表面，而在字节地址如何切进硬件 →
            </div>
          </div>
        </div>
      </StageBeat>

      {/* ── Beat 2A：对象 ① Warp 交给共享内存的 32 个字节地址 ── */}
      <StageBeat from="seg2_address" to="three_fields">
        <HeroHeading
          kicker="Warp 访存请求 · 32 条线程的字节偏移"
          title="Warp 交给共享内存硬件的，只是 32 个字节偏移"
          subtitle="连续 4 字节字依次进入 Bank 0…31；每隔 128 字节又回到同一个 Bank"
          marginBottom={26}
        />
        <CeramicCard style={{padding: '28px 36px'}}>
          <svg width={1740} height={590} viewBox="0 0 1740 590">
            <WarpLaneStrip x={58} y={32} pitch={51} showLanes />

            <T x={58} y={168} s={24} w={700} c={C.cobalt}>
              横着读第 2 行
            </T>
            <T x={246} y={168} s={19} m c={C.ink2}>
              lane i → 256 + 4·i（步长 4 B）
            </T>
            <WarpLaneStrip
              x={58}
              y={184}
              pitch={51}
              showLanes={false}
              requests={acrossReq}
              byteOpacity={0.35 + 0.65 * bytesShow}
              bankOpacity={bytesShow}
              tone="cobalt"
            />

            <T x={58} y={394} s={24} w={700} c={C.red}>
              竖着读第 2 列
            </T>
            <T x={246} y={394} s={19} m c={C.ink2}>
              lane i → 8 + 128·i（步长 128 B = 32 个字）
            </T>
            <WarpLaneStrip
              x={58}
              y={410}
              pitch={51}
              showLanes={false}
              requests={downReq}
              byteOpacity={0.35 + 0.65 * bytesShow}
              bankOpacity={bytesShow}
              tone="red"
            />
          </svg>
        </CeramicCard>
      </StageBeat>

      {/* ── Beat 2B：对象 ③ 12 位地址硬件切片（US 8,108,625 B1 FIG. 4） ── */}
      <StageBeat from="three_fields" to="seg3_banks">
        <HeroHeading
          kicker="硬件地址切分 · NVIDIA 专利 US 8,108,625 B1 FIG. 4"
          title="硬件把每个字节地址直接切成三段信号线"
          subtitle="行主序 [32][32] 下：高位字线号 = 逻辑行 r，中间五位 Bank 号 = 逻辑列 c"
          marginBottom={26}
        />
        <CeramicCard style={{padding: '32px 44px'}}>
          <svg width={1680} height={580} viewBox="0 0 1680 580">
            <SvgDefs />
            <AddressBitHeader x={320} y={42} bw={74} />

            {[0, 1, 2].map((r, idx) => {
              const p = place('rowMajor', r, 2);
              const op = idx === 0 ? 1 : idx === 1 ? 0.25 + 0.75 * row1Show : 0.2 + 0.8 * row2Show;
              return (
                <AddressBitRow
                  key={r}
                  x={320}
                  y={128 + idx * 116}
                  bw={74}
                  byte={p.byte}
                  label={`tile[${r}][2] = ${String(p.byte).padStart(3, ' ')} B`}
                  note={`→ 字线 ${p.wordline}，Bank ${p.bank}`}
                  opacity={op}
                />
              );
            })}

            {/* 底部结论高亮条 */}
            <g opacity={0.2 + 0.8 * row2Show}>
              <rect
                x={320}
                y={484}
                width={5 * 74 - 6}
                height={54}
                rx={12}
                fill={C.cobaltSoft}
              />
              <T x={320 + 2.5 * 74} y={518} s={20} w={700} a="middle" c={C.cobalt}>
                字线位 [11:7] = 行号 r（0, 1, 2…）
              </T>
              <rect
                x={320 + 5 * 74 + 4}
                y={484}
                width={5 * 74 - 8}
                height={54}
                rx={12}
                fill={C.redSoft}
              />
              <T x={320 + 7.5 * 74} y={518} s={20} w={700} a="middle" c={C.red}>
                Bank 位 [6:2] 恒为 00010 = Bank 2！
              </T>
            </g>
          </svg>
        </CeramicCard>
      </StageBeat>
    </>
  );
};
