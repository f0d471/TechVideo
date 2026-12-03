import React from 'react';
import {CeramicCard, HeroHeading, StageBeat} from '../../../src/core/motion';
import {useTimeline} from '../../../src/core/timeline';
import {
  AddressBitHeader,
  AddressBitRow,
  BankArray32View,
  ConflictCrossbarView,
  OBJ_COLORS as C,
  SvgDefs,
  SvgText as T,
} from '../model/objects';
import {BANKS, place, warpRequest} from '../model/sim';

const xorColReq = warpRequest('xor', 'col', 2);

export const Act4XorSwizzle: React.FC = () => {
  const {fps, progress} = useTimeline();

  // Beat 7A: 对象 ③ 地址位异或门 Swizzle<5,0,5>
  const xorBridge = progress('xor_bits', fps * 0.75);

  // Beat 7B: 对象 ④B 1024 个元素在各自字线内完成异或对偶置换
  const xorMorph = progress('xor_permute', fps * 1.5);

  const plain22 = place('rowMajor', 2, 2);
  const swz22 = place('xor', 2, 2);
  const bw = 72;
  const x0 = 360;

  return (
    <>
      {/* ── Beat 7A：对象 ③ 地址切片上的无损 XOR 门（CuTe Swizzle<5,0,5>） ── */}
      <StageBeat from="seg7_swizzle" to="xor_permute">
        <HeroHeading
          kicker="方案二：异或编址 · CuTe Swizzle<5,0,5>"
          kickerColor={C.green}
          title="保持 [32][32] 零额外空间：把 5 位字线号异或进 5 位 Bank 号"
          subtitle="phys_col = col ^ row —— 只重排每行内部的列号，绝不跨越 128 B 行边界"
          marginBottom={24}
        />
        <CeramicCard style={{padding: '32px 44px'}}>
          <svg width={1680} height={560} viewBox="0 0 1680 560">
            <AddressBitHeader x={x0} y={42} bw={bw} />

            <AddressBitRow
              x={x0}
              y={122}
              bw={bw}
              byte={plain22.byte}
              label={`原地址 tile[2][2] = ${plain22.byte} B`}
              note={`→ 字线 ${plain22.wordline}，Bank ${plain22.bank}`}
            />

            {/* 5 位字线号异或桥接进 5 位 Bank 号 */}
            <g opacity={0.2 + 0.8 * xorBridge}>
              <path
                d={`M ${x0 + 2.5 * bw} 186 C ${x0 + 2.5 * bw} 310, ${x0 + 7.5 * bw} 265, ${x0 + 7.5 * bw} 336`}
                fill="none"
                stroke={C.green}
                strokeWidth={3.5}
                strokeDasharray="7 6"
              />
              <circle
                cx={x0 + 7.5 * bw}
                cy={354}
                r={20}
                fill="#FFFFFF"
                stroke={C.green}
                strokeWidth={3}
              />
              <T x={x0 + 7.5 * bw} y={363} s={25} w={700} a="middle" c={C.green}>
                ⊕
              </T>
              <T x={x0 + 7.5 * bw + 32} y={361} s={18.5} w={700} a="start" c={C.green} m>
                bank = col ^ row  (2 ^ 2 = 0)
              </T>
            </g>

            <AddressBitRow
              x={x0}
              y={392}
              bw={bw}
              byte={swz22.byte}
              bankOverride={swz22.bank}
              bankTone="green"
              label="XOR 编址后"
              note={`→ 字线仍为 ${swz22.wordline}，Bank 变为 ${swz22.bank}！`}
              opacity={0.25 + 0.75 * xorBridge}
            />

            <rect
              x={x0}
              y={484}
              width={12 * bw}
              height={50}
              rx={12}
              fill={C.greenSoft}
              opacity={xorBridge}
            />
            <T
              x={x0 + 6 * bw}
              y={516}
              s={19}
              w={700}
              a="middle"
              c={C.green}
              opacity={xorBridge}
            >
              双射性质：固定任意行 r 或固定任意列 c，c ⊕ r 都精准遍历 0…31 全部 32 个 Bank
            </T>
          </svg>
        </CeramicCard>
      </StageBeat>

      {/* ── Beat 7B：对象 ④B 1024 个元素在各自字线内完成异或蝶形置换 ── */}
      <StageBeat from="xor_permute" to="xor_crossbar">
        <HeroHeading
          kicker="行内双射置换 · 32 个 Bank 中的真实落位"
          kickerColor={C.green}
          title="看 32 个 Bank 里的真实变化：每行留在原字线内，第 2 列散入 32 个不同 Bank"
          marginBottom={18}
        />
        <CeramicCard style={{padding: '22px 36px'}}>
          <svg width={1660} height={735} viewBox="0 0 1660 735">
            <SvgDefs />
            <BankArray32View
              layout="xor"
              morphFrom="rowMajor"
              morphProgress={xorMorph}
              x={108}
              y={62}
              cw={45}
              ch={19}
              hlCol={2}
              showChrome
            />
            <T x={108} y={708} s={21} w={700} c={C.green}>
              黑框第 2 列落点：Bank 2, 3, 0, 1, 6, 7, 4, 5 … 精准覆盖 32 个互异 Bank！
            </T>
            <T x={108 + BANKS * 45} y={708} s={20} w={700} a="end" c={C.cobalt}>
              纵向严守 32 条字线 · 每行起点严格 128 B 对齐
            </T>
          </svg>
        </CeramicCard>
      </StageBeat>

      {/* ── Beat 7C：对象 ⑤ 冲突逻辑与地址交叉开关验证：竖读第 2 列 1 拍走通 ── */}
      <StageBeat from="xor_crossbar" to="seg8_code">
        <HeroHeading
          kicker="交叉开关验证 · 竖读第 2 列零冲突走通"
          kickerColor={C.green}
          title="竖着读第 2 列：32 条请求经交叉开关各进各的 Bank，1 拍满带宽完成"
          marginBottom={18}
        />
        <CeramicCard
          style={{
            padding: '20px 30px',
            borderColor: 'rgba(5, 150, 105, 0.3)',
          }}
        >
          <svg width={1720} height={710} viewBox="0 0 1720 710">
            <ConflictCrossbarView
              requests={xorColReq}
              passIndex={0}
              x={54}
              y={42}
              pitch={48}
              tone="green"
            />
            <T x={52} y={668} s={22} w={700} c={C.green}>
              第 01 / 01 拍：32 条 lane 同时命中 Bank 0…31 各自对应的字线 · 0 冲突重发 · 128 B 对齐 · 零额外空间
            </T>
          </svg>
        </CeramicCard>
      </StageBeat>
    </>
  );
};
