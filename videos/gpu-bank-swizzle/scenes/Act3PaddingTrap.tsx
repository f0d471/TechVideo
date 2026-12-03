import React from 'react';
import {CeramicCard, HeroHeading, StageBeat} from '../../../src/core/motion';
import {useTimeline} from '../../../src/core/timeline';
import {
  AddressBitHeader,
  AddressBitRow,
  BankArray32View,
  OBJ_COLORS as C,
  SvgDefs,
  SvgText as T,
} from '../model/objects';
import {BANKS, place} from '../model/sim';

export const Act3PaddingTrap: React.FC = () => {
  const {fps, progress} = useTimeline();

  // Beat 6A: 1024 个元素在 32 个 Bank 中从 rowMajor 平滑迁移到 padded [32][33]
  const padMorph = progress('pad_shift', fps * 1.35);
  const pad1Pass = progress('pad_1pass', fps * 0.5);

  // Beat 6B: 128 B 对齐边界失齐展示
  const gapGrow = progress('pad_misalign', fps * 0.8);
  const row1Pad = place('padded', 1, 0);

  return (
    <>
      {/* ── Beat 6A：对象 ④B 上的第一次布局变换：Padding [32][33] ── */}
      <StageBeat from="seg6_padding" to="pad_misalign">
        <HeroHeading
          kicker="方案一：行尾补位 · float tile[32][33]"
          title="每行末尾补 1 个 4B 空槽：第 2 列沿对角线散入 32 个不同 Bank"
          marginBottom={18}
        />
        <CeramicCard style={{padding: '22px 36px'}}>
          <svg width={1660} height={740} viewBox="0 0 1660 740">
            <SvgDefs />
            <BankArray32View
              layout="padded"
              morphFrom="rowMajor"
              morphProgress={padMorph}
              x={108}
              y={60}
              cw={45}
              ch={18.5}
              hlCol={2}
              showChrome
            />
            <T x={108} y={712} s={21} w={700} c={pad1Pass > 0.2 ? C.green : C.ink2}>
              {padMorph < 0.3
                ? '原布局 [32][32]：黑框标出的逻辑第 2 列全部叠在 Bank 2（32 拍）'
                : '补位 [32][33]：黑框第 2 列依次落入 Bank 2, 3, 4…1 → 竖读降回 1 拍！'}
            </T>
            <T
              x={108 + BANKS * 45}
              y={712}
              s={19}
              w={700}
              a="end"
              c={C.red}
              opacity={padMorph}
            >
              注意底部：多溢出到第 33 条字线（字线 32），斜线格为浪费的空槽
            </T>
          </svg>
        </CeramicCard>
      </StageBeat>

      {/* ── Beat 6B：Padding 的硬伤：132 B 跨度破坏 128 B 硬件对齐边界 ── */}
      <StageBeat from="pad_misalign" to="seg7_swizzle">
        <HeroHeading
          kicker="补位的隐藏代价 · 132 B 行跨度与硬件失齐"
          kickerColor={C.red}
          title="补位的代价：第 1 行起点偏移到 132 B，撞碎 128 B 硬件对齐边界"
          subtitle="宽向量 float4（16 B 对齐）与 Tensor Core ldmatrix / Hopper TMA（128 B 对齐）直接失齐报错"
          marginBottom={24}
        />
        <CeramicCard style={{padding: '32px 44px'}}>
          <svg width={1660} height={590} viewBox="0 0 1660 590">
            {/* 物理字节对齐标尺对比 */}
            <T x={130} y={88} s={20} w={700} a="end" c={C.ink2}>
              标准 [32][32]
            </T>
            <rect x={156} y={52} width={720} height={56} rx={10} fill={C.cobaltSoft} />
            <T x={516} y={87} s={19} w={700} a="middle" c={C.cobalt}>
              Row 0（32 × 4 B = 128 B）
            </T>
            <rect x={880} y={52} width={660} height={56} rx={10} fill={C.faint} />
            <T x={1210} y={87} s={19} w={600} a="middle" c={C.ink2}>
              Row 1 起点 = 128 B（严格对齐）
            </T>

            {/* 128 B 硬件对齐基准线 */}
            <line
              x1={878}
              x2={878}
              y1={26}
              y2={256}
              stroke={C.cobalt}
              strokeWidth={2.5}
              strokeDasharray="7 6"
            />
            <T x={864} y={36} s={17} w={700} a="end" c={C.cobalt} m>
              128 B 硬件对齐边界 ↓
            </T>

            {/* 补位 [32][33] 行 */}
            <T x={130} y={190} s={20} w={700} a="end" c={C.red}>
              补位 [32][33]
            </T>
            <rect x={156} y={154} width={720} height={56} rx={10} fill={C.cobaltSoft} />
            <T x={516} y={189} s={19} w={700} a="middle" c={C.cobalt}>
              Row 0（128 B）
            </T>
            <rect
              x={880}
              y={154}
              width={118 * (0.25 + 0.75 * gapGrow)}
              height={56}
              rx={8}
              fill={C.redSoft}
              stroke={C.red}
              strokeWidth={2}
            />
            <T
              x={880 + 59 * (0.25 + 0.75 * gapGrow)}
              y={189}
              s={17}
              w={700}
              a="middle"
              c={C.red}
              m
              opacity={gapGrow}
            >
              +4 B 空槽
            </T>
            <rect
              x={884 + 118 * (0.25 + 0.75 * gapGrow)}
              y={154}
              width={538}
              height={56}
              rx={10}
              fill={C.redSoft}
            />
            <T
              x={1155 + 59 * gapGrow}
              y={189}
              s={19}
              w={700}
              a="middle"
              c={C.red}
            >
              Row 1 错位起点 = 132 B（+4 B 失齐！）
            </T>

            {/* 下方接对象 ③：展示 tile[1][0] = 132 B 的真实地址位切片 */}
            <AddressBitHeader x={320} y={328} bw={74} />
            <AddressBitRow
              x={320}
              y={404}
              bw={74}
              byte={row1Pad.byte}
              label="tile[1][0] = 132 B"
              note={`→ 字线 ${row1Pad.wordline}，Bank ${row1Pad.bank}（偏离 Bank 0 起点）`}
            />

            <rect x={320} y={502} width={888} height={52} rx={12} fill={C.redSoft} />
            <T x={764} y={535} s={19} w={700} a="middle" c={C.red} m>
              132 B mod 16 B = 4 B ≠ 0  ·  float4 / ldmatrix / TMA 硬件对齐检查失败
            </T>
          </svg>
        </CeramicCard>
      </StageBeat>
    </>
  );
};
