// 对象模型表：每张图版调用 ./objects.tsx 中唯一标准画法。
// 正片 scenes/*.tsx 与本文件共用同一套组件与 ./sim.ts 引擎，确保片中所有对象确定一致。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {defineModelSheet} from '../../../src/core/VideoShell';
import {
  AddressBitHeader,
  AddressBitRow,
  BankArray32View,
  ConflictCrossbarView,
  LogicalTileView,
  MONO,
  OBJ_COLORS as C,
  SANS,
  SramBankCircuit,
  SvgDefs,
  SvgText as T,
  WarpLaneStrip,
} from './objects';
import {
  BANKS,
  LAYOUTS,
  Layout,
  N,
  WARP,
  arbitrate,
  bankImage,
  place,
  warpRequest,
} from './sim';

const W = 1920;

type Tier = 'A' | 'B' | 'C' | 'D';
const TIER: Record<Tier, {name: string; color: string}> = {
  A: {name: '官方文档', color: C.cobalt},
  B: {name: '专利 / 论文', color: C.violet},
  C: {name: '电路教科书', color: C.amber},
  D: {name: '示意简化', color: C.muted},
};

const Plate: React.FC<{
  index: string;
  object: string;
  title: string;
  sources: [Tier, string][];
  children: React.ReactNode;
}> = ({index, object, title, sources, children}) => (
  <AbsoluteFill
    style={{
      background:
        'radial-gradient(ellipse 80% 62% at 50% 42%, #FFFFFF 0%, #F5F7FA 100%)',
      fontFamily: SANS,
      color: C.ink,
    }}
  >
    <div
      style={{
        position: 'absolute',
        left: 96,
        top: 52,
        display: 'flex',
        alignItems: 'baseline',
        gap: 18,
      }}
    >
      <span
        style={{
          fontFamily: MONO,
          fontSize: 18,
          color: C.muted,
          letterSpacing: '0.08em',
        }}
      >
        {index}
      </span>
      <span
        style={{
          fontSize: 18,
          fontWeight: 600,
          color: C.cobalt,
          letterSpacing: '0.16em',
        }}
      >
        {object}
      </span>
    </div>
    <div
      style={{
        position: 'absolute',
        left: 96,
        top: 86,
        fontSize: 40,
        fontWeight: 700,
        letterSpacing: '-0.015em',
      }}
    >
      {title}
    </div>
    <svg
      width={W}
      height={1080}
      viewBox={`0 0 ${W} 1080`}
      style={{position: 'absolute', inset: 0}}
    >
      <SvgDefs />
      {children}
    </svg>
    <div
      style={{
        position: 'absolute',
        left: 96,
        right: 96,
        bottom: 32,
        display: 'flex',
        flexWrap: 'wrap',
        gap: '6px 26px',
        fontSize: 15,
        color: C.ink2,
      }}
    >
      {sources.map(([t, s]) => (
        <span key={s} style={{display: 'flex', alignItems: 'center', gap: 8}}>
          <span
            style={{
              fontFamily: MONO,
              fontSize: 12,
              fontWeight: 700,
              color: '#fff',
              background: TIER[t].color,
              borderRadius: 4,
              padding: '1px 6px',
            }}
          >
            {t} {TIER[t].name}
          </span>
          {s}
        </span>
      ))}
    </div>
  </AbsoluteFill>
);

// ── 图版 00：角色表 ───────────────────────────────────────────────────────
const CAST: [string, string, string, string][] = [
  ['①', 'Warp', '32 条 lane 同时发出的 32 个字节地址', '一排 32 个 lane 槽位 + 各自字节地址与目标 Bank'],
  ['②', 'Tile', '程序员声明的 float tile[32][32]', '32×32 矩阵方格，身份色 = 逻辑列号 c，全片恒定'],
  ['③', '地址映射', '硬件切片：(r, c) → 字节地址 → 字线 [11:7] | Bank [6:2] | 字节 [1:0]', '12 位物理地址总线切片与异或门桥接'],
  ['④', 'Bank', '独立单端口 SRAM 阵列：自带行译码器，共享 32 对位线，一拍只开一条字线', '单个 Bank 电路阵列（32×32）与 32 个 Bank 并排视图'],
  ['⑤', '冲突逻辑 + 交叉开关', '筛选“每 Bank 至多 1 个字”放行集合，其余重发（同字支持多播）', 'lane 排 → 冲突逻辑四单元 → 地址交叉开关 → 32 个 Bank'],
];

const Plate0 = () => (
  <Plate
    index="00"
    object="CAST · 五个确定对象"
    title="全片只讲这五个硬件对象，以及它们之间的状态变换"
    sources={[
      ['A', 'CUDA C++ Programming Guide · Shared Memory (CC 5.x+)'],
      ['B', 'NVIDIA US 8,108,625 B1 · FIG. 3 / 4 / 5 / 7'],
      ['C', 'Weste & Harris, CMOS VLSI Design · Ch.12 SRAM'],
    ]}
  >
    {CAST.map(([n, name, what, look], i) => {
      const y = 248 + i * 142;
      return (
        <g key={n}>
          <T x={96} y={y} s={42} w={700} c={C.cobalt}>
            {n}
          </T>
          <T x={168} y={y} s={34} w={700}>
            {name}
          </T>
          <T x={590} y={y - 6} s={24} w={500}>
            {what}
          </T>
          <T x={590} y={y + 32} s={19} c={C.ink2}>
            {`唯一标准画法：${look}`}
          </T>
          {i < CAST.length - 1 && (
            <line x1={96} x2={1824} y1={y + 70} y2={y + 70} stroke={C.hair} />
          )}
        </g>
      );
    })}
  </Plate>
);

// ── 图版 01：对象 ① Warp ─────────────────────────────────────────────────
const Plate1 = () => {
  const pitch = 52;
  const x0 = (W - pitch * WARP) / 2;
  const across = warpRequest('rowMajor', 'row', 2);
  const down = warpRequest('rowMajor', 'col', 2);
  return (
    <Plate
      index="01"
      object="① WARP"
      title="Warp 交给共享内存硬件的，只是 32 个字节地址"
      sources={[
        ['A', 'CUDA Programming Guide：同一 Warp 的 32 条 lane 同步发起共享内存请求'],
        ['D', '地址相对 tile 起始地址计，tile 基址按 128 B 对齐记作 0'],
      ]}
    >
      <WarpLaneStrip x={x0} y={220} pitch={pitch} showLanes />
      <T x={x0} y={365} s={25} w={700} c={C.cobalt}>
        横着读第 2 行
      </T>
      <T x={x0 + 185} y={365} s={19} c={C.ink2} m>
        lane i → tile[2][i]
      </T>
      <WarpLaneStrip
        x={x0}
        y={380}
        pitch={pitch}
        showLanes={false}
        requests={across}
        tone="cobalt"
      />

      <T x={x0} y={615} s={25} w={700} c={C.red}>
        竖着读第 2 列
      </T>
      <T x={x0 + 185} y={615} s={19} c={C.ink2} m>
        lane i → tile[i][2]
      </T>
      <WarpLaneStrip
        x={x0}
        y={630}
        pitch={pitch}
        showLanes={false}
        requests={down}
        tone="red"
      />
    </Plate>
  );
};

// ── 图版 02：对象 ② Tile ─────────────────────────────────────────────────
const Plate2 = () => (
  <Plate
    index="02"
    object="② TILE"
    title="程序员眼里的 tile：32 行 × 32 列，每格一个 4 字节 float"
    sources={[['D', '身份色 = 逻辑列号 c；无论元素被放进哪个 Bank，身份色始终不变']]}
  >
    <LogicalTileView x={210} y={210} pitch={23.5} hlRow={2} hlCol={2} />
    <T x={1100} y={330} s={30} w={700} c={C.cobalt}>
      横着读 = 逻辑第 2 行
    </T>
    <T x={1100} y={372} s={22} c={C.ink2} m>
      lane i 读 tile[2][i]（32 种颜色）
    </T>
    <T x={1100} y={488} s={30} w={700} c={C.red}>
      竖着读 = 逻辑第 2 列
    </T>
    <T x={1100} y={530} s={22} c={C.ink2} m>
      lane i 读 tile[i][2]（同一种颜色）
    </T>
    <T x={1100} y={670} s={22} c={C.ink2}>
      两次访问的数据量完全相同：32 × 4 B = 128 B
    </T>
    <T x={1100} y={710} s={22} c={C.ink2}>
      差异来自这 1024 个元素如何映射到硬件地址 → 对象 ③
    </T>
  </Plate>
);

// ── 图版 03：对象 ③ 地址映射 ─────────────────────────────────────────────
const Plate3 = () => {
  const a = place('rowMajor', 2, 2);
  const x = place('xor', 2, 2);
  const pd = place('padded', 2, 2);
  const bw = 74;
  const x0 = 390;
  return (
    <Plate
      index="03"
      object="③ 地址映射"
      title="硬件把每个字节地址切成三段：字线 [11:7] | Bank [6:2] | 字节 [1:0]"
      sources={[
        ['B', 'US 8,108,625 B1 FIG. 4：ROW | BANK | BYTE，低位按 32 位字交织'],
        ['A', 'CUDA Programming Guide：连续 4B 字依次进入连续 Bank'],
        ['A', 'CUTLASS CuTe Swizzle<5,0,5>：字线位异或进 Bank 位'],
      ]}
    >
      <AddressBitHeader x={x0} y={214} bw={bw} />
      <AddressBitRow
        x={x0}
        y={294}
        bw={bw}
        byte={a.byte}
        label={`tile[2][2] = ${a.byte} B`}
        note={`行主序 → 字线 ${a.wordline}，Bank ${a.bank}`}
      />
      <T x={x0 - 24} y={425} s={16.5} c={C.ink2} a="end">
        行主序下：字线位就是 r，Bank 位就是 c
      </T>

      <path
        d={`M ${x0 + 2.5 * bw} 356 C ${x0 + 2.5 * bw} 500, ${x0 + 7.5 * bw} 455, ${x0 + 7.5 * bw} 534`}
        fill="none"
        stroke={C.green}
        strokeWidth={3}
        strokeDasharray="7 6"
      />
      <circle
        cx={x0 + 7.5 * bw}
        cy={552}
        r={18}
        fill="#fff"
        stroke={C.green}
        strokeWidth={3}
      />
      <T x={x0 + 7.5 * bw} y={561} s={24} w={700} a="middle" c={C.green}>
        ⊕
      </T>

      <AddressBitRow
        x={x0}
        y={588}
        bw={bw}
        byte={x.byte}
        bankOverride={x.bank}
        bankTone="green"
        label="XOR 异或编址"
        note={`Bank 位 ⊕ 字线位 → Bank ${x.bank}（字线仍为 ${x.wordline}）`}
      />

      <AddressBitRow
        x={x0}
        y={782}
        bw={bw}
        byte={pd.byte}
        label={`补位 [32][33] = ${pd.byte} B`}
        note={`r×132B 进位推入 Bank 位 → Bank ${pd.bank}`}
      />
      <T x={x0 - 24} y={880} s={16.5} c={C.red} a="end">
        {`代价：第 1 行起点变为 ${place('padded', 1, 0).byte} B，破坏 128 B 对齐`}
      </T>
    </Plate>
  );
};

// ── 图版 04：对象 ④A 单个 Bank 内部 ─────────────────────────────────────
const Plate4 = () => (
  <Plate
    index="04"
    object="④ BANK · 内部电路"
    title="一个 Bank 到底长什么样：所有行共用同一组 32 对位线与灵敏放大器"
    sources={[
      ['B', 'US 8,108,625 B1 FIG. 3：每个 Bank 拥有独立的行译码器 304(b)'],
      ['C', 'Weste & Harris Ch.12：预充、字线开启、位线差分、灵敏放大'],
      ['D', '实际宏单元可折叠列宽并配列多路器，不改变单端口一拍一字契约'],
    ]}
  >
    <SramBankCircuit
      x={230}
      y={252}
      pitch={17.5}
      bankIndex={2}
      activeWordline={2}
      phaseStep={4}
      showRowLabels
      showPhasePanel
    />
  </Plate>
);

// ── 图版 05：对象 ④B 32 个 Bank 并排 ────────────────────────────────────
const Plate5 = () => {
  const cw = 46;
  const ch = 20.5;
  const x = (W - cw * BANKS) / 2 + 28;
  const y = 250;
  return (
    <Plate
      index="05"
      object="④ BANK × 32"
      title="32 个独立 Bank 并排：行主序的一行横跨 32 个 Bank，一列却叠在同一个 Bank"
      sources={[
        ['B', 'US 8,108,625 B1 FIG. 5：32 个独立 Bank 按 4B 字交织编址'],
        ['A', 'CUDA Programming Guide：32 个 Bank 可并行各读 1 个 32 位字'],
        ['D', '仅画出当前 tile 占用的 32 条字线'],
      ]}
    >
      <BankArray32View
        layout="rowMajor"
        x={x}
        y={y}
        cw={cw}
        ch={ch}
        hlRow={2}
        hlBankOutline={2}
        showChrome
      />
      <T x={x} y={y + 32 * ch + 52} s={22} w={700} c={C.cobalt}>
        横着读第 2 行：32 个 Bank 各自打开字线 2 → 1 拍全部并行读出
      </T>
      <T x={x + 800} y={y + 32 * ch + 52} s={22} w={700} c={C.red}>
        竖着读第 2 列：全在 Bank 2 的字线 0…31 → 必须串行拆成 32 拍
      </T>
    </Plate>
  );
};

// ── 图版 06：对象 ⑤ 冲突逻辑 + 交叉开关 ─────────────────────────────────
const Plate6 = () => {
  const req = warpRequest('rowMajor', 'col', 2);
  const passes = arbitrate(req);
  const first = passes[0];
  return (
    <Plate
      index="06"
      object="⑤ 冲突逻辑 + 交叉开关"
      title="冲突逻辑每拍只放行“每 Bank 至多一个字”，未满足的 lane 循环重发"
      sources={[
        ['B', 'US 8,108,625 B1 FIG. 3 / 7：冲突检测、广播选择、优先级判决、重发掩码'],
        ['A', 'CUDA Programming Guide：多条 lane 读同一个字触发硬件多播，不产生冲突'],
        ['D', '放行次序按 lane 编号升序示意；NVIDIA 未公开内部优先级编码次序'],
      ]}
    >
      <ConflictCrossbarView requests={req} passIndex={0} x={140} y={220} pitch={50} />
      <T x={140} y={880} s={23} w={700} c={C.red}>
        {`竖读第 2 列（第 1 拍）：仅放行 lane 0 访问 Bank 2 的 WL 0，其余 31 条推迟重发 → 共拆成 ${passes.length} 拍，每拍 ${first.idleBanks.length} 个 Bank 闲置`}
      </T>
    </Plate>
  );
};

// ── 图版 07：三种布局在同一组 Bank 里的真实落点 ─────────────────────────
const Plate7 = () => {
  const layouts: Layout[] = ['rowMajor', 'padded', 'xor'];
  const cw = 16;
  const ch = 15;
  const span = cw * BANKS;
  const gap = (W - 192 - 3 * span) / 2;
  return (
    <Plate
      index="07"
      object="③ × ④ · 三种布局对比"
      title="同一个 tile 放进同一组 32 个 Bank：黑框标出逻辑第 2 列的真实物理落点"
      sources={[
        ['A', 'CUDA Best Practices Guide：+1 Padding 错位消除冲突但破坏对齐'],
        ['A', 'CUTLASS / CuTe Swizzle<5,0,5>：行内异或置换，零空间开销保 128 B 对齐'],
        ['D', '颜色 = 逻辑列身份；斜线格 = Padding 浪费的空槽'],
      ]}
    >
      {layouts.map((L, k) => {
        const x = 96 + k * (span + gap);
        const y = 266;
        const n = arbitrate(warpRequest(L, 'col', 2)).length;
        const aligned = Array.from({length: N}, (_, r) =>
          Math.min(...Array.from({length: N}, (_, c) => place(L, r, c).byte)),
        ).every((b, r) => b === r * 128);
        const lines = bankImage(L).length;
        const ok = n === 1;
        return (
          <g key={L}>
            <T x={x} y={y - 44} s={22} w={700} m>
              {LAYOUTS[L].decl}
            </T>
            <T x={x + span} y={y - 44} s={18} a="end" c={C.ink2} m>
              {LAYOUTS[L].index}
            </T>
            <BankArray32View
              layout={L}
              x={x}
              y={y}
              cw={cw}
              ch={ch}
              gap={1.5}
              hlCol={2}
            />
            <T x={x} y={y + 33 * ch + 54} s={25} w={700} c={ok ? C.green : C.red}>
              {`竖读第 2 列：${n} 拍完成`}
            </T>
            <T x={x} y={y + 33 * ch + 90} s={18.5} c={aligned ? C.ink2 : C.red}>
              {aligned ? '每行起点严格 128 B 对齐' : '行起点偏离 128 B 对齐边界（132 B）'}
            </T>
            <T x={x} y={y + 33 * ch + 122} s={18.5} c={C.ink2}>
              {`占用 ${lines} 条字线${lines > 32 ? `（多耗 ${(lines - 32) * 128} B）` : '（零额外开销）'}`}
            </T>
          </g>
        );
      })}
    </Plate>
  );
};

export const PLATES = [
  '00-cast',
  '01-warp',
  '02-tile',
  '03-address',
  '04-bank-inside',
  '05-banks',
  '06-conflict-logic',
  '07-layouts',
];
const ALL = [Plate0, Plate1, Plate2, Plate3, Plate4, Plate5, Plate6, Plate7];

const ModelSheet: React.FC<{plate: number}> = ({plate}) => {
  const P = ALL[Math.min(plate, ALL.length - 1)];
  return <P />;
};

export default defineModelSheet('gpu-bank-swizzle', PLATES, ModelSheet);
