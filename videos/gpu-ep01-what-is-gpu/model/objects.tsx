// Episode 01 核心硬件对象的唯一标准画法（Canonical Object Views）。
// 严格遵循瑞士国际主义与芯片版图制图规范：全量 0px 直角（rx={0}）、正交曼哈顿走线、克制工程色阶。
// CPU/GPU 芯片结构直接采用 NVIDIA 官方原图 + 精确图幅阴影聚光遮罩（FIG1_SPOTLIGHTS），
// 所有像素 RGB、等面积 64 BCE 拍数与 ALU 利用率全部由 ./sim.ts 实时计算。
import React from 'react';
import {FigureSpotlight} from '../../../src/core/figure';
import {
  CPU_SPEC,
  C_PROGRAM_LINES,
  DEFAULT_C_TRACE,
  GPU_SPEC,
  GRID_COLS,
  GRID_ROWS,
  PIPELINE_HORIZON,
  PIXEL_COUNT,
  ProcessorSpec,
  TOTAL_AREA_BCE,
  buildPixelGrid,
  parallelStateAt,
  pollackSpeed,
  serialStateAt,
  simulateLatencyHiding,
  simulateParallel,
  simulateSerial,
} from './sim';

/** NVIDIA CUDA Guide Fig. 1 官方原图精确宽高比（1612 × 796）与像素实测聚光坐标 */
export const FIG1_ASPECT = 1612 / 796;
export const H100_SM_ASPECT = 1437 / 1999;

export const FIG1_SPOTLIGHTS: Record<
  'cpuAll' | 'cpuAlu' | 'cpuControl' | 'cpuCache' | 'gpuAll' | 'gpuControlCache' | 'gpuAlu',
  readonly FigureSpotlight[]
> = {
  cpuAll: [
    {x: 0.0, y: 0.0, w: 0.48, h: 0.97, color: '#1847B8', label: 'CPU · 低延迟架构（4 大核 + 控制 + 三级缓存）', labelPos: 'none'},
  ],
  cpuAlu: [
    {x: 0.0, y: 0.0, w: 0.172, h: 0.158, color: '#0B6E4F', label: 'Core 0', labelPos: 'none'},
    {x: 0.240, y: 0.0, w: 0.172, h: 0.158, color: '#0B6E4F', label: 'Core 1', labelPos: 'none'},
    {x: 0.0, y: 0.230, w: 0.172, h: 0.158, color: '#0B6E4F', label: 'Core 2', labelPos: 'none'},
    {x: 0.240, y: 0.230, w: 0.172, h: 0.158, color: '#0B6E4F', label: 'Core 3', labelPos: 'none'},
  ],
  cpuControl: [
    {x: 0.172, y: 0.002, w: 0.063, h: 0.210, color: '#D97706', label: '控制逻辑', labelPos: 'none'},
    {x: 0.412, y: 0.002, w: 0.063, h: 0.210, color: '#D97706', label: '控制逻辑', labelPos: 'none'},
    {x: 0.172, y: 0.232, w: 0.063, h: 0.210, color: '#D97706', label: '控制逻辑', labelPos: 'none'},
    {x: 0.412, y: 0.232, w: 0.063, h: 0.210, color: '#D97706', label: '控制逻辑', labelPos: 'none'},
  ],
  cpuCache: [
    {x: 0.0, y: 0.158, w: 0.172, h: 0.055, color: '#1847B8', labelPos: 'none'},
    {x: 0.240, y: 0.158, w: 0.172, h: 0.055, color: '#1847B8', labelPos: 'none'},
    {x: 0.0, y: 0.388, w: 0.172, h: 0.055, color: '#1847B8', labelPos: 'none'},
    {x: 0.240, y: 0.388, w: 0.172, h: 0.055, color: '#1847B8', labelPos: 'none'},
    {x: 0.0, y: 0.453, w: 0.475, h: 0.268, color: '#1847B8', label: 'L2 + L3 多级大容量缓存（49%）', labelPos: 'inside'},
  ],
  gpuAll: [
    {x: 0.520, y: 0.0, w: 0.480, h: 0.97, color: '#0B6E4F', labelPos: 'none'},
  ],
  gpuControlCache: [
    {x: 0.522, y: 0.002, w: 0.029, h: 0.596, color: '#D97706', label: '精简共享控制 + L1（极窄列）', labelPos: 'inside'},
    {x: 0.522, y: 0.622, w: 0.477, h: 0.106, color: '#1847B8', label: '紧凑共享 L2 缓存', labelPos: 'inside'},
  ],
  gpuAlu: [
    {x: 0.551, y: 0.0, w: 0.449, h: 0.598, color: '#0B6E4F', label: '成片并行 ALU 阵列（占 81% 片上面积）', labelPos: 'inside'},
  ],
};

export const OBJ_COLORS = {
  ink: '#0C0E12',
  ink2: '#454B54',
  muted: '#787F8A',
  hair: 'rgba(12, 14, 18, 0.15)',
  line: 'rgba(12, 14, 18, 0.30)',
  faint: '#EAE7E0',
  surface: '#FAF9F6',
  paper: '#FFFFFF',
  // 印刷级工程色：去糖果粉彩，保持深沉冷峻的学术版图对比
  alu: '#0B6E4F',
  aluFill: '#0F7B58',
  aluSoft: '#DFECE6',
  control: '#9A4E12',
  controlFill: '#B45914',
  controlSoft: '#EFE5D8',
  l1: '#334155',
  l1Fill: '#475569',
  l1Soft: '#E3E6EB',
  cache: '#1847B8',
  cacheFill: '#2456CC',
  cacheSoft: '#E2E8F5',
  dram: '#3F3A34',
  dramFill: '#575047',
  dramSoft: '#E6E2DA',
  cobalt: '#1847B8',
  cobaltSoft: '#E2E8F5',
  red: '#C8321E',
  redSoft: '#F5E3DF',
  green: '#0B6E4F',
  greenSoft: '#DFECE6',
  amber: '#9A4E12',
  amberSoft: '#EFE5D8',
  violet: '#2D3748',
};

export const SANS = '"Inter", "Noto Sans SC", sans-serif';
export const MONO = '"JetBrains Mono", "Noto Sans SC", monospace';

export const SvgText: React.FC<{
  x: number;
  y: number;
  s?: number;
  c?: string;
  w?: number;
  m?: boolean;
  a?: 'start' | 'middle' | 'end';
  opacity?: number;
  children: React.ReactNode;
}> = ({
  x,
  y,
  s = 20,
  c = OBJ_COLORS.ink,
  w = 500,
  m = false,
  a = 'start',
  opacity = 1,
  children,
}) => (
  <text
    x={x}
    y={y}
    fill={c}
    fontSize={s}
    fontWeight={w}
    fontFamily={m ? MONO : SANS}
    textAnchor={a}
    opacity={opacity}
  >
    {children}
  </text>
);

export const SvgDefs: React.FC = () => (
  <defs>
    <pattern
      id="stall-hatch"
      width="8"
      height="8"
      patternUnits="userSpaceOnUse"
      patternTransform="rotate(45)"
    >
      <rect width="8" height="8" fill={OBJ_COLORS.redSoft} />
      <line x1="0" y1="0" x2="0" y2="8" stroke="rgba(200, 50, 30, 0.35)" strokeWidth="2" />
    </pattern>
    <marker
      id="arrow-slate"
      viewBox="0 0 10 10"
      refX="8.5"
      refY="5"
      markerWidth="6.5"
      markerHeight="6.5"
      orient="auto-start-reverse"
    >
      <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill={OBJ_COLORS.muted} />
    </marker>
    <marker
      id="arrow-cobalt"
      viewBox="0 0 10 10"
      refX="8.5"
      refY="5"
      markerWidth="6.5"
      markerHeight="6.5"
      orient="auto-start-reverse"
    >
      <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill={OBJ_COLORS.cobalt} />
    </marker>
    <marker
      id="arrow-alu"
      viewBox="0 0 10 10"
      refX="8.5"
      refY="5"
      markerWidth="6.5"
      markerHeight="6.5"
      orient="auto-start-reverse"
    >
      <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill={OBJ_COLORS.alu} />
    </marker>
    <marker
      id="arrow-amber"
      viewBox="0 0 10 10"
      refX="8.5"
      refY="5"
      markerWidth="6.5"
      markerHeight="6.5"
      orient="auto-start-reverse"
    >
      <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill={OBJ_COLORS.control} />
    </marker>
  </defs>
);

// 缓存 192 个像素初始/调亮数据，避免逐帧重复构建
const PIXEL_GRID = buildPixelGrid();

// ── 对象 ①A：真实 C 代码逐行执行 + 经典单核 CPU 数据通路 ──────────────────────
// 依据 Hennessy & Patterson《计算机组成与设计》Ch.4 & CS:APP Ch.4（PC → 寄存器堆 → ALU → Branch MUX）。
// 标准内部坐标系：1540 × 456，全直角工程制图（rx={0}）与正交曼哈顿总线。
export const CpuExecutionView: React.FC<{
  x: number;
  y: number;
  scale?: number;
  stepIndex: number; // 0..4（对应 DEFAULT_C_TRACE 五步执行）
}> = ({x, y, scale = 1, stepIndex}) => {
  const idx = Math.max(0, Math.min(DEFAULT_C_TRACE.length - 1, stepIndex));
  const st = DEFAULT_C_TRACE[idx];
  const isDataDep = st.depKind === 'data-raw';
  const isCtrlDep = st.depKind === 'control-branch';
  const branchResolved = idx >= 2;
  const regs = st.regsAfter;

  const regList: {key: 'a' | 'b' | 'out'; name: string; val: number | null}[] = [
    {key: 'a', name: 'R1 (a)', val: regs.a},
    {key: 'b', name: 'R2 (b)', val: regs.b},
    {key: 'out', name: 'R3 (out)', val: regs.out},
  ];

  // 左面板（真实 C 代码）：0..604；右面板（单核 CPU 数据通路）：664..1540
  const activeLineY = 64 + st.lineIndex * 54 + 23;
  const accent = isCtrlDep ? OBJ_COLORS.control : isDataDep ? OBJ_COLORS.cobalt : OBJ_COLORS.alu;
  const accentSoft = isCtrlDep
    ? OBJ_COLORS.controlSoft
    : isDataDep
      ? OBJ_COLORS.cobaltSoft
      : OBJ_COLORS.aluSoft;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* ── 左侧：真实 C 语言代码面板（0px 直角工程面板） ── */}
      <rect
        x={0}
        y={0}
        width={604}
        height={456}
        rx={0}
        fill={OBJ_COLORS.faint}
        stroke={OBJ_COLORS.line}
        strokeWidth={1.2}
      />
      <line x1={0} y1={1} x2={604} y2={1} stroke={OBJ_COLORS.ink} strokeWidth={2.2} />
      <SvgText x={20} y={35} s={15.5} w={700} c={OBJ_COLORS.ink}>
        C 指令序列 · 单核逐行执行
      </SvgText>
      <rect
        x={448}
        y={12}
        width={140}
        height={28}
        rx={0}
        fill={OBJ_COLORS.ink}
      />
      <SvgText x={518} y={31} s={13.5} w={700} a="middle" c="#FAF9F6" m>
        {`PC = ${st.pc}`}
      </SvgText>

      {C_PROGRAM_LINES.map((line, i) => {
        const ly = 64 + i * 54;
        const active = i === st.lineIndex;
        const skipped = Boolean(line.isElseBranch && branchResolved);
        const alreadyRan = DEFAULT_C_TRACE.slice(0, idx).some((t) => t.lineIndex === i);

        return (
          <g key={line.pc} opacity={skipped ? 0.36 : 1}>
            <rect
              x={16}
              y={ly}
              width={572}
              height={46}
              rx={0}
              fill={
                active
                  ? accentSoft
                  : alreadyRan
                    ? OBJ_COLORS.paper
                    : 'rgba(255,255,255,0.58)'
              }
              stroke={active ? accent : OBJ_COLORS.hair}
              strokeWidth={active ? 1.8 : 1}
            />
            {active && (
              <rect x={16} y={ly} width={4} height={46} rx={0} fill={accent} />
            )}
            {/* 指令地址 PC */}
            <SvgText
              x={32}
              y={ly + 29}
              s={13.5}
              w={700}
              c={active ? accent : OBJ_COLORS.muted}
              m
            >
              {line.pc}
            </SvgText>
            {/* C 代码正文 */}
            <SvgText
              x={94}
              y={ly + 29}
              s={17}
              w={active ? 700 : 500}
              c={active ? OBJ_COLORS.ink : OBJ_COLORS.ink2}
              m
            >
              {line.code}
            </SvgText>
            {/* 右侧状态注释 */}
            <SvgText
              x={574}
              y={ly + 28}
              s={13}
              w={active ? 700 : 500}
              a="end"
              c={
                active
                  ? accent
                  : skipped
                    ? OBJ_COLORS.muted
                    : alreadyRan
                      ? OBJ_COLORS.alu
                      : OBJ_COLORS.muted
              }
            >
              {skipped ? '未命中跳过' : alreadyRan ? '✓ 已执行' : line.comment}
            </SvgText>
          </g>
        );
      })}

      {/* 左侧底部：当前步依赖说明条 */}
      <rect
        x={16}
        y={394}
        width={572}
        height={46}
        rx={0}
        fill={OBJ_COLORS.paper}
        stroke={accent}
        strokeWidth={1.4}
      />
      <rect x={16} y={394} width={4} height={46} rx={0} fill={accent} />
      <SvgText x={32} y={423} s={14.5} w={700} c={accent}>
        {st.depNote}
      </SvgText>

      {/* ── 正交曼哈顿走线：当前执行代码行 → CPU 取指入口 ── */}
      <path
        d={`M 604 ${activeLineY} L 634 ${activeLineY} L 634 222 L 660 222`}
        fill="none"
        stroke={accent}
        strokeWidth={2.2}
        markerEnd={
          isCtrlDep
            ? 'url(#arrow-amber)'
            : isDataDep
              ? 'url(#arrow-cobalt)'
              : 'url(#arrow-alu)'
        }
      />

      {/* ── 右侧：经典单核 CPU 数据通路（Hennessy & Patterson Ch.4 / CS:APP Ch.4） ── */}
      <rect
        x={664}
        y={0}
        width={876}
        height={456}
        rx={0}
        fill={OBJ_COLORS.paper}
        stroke={OBJ_COLORS.line}
        strokeWidth={1.2}
      />
      <line x1={664} y1={1} x2={1540} y2={1} stroke={OBJ_COLORS.ink} strokeWidth={2.2} />
      <SvgText x={686} y={35} s={15.5} w={700} c={OBJ_COLORS.ink}>
        单核 CPU 数据通路 · PC → 寄存器堆 → ALU → Branch MUX
      </SvgText>

      {/* 顶部控制依赖反馈环：Branch MUX → 上沿正交总线 → PC 顶部 */}
      <path
        d="M 1498 222 L 1518 222 L 1518 68 L 748 68 L 748 154"
        fill="none"
        stroke={isCtrlDep ? OBJ_COLORS.control : OBJ_COLORS.line}
        strokeWidth={isCtrlDep ? 2.6 : 1.4}
        strokeDasharray={isCtrlDep ? undefined : '5 4'}
        markerEnd={isCtrlDep ? 'url(#arrow-amber)' : 'url(#arrow-slate)'}
      />
      <rect
        x={918}
        y={52}
        width={408}
        height={30}
        rx={0}
        fill={isCtrlDep ? OBJ_COLORS.control : OBJ_COLORS.faint}
        stroke={isCtrlDep ? OBJ_COLORS.control : OBJ_COLORS.hair}
        strokeWidth={1}
      />
      <SvgText
        x={1122}
        y={72}
        s={13}
        w={700}
        a="middle"
        c={isCtrlDep ? '#FFFFFF' : OBJ_COLORS.muted}
      >
        {isCtrlDep
          ? `控制依赖反馈：ALU 判定 True → 改写 PC = ${st.nextPc}`
          : '下一跳 PC 更新反馈通路（Branch MUX → PC）'}
      </SvgText>

      {/* 1. 程序计数器 PC */}
      <rect
        x={692}
        y={160}
        width={112}
        height={124}
        rx={0}
        fill={isCtrlDep ? OBJ_COLORS.controlSoft : OBJ_COLORS.cobaltSoft}
        stroke={isCtrlDep ? OBJ_COLORS.control : OBJ_COLORS.cobalt}
        strokeWidth={2}
      />
      <SvgText
        x={748}
        y={188}
        s={13.5}
        w={700}
        a="middle"
        c={isCtrlDep ? OBJ_COLORS.control : OBJ_COLORS.cobalt}
        m
      >
        PC
      </SvgText>
      <SvgText x={748} y={230} s={25} w={700} a="middle" c={OBJ_COLORS.ink} m>
        {st.pc}
      </SvgText>
      <SvgText x={748} y={262} s={12.5} a="middle" c={OBJ_COLORS.ink2} m>
        {`NEXT ${st.nextPc}`}
      </SvgText>

      {/* PC → 寄存器堆（取指译码后选择源寄存器） */}
      <line
        x1={804}
        y1={222}
        x2={866}
        y2={222}
        stroke={OBJ_COLORS.cobalt}
        strokeWidth={2}
        markerEnd="url(#arrow-cobalt)"
      />
      <SvgText x={835} y={210} s={12} w={600} a="middle" c={OBJ_COLORS.muted}>
        译码
      </SvgText>

      {/* 2. 寄存器堆 Register File */}
      <rect
        x={872}
        y={114}
        width={216}
        height={224}
        rx={0}
        fill={OBJ_COLORS.faint}
        stroke={OBJ_COLORS.line}
        strokeWidth={1.5}
      />
      <SvgText x={980} y={141} s={14} w={700} a="middle" c={OBJ_COLORS.ink}>
        寄存器堆 Register File
      </SvgText>
      {regList.map((r, ri) => {
        const ry = 158 + ri * 56;
        const isRead = st.reads.includes(r.key);
        const isWrite = st.writes === r.key;
        const rStroke = isWrite
          ? OBJ_COLORS.alu
          : isRead
            ? OBJ_COLORS.cobalt
            : OBJ_COLORS.hair;
        const rFill = isWrite
          ? OBJ_COLORS.aluSoft
          : isRead
            ? OBJ_COLORS.cobaltSoft
            : OBJ_COLORS.paper;
        return (
          <g key={r.key}>
            <rect
              x={888}
              y={ry}
              width={184}
              height={44}
              rx={0}
              fill={rFill}
              stroke={rStroke}
              strokeWidth={isRead || isWrite ? 2 : 1}
            />
            <SvgText
              x={900}
              y={ry + 28}
              s={14.5}
              w={700}
              c={isWrite ? OBJ_COLORS.alu : isRead ? OBJ_COLORS.cobalt : OBJ_COLORS.ink2}
              m
            >
              {r.name}
            </SvgText>
            <SvgText
              x={1060}
              y={ry + 28}
              s={15.5}
              w={700}
              a="end"
              c={r.val !== null ? OBJ_COLORS.ink : OBJ_COLORS.muted}
              m
            >
              {r.val !== null ? `${r.val}${isWrite ? ' ←写' : isRead ? ' 读→' : ''}` : '—'}
            </SvgText>
          </g>
        );
      })}

      {/* 寄存器堆 → ALU 数据通路连线 */}
      <line
        x1={1088}
        y1={202}
        x2={1156}
        y2={202}
        stroke={st.reads.length > 0 ? OBJ_COLORS.cobalt : OBJ_COLORS.line}
        strokeWidth={st.reads.length > 0 ? 2.4 : 1.5}
        markerEnd={st.reads.length > 0 ? 'url(#arrow-cobalt)' : 'url(#arrow-slate)'}
      />
      <SvgText
        x={1122}
        y={190}
        s={12}
        w={700}
        a="middle"
        c={st.reads.length > 0 ? OBJ_COLORS.cobalt : OBJ_COLORS.muted}
      >
        操作数
      </SvgText>

      {/* 3. 经典凹口梯形 ALU */}
      <polygon
        points="1162,130 1322,162 1322,284 1162,316 1162,246 1184,223 1162,200"
        fill={isCtrlDep ? OBJ_COLORS.controlSoft : OBJ_COLORS.aluSoft}
        stroke={isCtrlDep ? OBJ_COLORS.control : OBJ_COLORS.alu}
        strokeWidth={2.2}
      />
      <SvgText
        x={1248}
        y={192}
        s={17.5}
        w={700}
        a="middle"
        c={isCtrlDep ? OBJ_COLORS.control : OBJ_COLORS.alu}
        m
      >
        ALU
      </SvgText>
      <SvgText x={1248} y={224} s={14.5} w={700} a="middle" c={OBJ_COLORS.ink} m>
        {st.aluOp}
      </SvgText>
      <SvgText
        x={1248}
        y={254}
        s={14}
        w={700}
        a="middle"
        c={isCtrlDep ? OBJ_COLORS.control : OBJ_COLORS.alu}
        m
      >
        {st.aluResult}
      </SvgText>

      {/* 底部数据写回环（RAW 数据依赖：ALU 结果写回寄存器堆） */}
      <path
        d="M 1322 254 L 1350 254 L 1350 388 L 980 388 L 980 344"
        fill="none"
        stroke={st.writes ? OBJ_COLORS.alu : OBJ_COLORS.line}
        strokeWidth={st.writes ? 2.6 : 1.4}
        strokeDasharray={st.writes ? undefined : '5 4'}
        markerEnd={st.writes ? 'url(#arrow-alu)' : 'url(#arrow-slate)'}
      />
      <rect
        x={1010}
        y={372}
        width={320}
        height={30}
        rx={0}
        fill={isDataDep ? OBJ_COLORS.cobalt : st.writes ? OBJ_COLORS.aluSoft : OBJ_COLORS.faint}
        stroke={isDataDep ? OBJ_COLORS.cobalt : st.writes ? OBJ_COLORS.alu : OBJ_COLORS.hair}
        strokeWidth={1}
      />
      <SvgText
        x={1170}
        y={392}
        s={13}
        w={700}
        a="middle"
        c={isDataDep ? '#FFFFFF' : st.writes ? OBJ_COLORS.alu : OBJ_COLORS.muted}
      >
        {isDataDep
          ? '数据依赖（RAW）：等上一行写回后再读取'
          : st.writes
            ? `写回寄存器堆 → ${st.aluResult}`
            : '结果写回通路（ALU → Register File）'}
      </SvgText>

      {/* ALU → Branch MUX 分支判断信号 */}
      <line
        x1={1322}
        y1={206}
        x2={1412}
        y2={206}
        stroke={isCtrlDep ? OBJ_COLORS.control : OBJ_COLORS.line}
        strokeWidth={isCtrlDep ? 2.6 : 1.4}
        markerEnd={isCtrlDep ? 'url(#arrow-amber)' : 'url(#arrow-slate)'}
      />
      <SvgText
        x={1368}
        y={194}
        s={12}
        w={700}
        a="middle"
        c={isCtrlDep ? OBJ_COLORS.control : OBJ_COLORS.muted}
        m
      >
        {isCtrlDep ? 'FLAG=1' : 'FLAG'}
      </SvgText>

      {/* 4. 经典梯形 Branch MUX */}
      <polygon
        points="1418,150 1498,174 1498,270 1418,294"
        fill={isCtrlDep ? OBJ_COLORS.controlSoft : OBJ_COLORS.faint}
        stroke={isCtrlDep ? OBJ_COLORS.control : OBJ_COLORS.line}
        strokeWidth={2}
      />
      <SvgText
        x={1458}
        y={214}
        s={14.5}
        w={700}
        a="middle"
        c={isCtrlDep ? OBJ_COLORS.control : OBJ_COLORS.ink2}
        m
      >
        MUX
      </SvgText>
      <SvgText x={1458} y={238} s={12} a="middle" c={OBJ_COLORS.ink2}>
        下一跳
      </SvgText>
      <SvgText x={1458} y={256} s={11.5} w={700} a="middle" c={accent} m>
        {st.nextPc}
      </SvgText>

      {/* 底部标注 */}
      <SvgText x={686} y={438} s={13} c={OBJ_COLORS.muted} m>
        REF // Hennessy &amp; Patterson Ch. 4 · CS:APP Ch. 4 Single-Core Datapath
      </SvgText>
    </g>
  );
};

// ── 对象 ①A 紧凑复用条（供时钟标尺实测 P09 同步展示同一段 5 步真实 C 指令） ────
export const SerialTraceStrip: React.FC<{
  x: number;
  y: number;
  width: number;
  completedCount?: number;
  activeStep?: number;
  accent?: string;
}> = ({
  x,
  y,
  width,
  completedCount = 0,
  activeStep = -1,
  accent = OBJ_COLORS.cobalt,
}) => {
  const gap = 18;
  const boxW = (width - gap * (DEFAULT_C_TRACE.length - 1)) / DEFAULT_C_TRACE.length;
  const boxH = 66;
  return (
    <g>
      {DEFAULT_C_TRACE.map((st, i) => {
        const bx = x + i * (boxW + gap);
        const by = y;
        const done = i < completedCount;
        const active = i === activeStep;
        const isBranch = st.depKind === 'control-branch';
        const stroke = active
          ? accent
          : done
            ? OBJ_COLORS.alu
            : isBranch
              ? OBJ_COLORS.control
              : OBJ_COLORS.line;
        const fill = active
          ? OBJ_COLORS.cobaltSoft
          : done
            ? OBJ_COLORS.aluSoft
            : OBJ_COLORS.paper;

        return (
          <g key={st.pc}>
            {i < DEFAULT_C_TRACE.length - 1 && (
              <line
                x1={bx + boxW + 2}
                y1={by + boxH / 2}
                x2={bx + boxW + gap - 4}
                y2={by + boxH / 2}
                stroke={done ? OBJ_COLORS.alu : OBJ_COLORS.muted}
                strokeWidth={1.8}
                markerEnd={done ? 'url(#arrow-alu)' : 'url(#arrow-slate)'}
              />
            )}
            <rect
              x={bx}
              y={by}
              width={boxW}
              height={boxH}
              rx={0}
              fill={fill}
              stroke={stroke}
              strokeWidth={active ? 2.2 : 1.2}
            />
            {(active || done) && (
              <rect
                x={bx}
                y={by}
                width={boxW}
                height={3}
                rx={0}
                fill={active ? accent : OBJ_COLORS.alu}
              />
            )}
            <SvgText
              x={bx + 10}
              y={by + 22}
              s={11.5}
              w={700}
              m
              c={active ? accent : done ? OBJ_COLORS.alu : OBJ_COLORS.muted}
            >
              {st.pc}
            </SvgText>
            {isBranch && (
              <SvgText
                x={bx + boxW - 10}
                y={by + 22}
                s={11}
                w={700}
                a="end"
                c={OBJ_COLORS.control}
              >
                BRANCH
              </SvgText>
            )}
            <SvgText
              x={bx + boxW / 2}
              y={by + 48}
              s={14}
              w={600}
              a="middle"
              c={active ? accent : OBJ_COLORS.ink}
              m
            >
              {st.shortLabel}
            </SvgText>
          </g>
        );
      })}
    </g>
  );
};

// ── 对象 ①B：16×16 = 256 像素艺术肖像照片逐像素替换网格（黑白银盐 → 彩色肖像） ──
export const PixelGridView: React.FC<{
  x: number;
  y: number;
  cellW: number;
  cellH?: number;
  gap?: number;
  completedCount?: number; // [0..256]，小于此索引的像素已替换为彩色艺术像素
  activeStart?: number;
  activeEnd?: number;
  activeTone?: 'cobalt' | 'alu';
  highlightPixelId?: number;
  showFrameLabel?: boolean;
}> = ({
  x,
  y,
  cellW,
  cellH = cellW,
  gap = 1.2,
  completedCount = 0,
  activeStart = -1,
  activeEnd = -1,
  activeTone = 'alu',
  highlightPixelId,
  showFrameLabel = true,
}) => {
  const totalW = GRID_COLS * cellW;
  const totalH = GRID_ROWS * cellH;
  const activeColor = activeTone === 'cobalt' ? '#3B82F6' : '#10B981';

  return (
    <g>
      <rect
        x={x - 7}
        y={y - 7}
        width={totalW + 14}
        height={totalH + 14}
        rx={0}
        fill="#0B0D12"
        stroke={OBJ_COLORS.ink}
        strokeWidth={1.4}
      />
      {PIXEL_GRID.map((p) => {
        const px = x + p.col * cellW + gap / 2;
        const py = y + p.row * cellH + gap / 2;
        const done = p.id < completedCount;
        const inFlight = p.id >= activeStart && p.id < activeEnd;
        const fill = done ? p.colorHex : p.monoHex;

        return (
          <g key={p.id}>
            <rect
              x={px}
              y={py}
              width={cellW - gap}
              height={cellH - gap}
              rx={0}
              fill={fill}
              stroke={
                highlightPixelId === p.id
                  ? '#FFFFFF'
                  : inFlight
                    ? activeColor
                    : 'none'
              }
              strokeWidth={highlightPixelId === p.id ? 2.6 : inFlight ? 1.8 : 0}
            />
          </g>
        );
      })}
      {showFrameLabel && (
        <SvgText x={x - 7} y={y + totalH + 28} s={13.5} m c={OBJ_COLORS.ink2}>
          {`PORTRAIT ${GRID_COLS}×${GRID_ROWS} (${PIXEL_COUNT} PX) // out[i] = color_lut[i]`}
        </SvgText>
      )}
    </g>
  );
};

// ── 芯片面积占比条（0px 直角分段标尺，直接对应 NVIDIA CUDA Guide Fig. 1 像素面积比例） ──
export const DieAreaBar: React.FC<{
  spec: ProcessorSpec;
  x: number;
  y: number;
  width: number;
  height?: number;
}> = ({spec, x, y, width, height = 34}) => {
  const wAlu = Math.round(width * spec.areaShare.alu);
  const wCtrl = Math.max(4, Math.round(width * spec.areaShare.control));
  const wCache = width - wAlu - wCtrl;
  const pct = (v: number) => `${Math.round(v * 100)}%`;

  return (
    <g>
      <rect x={x} y={y} width={wAlu - 1} height={height} rx={0} fill={OBJ_COLORS.aluFill} />
      <rect
        x={x + wAlu + 1}
        y={y}
        width={Math.max(2, wCtrl - 2)}
        height={height}
        rx={0}
        fill={OBJ_COLORS.controlFill}
      />
      <rect
        x={x + wAlu + wCtrl + 1}
        y={y}
        width={Math.max(2, wCache - 1)}
        height={height}
        rx={0}
        fill={OBJ_COLORS.cacheFill}
      />
      <SvgText x={x + wAlu / 2} y={y + height / 2 + 5} s={13} w={700} a="middle" c="#FFFFFF" m>
        {`ALU ${pct(spec.areaShare.alu)}`}
      </SvgText>
      {wCtrl >= 58 && (
        <SvgText
          x={x + wAlu + wCtrl / 2}
          y={y + height / 2 + 5}
          s={12}
          w={700}
          a="middle"
          c="#FFFFFF"
          m
        >
          {`CTRL ${pct(spec.areaShare.control)}`}
        </SvgText>
      )}
      <SvgText
        x={x + wAlu + wCtrl + wCache / 2}
        y={y + height / 2 + 5}
        s={13}
        w={700}
        a="middle"
        c="#FFFFFF"
        m
      >
        {`CACHE ${pct(spec.areaShare.cache)}`}
      </SvgText>
    </g>
  );
};

// ── 对象 ④：等面积 BCE 理论推演时钟标尺（Hill & Marty 2008 + Pollack 定律，0px 直角） ──
export const ThroughputTimelineView: React.FC<{
  mode: 'serial' | 'parallel';
  x: number;
  y: number;
  width: number;
  currentCycle: number;
}> = ({mode, x, y, width, currentCycle}) => {
  const cpuRes = mode === 'serial' ? simulateSerial(CPU_SPEC) : simulateParallel(CPU_SPEC);
  const gpuRes = mode === 'serial' ? simulateSerial(GPU_SPEC) : simulateParallel(GPU_SPEC);
  const maxCycles = Math.max(cpuRes.totalCycles, gpuRes.totalCycles);
  const clamped = Math.max(0, Math.min(maxCycles, currentCycle));

  const labelW = 318;
  const rightColW = 196;
  const barX = x + labelW;
  const barW = width - labelW - rightColW;
  const scale = (c: number) => (c / maxCycles) * barW;

  const cpuDone =
    mode === 'serial'
      ? serialStateAt(CPU_SPEC, clamped).completed
      : parallelStateAt(CPU_SPEC, clamped).completed;
  const gpuDone =
    mode === 'serial'
      ? serialStateAt(GPU_SPEC, clamped).completed
      : parallelStateAt(GPU_SPEC, clamped).completed;

  const unitLabel = mode === 'serial' ? '条指令' : '像素';
  const totalTasks = cpuRes.totalTasks;
  const ticks = mode === 'serial' ? [0, 5, 10, 15, 20] : [0, 16, 32, 48, 64];

  const rows = [
    {
      name: 'CPU · 4 × 16 BCE',
      meta: `√16 = 4× 速度 · 单步 ${CPU_SPEC.singleTaskLatency} 拍 · 共 ${cpuRes.batches} 批`,
      total: cpuRes.totalCycles,
      done: cpuDone,
      color: OBJ_COLORS.cobalt,
      soft: OBJ_COLORS.cobaltSoft,
    },
    {
      name: 'GPU · 64 × 1 BCE',
      meta: `√1 = 1× 速度 · 单步 ${GPU_SPEC.singleTaskLatency} 拍 · 共 ${gpuRes.batches} 批`,
      total: gpuRes.totalCycles,
      done: gpuDone,
      color: OBJ_COLORS.alu,
      soft: OBJ_COLORS.aluSoft,
    },
  ];

  const rowH = 94;
  const trackH = 42;

  return (
    <g>
      {/* 顶部标尺刻度 */}
      {ticks.map((t) => {
        const tx = barX + scale(t);
        return (
          <g key={t}>
            <line
              x1={tx}
              y1={y + 24}
              x2={tx}
              y2={y + 30 + rows.length * rowH}
              stroke={OBJ_COLORS.hair}
              strokeDasharray={t === 0 ? undefined : '3 4'}
              strokeWidth={1.2}
            />
            <SvgText x={tx} y={y + 16} s={13.5} m a="middle" c={OBJ_COLORS.muted}>
              {`${t} 拍`}
            </SvgText>
          </g>
        );
      })}

      {rows.map((r, i) => {
        const ry = y + 46 + i * rowH;
        const fillCycles = Math.min(clamped, r.total);
        const finished = clamped >= r.total;
        return (
          <g key={r.name}>
            <SvgText x={x} y={ry + 18} s={19} w={700} c={r.color} m>
              {r.name}
            </SvgText>
            <SvgText x={x} y={ry + 42} s={14} c={OBJ_COLORS.ink2} m>
              {r.meta}
            </SvgText>

            {/* 底层总耗时轮廓 */}
            <rect
              x={barX}
              y={ry}
              width={scale(r.total)}
              height={trackH}
              rx={0}
              fill={r.soft}
              stroke={r.color}
              strokeOpacity={0.45}
              strokeWidth={1.2}
            />
            {/* 实时推进条 */}
            <rect
              x={barX}
              y={ry}
              width={Math.max(0, scale(fillCycles))}
              height={trackH}
              rx={0}
              fill={r.color}
            />
            {/* 周期数标签：宽条内嵌右端白字，短条置右侧，彻底避免与右端完成计数重叠 */}
            {scale(r.total) >= 120 ? (
              <SvgText
                x={barX + scale(r.total) - 14}
                y={ry + 27}
                s={16.5}
                w={700}
                a="end"
                c={finished ? '#FFFFFF' : r.color}
                m
              >
                {`${r.total} 拍${finished ? ' ✓' : ''}`}
              </SvgText>
            ) : (
              <SvgText
                x={barX + scale(r.total) + 14}
                y={ry + 27}
                s={16.5}
                w={700}
                c={finished ? r.color : OBJ_COLORS.ink2}
                m
              >
                {`${r.total} 拍${finished ? ' ✓' : ''}`}
              </SvgText>
            )}
            {/* 右端实时完成统计 */}
            <SvgText x={x + width} y={ry + 27} s={16.5} w={700} a="end" c={OBJ_COLORS.ink} m>
              {`${r.done}/${totalTasks} ${unitLabel}`}
            </SvgText>
          </g>
        );
      })}

      {/* 同步时钟游标线（0px 直角游标头） */}
      <g>
        <line
          x1={barX + scale(clamped)}
          y1={y + 22}
          x2={barX + scale(clamped)}
          y2={y + 34 + rows.length * rowH}
          stroke={OBJ_COLORS.ink}
          strokeWidth={2}
        />
        <rect
          x={barX + scale(clamped) - 44}
          y={y + 36 + rows.length * rowH}
          width={88}
          height={26}
          rx={0}
          fill={OBJ_COLORS.ink}
        />
        <SvgText
          x={barX + scale(clamped)}
          y={y + 54 + rows.length * rowH}
          s={13}
          w={700}
          a="middle"
          c="#FAF9F6"
          m
        >
          {`T = ${Math.floor(clamped)} 拍`}
        </SvgText>
      </g>
    </g>
  );
};

// ── 对象 ⑤：硬件多线程隐藏延迟流水线（0px 严苛时序格 + 克制工程色阶） ──────────
const GROUP_PALETTE = ['#0B6E4F', '#1847B8', '#1D5E7A', '#2F4858', '#3B593F'];

export const LatencyHidingPipelineView: React.FC<{
  groupCount: 1 | 5;
  x: number;
  y: number;
  width: number;
  revealCycles?: number; // 0..PIPELINE_HORIZON
}> = ({groupCount, x, y, width, revealCycles = PIPELINE_HORIZON}) => {
  const trace = simulateLatencyHiding(groupCount, PIPELINE_HORIZON);
  const shown = Math.max(0, Math.min(PIPELINE_HORIZON, Math.floor(revealCycles)));

  const compact = width < 1300;
  const regW = compact ? 204 : 248;
  const schedGap = compact ? 28 : 50;
  const gridX = x + regW + schedGap;
  const gridW = width - regW - schedGap;
  const cellW = gridW / PIPELINE_HORIZON;
  const laneH = groupCount === 1 ? 66 : 52;
  const laneGap = 9;
  const lanesTop = y + 46;
  const lanesTotalH = groupCount * laneH + (groupCount - 1) * laneGap;
  const aluY = lanesTop + lanesTotalH + 40;
  const aluH = 56;

  const shownAlu = trace.aluOwner.slice(0, shown);
  const shownBusy = shownAlu.filter((g) => g >= 0).length;
  const activeGroupNow = shown > 0 ? trace.aluOwner[shown - 1] : -1;

  return (
    <g>
      {/* 左侧：片上寄存器上下文槽（On-Chip Register File Contexts） */}
      <rect
        x={x}
        y={lanesTop - 34}
        width={regW}
        height={lanesTotalH + 48}
        rx={0}
        fill={OBJ_COLORS.faint}
        stroke={OBJ_COLORS.line}
        strokeWidth={1.2}
      />
      <line x1={x} y1={lanesTop - 33} x2={x + regW} y2={lanesTop - 33} stroke={OBJ_COLORS.ink} strokeWidth={2} />
      <SvgText x={x + 14} y={lanesTop - 10} s={compact ? 12.5 : 14} w={700} c={OBJ_COLORS.ink}>
        {compact ? '片上寄存器堆上下文' : '片上寄存器堆（常驻上下文）'}
      </SvgText>

      {/* 右侧列头：时钟周期 t=0..14 */}
      {Array.from({length: PIPELINE_HORIZON}, (_, t) => (
        <SvgText
          key={t}
          x={gridX + t * cellW + cellW / 2}
          y={lanesTop - 12}
          s={13}
          w={t === shown - 1 ? 700 : 500}
          a="middle"
          c={t === shown - 1 ? OBJ_COLORS.ink : OBJ_COLORS.muted}
          m
        >
          {`t${t}`}
        </SvgText>
      ))}

      {/* 各线程组泳道 */}
      {trace.rows.map((row, g) => {
        const ly = lanesTop + g * (laneH + laneGap);
        const color = GROUP_PALETTE[g % GROUP_PALETTE.length];
        const isNow = g === activeGroupNow;
        return (
          <g key={g}>
            {/* 左侧寄存器上下文槽（0px 直角） */}
            <rect
              x={x + 12}
              y={ly + 3}
              width={regW - 24}
              height={laneH - 6}
              rx={0}
              fill={isNow ? color : OBJ_COLORS.paper}
              stroke={isNow ? color : OBJ_COLORS.line}
              strokeWidth={isNow ? 2 : 1.1}
            />
            <SvgText
              x={x + (compact ? 20 : 24)}
              y={ly + laneH / 2 + 5}
              s={compact ? 14 : 15.5}
              w={700}
              c={isNow ? '#FFFFFF' : color}
              m
            >
              {`GROUP G${g}`}
            </SvgText>
            <SvgText
              x={x + regW - (compact ? 18 : 24)}
              y={ly + laneH / 2 + 5}
              s={compact ? 11.5 : 12.5}
              a="end"
              c={isNow ? 'rgba(255,255,255,0.9)' : OBJ_COLORS.muted}
            >
              {compact ? '常驻' : '片上常驻'}
            </SvgText>

            {/* 连接线 */}
            <line
              x1={x + regW + 4}
              y1={ly + laneH / 2}
              x2={gridX - 6}
              y2={ly + laneH / 2}
              stroke={isNow ? color : OBJ_COLORS.line}
              strokeWidth={isNow ? 2.2 : 1.2}
            />

            {/* 15 拍状态格（0px 直角） */}
            {row.map((st, t) => {
              const visible = t < shown;
              const cx = gridX + t * cellW + 2;
              const cw = cellW - 4;
              if (!visible) {
                return (
                  <rect
                    key={t}
                    x={cx}
                    y={ly + 4}
                    width={cw}
                    height={laneH - 8}
                    rx={0}
                    fill={OBJ_COLORS.faint}
                    stroke={OBJ_COLORS.hair}
                    strokeWidth={1}
                  />
                );
              }
              const isExec = st === 'exec';
              const isWait = st === 'wait';
              return (
                <g key={t}>
                  <rect
                    x={cx}
                    y={ly + 4}
                    width={cw}
                    height={laneH - 8}
                    rx={0}
                    fill={
                      isExec
                        ? color
                        : isWait
                          ? OBJ_COLORS.controlSoft
                          : OBJ_COLORS.paper
                    }
                    stroke={
                      isExec
                        ? color
                        : isWait
                          ? OBJ_COLORS.control
                          : OBJ_COLORS.line
                    }
                    strokeOpacity={isExec ? 1 : 0.48}
                    strokeWidth={isExec ? 1.6 : 1}
                  />
                  <SvgText
                    x={cx + cw / 2}
                    y={ly + laneH / 2 + 5}
                    s={isExec ? 13 : 11.5}
                    w={isExec ? 700 : 500}
                    a="middle"
                    c={isExec ? '#FFFFFF' : isWait ? OBJ_COLORS.amber : OBJ_COLORS.muted}
                    m={isExec}
                  >
                    {isExec ? 'ALU' : isWait ? '等显存' : '就绪'}
                  </SvgText>
                </g>
              );
            })}
          </g>
        );
      })}

      {/* 底部合并轨道：ALU 真实执行利用率 */}
      <line
        x1={x}
        y1={aluY - 18}
        x2={x + width}
        y2={aluY - 18}
        stroke={OBJ_COLORS.line}
        strokeWidth={1.2}
      />
      <SvgText x={x} y={aluY + 22} s={compact ? 15.5 : 18} w={700} c={OBJ_COLORS.ink}>
        {compact ? 'ALU 实际执行轨道' : 'ALU 硬件执行轨道'}
      </SvgText>
      <SvgText
        x={x}
        y={aluY + 46}
        s={compact ? 13 : 15}
        w={700}
        c={groupCount === 5 ? OBJ_COLORS.alu : OBJ_COLORS.red}
        m
      >
        {shown === 0
          ? 'READY'
          : compact
            ? `BUSY ${shownBusy}/${shown} · UTIL ${Math.round((shownBusy / shown) * 100)}%`
            : `忙碌 ${shownBusy}/${shown} 拍 · 利用率 ${Math.round((shownBusy / shown) * 100)}%`}
      </SvgText>

      {trace.aluOwner.map((owner, t) => {
        const cx = gridX + t * cellW + 2;
        const cw = cellW - 4;
        if (t >= shown) {
          return (
            <rect
              key={t}
              x={cx}
              y={aluY}
              width={cw}
              height={aluH}
              rx={0}
              fill={OBJ_COLORS.faint}
              stroke={OBJ_COLORS.hair}
            />
          );
        }
        const busy = owner >= 0;
        const color = busy ? GROUP_PALETTE[owner % GROUP_PALETTE.length] : OBJ_COLORS.red;
        return (
          <g key={t}>
            <rect
              x={cx}
              y={aluY}
              width={cw}
              height={aluH}
              rx={0}
              fill={busy ? color : 'url(#stall-hatch)'}
              stroke={color}
              strokeWidth={busy ? 1.6 : 1.2}
            />
            <SvgText
              x={cx + cw / 2}
              y={aluY + aluH / 2 + 5}
              s={busy ? 14.5 : 12.5}
              w={700}
              a="middle"
              c={busy ? '#FFFFFF' : OBJ_COLORS.red}
              m
            >
              {busy ? `G${owner}` : '空转'}
            </SvgText>
          </g>
        );
      })}
    </g>
  );
};

// ── 异构协作系统架构框图（Host CPU ↔ PCIe/NVLink ↔ Device GPU，0px 建筑制图规范） ──
export const HeterogeneousSystemView: React.FC<{
  x: number;
  y: number;
  width: number;
  height: number;
  busProgress?: number;
}> = ({x, y, width, height, busProgress = 1}) => {
  const boxW = Math.round(width * 0.35);
  const boxH = height - 86;
  const gpuX = x + width - boxW;
  const busX1 = x + boxW + 20;
  const busX2 = gpuX - 20;
  const busY = y + 8 + boxH / 2;

  const hostRows: [string, string, string][] = [
    ['01 // OS & CONTROL', '操作系统与复杂分支调度', OBJ_COLORS.control],
    ['02 // BIG CORES', '低延迟大核（强预测 / 乱序执行）', OBJ_COLORS.cobalt],
    ['03 // CACHE HIERARCHY', '多级大容量 L1 / L2 / L3 缓存', OBJ_COLORS.cobalt],
    ['04 // HOST MEMORY', '系统主存（DDR · 低延迟访问）', OBJ_COLORS.dram],
  ];

  const devRows: [string, string, string][] = [
    ['01 // WARP SCHEDULER', '硬件调度器（零开销单拍轮转）', OBJ_COLORS.control],
    ['02 // SM / ALU ARRAY', '成片并行算术阵列（高吞吐核心）', OBJ_COLORS.alu],
    ['03 // ON-CHIP REGFILE', '大容量片上寄存器堆（常驻上下文）', OBJ_COLORS.alu],
    ['04 // DEVICE MEMORY', '高带宽显存（HBM / GDDR）', OBJ_COLORS.dram],
  ];

  const renderNode = (
    nx: number,
    header: string,
    accent: string,
    items: [string, string, string][],
    foot1: string,
    foot2: string,
  ) => {
    const innerH = boxH - 28;
    const rowH = (innerH - 12 * (items.length - 1)) / items.length;
    return (
      <g>
        <SvgText x={nx} y={y - 10} s={18} w={700} c={accent} m>
          {header}
        </SvgText>
        <rect
          x={nx}
          y={y + 8}
          width={boxW}
          height={boxH}
          rx={0}
          fill={OBJ_COLORS.paper}
          stroke={OBJ_COLORS.ink}
          strokeWidth={1.6}
        />
        <rect x={nx} y={y + 8} width={boxW} height={4} rx={0} fill={accent} />
        {items.map(([tag, title, c], idx) => {
          const ry = y + 24 + idx * (rowH + 12);
          return (
            <g key={tag}>
              <rect
                x={nx + 16}
                y={ry}
                width={boxW - 32}
                height={rowH}
                rx={0}
                fill={OBJ_COLORS.faint}
                stroke={OBJ_COLORS.hair}
                strokeWidth={1}
              />
              <rect x={nx + 16} y={ry} width={4} height={rowH} rx={0} fill={c} />
              <SvgText x={nx + 32} y={ry + rowH * 0.38} s={12} w={700} c={c} m>
                {tag}
              </SvgText>
              <SvgText x={nx + 32} y={ry + rowH * 0.74} s={16.5} w={700} c={OBJ_COLORS.ink}>
                {title}
              </SvgText>
            </g>
          );
        })}
        <SvgText x={nx} y={y + boxH + 38} s={16.5} w={700} c={OBJ_COLORS.ink}>
          {foot1}
        </SvgText>
        <SvgText x={nx} y={y + boxH + 62} s={14.5} c={OBJ_COLORS.ink2}>
          {foot2}
        </SvgText>
      </g>
    );
  };

  return (
    <g>
      {renderNode(
        x,
        'HOST // CPU（低延迟控制端）',
        OBJ_COLORS.cobalt,
        hostRows,
        '串行逻辑 · 任务编排 · 全局调度',
        '大缓存与分支预测器压低单步延迟',
      )}
      {renderNode(
        gpuX,
        'DEVICE // GPU（高吞吐设备端）',
        OBJ_COLORS.alu,
        devRows,
        '图形渲染 · 矩阵乘法 · 并行核函数',
        '成片 ALU 阵列与常驻多线程拉高吞吐',
      )}

      {/* 中央高速互连总线 */}
      <g opacity={0.25 + 0.75 * busProgress}>
        <line
          x1={busX1}
          y1={busY - 30}
          x2={busX2}
          y2={busY - 30}
          stroke={OBJ_COLORS.cobalt}
          strokeWidth={2.4}
          markerEnd="url(#arrow-cobalt)"
        />
        <SvgText
          x={(busX1 + busX2) / 2}
          y={busY - 44}
          s={14.5}
          w={700}
          a="middle"
          c={OBJ_COLORS.cobalt}
        >
          派发核函数与批量数据 →
        </SvgText>

        <rect
          x={(busX1 + busX2) / 2 - 118}
          y={busY - 12}
          width={236}
          height={42}
          rx={0}
          fill={OBJ_COLORS.ink}
        />
        <SvgText
          x={(busX1 + busX2) / 2}
          y={busY + 14}
          s={14}
          w={700}
          a="middle"
          c="#FAF9F6"
          m
        >
          PCIe / NVLink 互连总线
        </SvgText>

        <line
          x1={busX2}
          y1={busY + 52}
          x2={busX1}
          y2={busY + 52}
          stroke={OBJ_COLORS.alu}
          strokeWidth={2.4}
          markerEnd="url(#arrow-alu)"
        />
        <SvgText
          x={(busX1 + busX2) / 2}
          y={busY + 78}
          s={14.5}
          w={700}
          a="middle"
          c={OBJ_COLORS.alu}
        >
          ← 写回并行计算结果
        </SvgText>
      </g>
    </g>
  );
};

// ── 对象 ④B：论文级 Pollack 定律与 64 BCE 等面积双曲线分析图（替代进度条赛跑） ──
export const IsoAreaPollackChartView: React.FC<{
  x: number;
  y: number;
  width: number;
  height?: number;
  highlightMode?: 'curves' | 'serial' | 'parallel' | 'all';
}> = ({x, y, width, height = 680, highlightMode = 'all'}) => {
  const gap = 28;
  const plotBoxW = Math.round(width * 0.575);
  const rightX = x + plotBoxW + gap;
  const rightW = width - plotBoxW - gap;

  const sCpu = simulateSerial(CPU_SPEC);
  const sGpu = simulateSerial(GPU_SPEC);
  const pCpu = simulateParallel(CPU_SPEC);
  const pGpu = simulateParallel(GPU_SPEC);

  // Plot geometry (log2 r axis for r in [1, 64] BCE; linear speedup axis [0, 68])
  const padL = 86;
  const padR = 46;
  const padT = 82;
  const padB = 96;
  const gx = x + padL;
  const gy = y + padT;
  const gw = plotBoxW - padL - padR;
  const gh = height - padT - padB;
  const xOfR = (r: number) => gx + (Math.log2(r) / 6) * gw;
  const yMax = 68;
  const yOfV = (v: number) => gy + gh - (v / yMax) * gh;

  const sampleCount = 64;
  const singlePts: string[] = [];
  const parallelPts: string[] = [];
  for (let i = 0; i < sampleCount; i++) {
    const t = i / (sampleCount - 1);
    const r = Math.pow(2, t * 6);
    const singleV = pollackSpeed(r);
    const parV = (TOTAL_AREA_BCE / r) * singleV;
    const px = xOfR(r).toFixed(1);
    singlePts.push(`${px},${yOfV(singleV).toFixed(1)}`);
    parallelPts.push(`${px},${yOfV(parV).toFixed(1)}`);
  }

  const rTicks = [1, 2, 4, 8, 16, 32, 64];
  const yTicks = [0, 16, 32, 48, 64];

  const curvesOp = highlightMode === 'curves' || highlightMode === 'all' ? 1 : 0.88;
  const serialOp = highlightMode === 'serial' || highlightMode === 'all' ? 1 : 0.36;
  const parallelOp = highlightMode === 'parallel' || highlightMode === 'all' ? 1 : 0.36;

  const footH = 74;
  const cardGap = 20;
  const cardH = Math.floor((height - footH - cardGap * 2) / 2);
  const card2Y = y + cardH + cardGap;
  const footY = card2Y + cardH + cardGap;

  return (
    <g>
      {/* ── LEFT PANEL: Pollack + Hill & Marty XY Plot ── */}
      <g opacity={curvesOp}>
        <rect
          x={x}
          y={y}
          width={plotBoxW}
          height={height}
          rx={0}
          fill={OBJ_COLORS.paper}
          stroke={OBJ_COLORS.line}
          strokeWidth={1.3}
        />
        <rect x={x} y={y} width={plotBoxW} height={4} rx={0} fill={OBJ_COLORS.ink} />
        <SvgText x={x + 22} y={y + 30} s={13} w={700} c={OBJ_COLORS.cobalt} m>
          {`HILL & MARTY (IEEE COMPUTER, 2008) // ISO-AREA BUDGET N = ${TOTAL_AREA_BCE} BCE · PERF(r) = √r`}
        </SvgText>
        <SvgText x={x + 22} y={y + 54} s={19} w={700} c={OBJ_COLORS.ink}>
          同硅片总预算下，单核面积 r 与串行加速、并行总吞吐的双曲线规律
        </SvgText>

        {/* Horizontal & vertical gridlines */}
        {yTicks.map((yv) => {
          const py = yOfV(yv);
          return (
            <g key={`yt-${yv}`}>
              <line
                x1={gx}
                y1={py}
                x2={gx + gw}
                y2={py}
                stroke={yv === 0 ? OBJ_COLORS.ink : OBJ_COLORS.hair}
                strokeWidth={yv === 0 ? 1.5 : 1}
              />
              <SvgText x={gx - 10} y={py + 5} s={12.5} w={600} a="end" c={OBJ_COLORS.ink2} m>
                {`${yv}×`}
              </SvgText>
            </g>
          );
        })}

        {rTicks.map((rv) => {
          const px = xOfR(rv);
          const highlightR = rv === 1 || rv === 16;
          return (
            <g key={`rt-${rv}`}>
              <line
                x1={px}
                y1={gy}
                x2={px}
                y2={gy + gh}
                stroke={highlightR ? OBJ_COLORS.ink : OBJ_COLORS.hair}
                strokeWidth={highlightR ? 1.4 : 1}
                strokeDasharray={highlightR ? '4 4' : undefined}
              />
              <SvgText
                x={px}
                y={gy + gh + 22}
                s={13}
                w={highlightR ? 700 : 500}
                a="middle"
                c={rv === 1 ? OBJ_COLORS.alu : rv === 16 ? OBJ_COLORS.cobalt : OBJ_COLORS.ink2}
                m
              >
                {`${rv} BCE`}
              </SvgText>
              <SvgText
                x={px}
                y={gy + gh + 40}
                s={11.5}
                w={500}
                a="middle"
                c={OBJ_COLORS.muted}
                m
              >
                {`${TOTAL_AREA_BCE / rv} 核`}
              </SvgText>
            </g>
          );
        })}

        {/* Vertical axis */}
        <line x1={gx} y1={gy} x2={gx} y2={gy + gh} stroke={OBJ_COLORS.ink} strokeWidth={1.5} />

        {/* Axis labels */}
        <SvgText x={gx + gw / 2} y={y + height - 22} s={14} w={700} a="middle" c={OBJ_COLORS.ink}>
          单核分配面积 r（BCE，总面积固定为 64 BCE · 对数刻度）
        </SvgText>
        <SvgText x={gx} y={gy - 10} s={12.5} w={700} c={OBJ_COLORS.ink2} m>
          相对速度 / 总吞吐倍数
        </SvgText>

        {/* Parallel throughput curve 64 / sqrt(r) */}
        <polyline
          fill="none"
          stroke={OBJ_COLORS.alu}
          strokeWidth={3.4}
          points={parallelPts.join(' ')}
        />
        {/* Single-thread latency speedup curve sqrt(r) */}
        <polyline
          fill="none"
          stroke={OBJ_COLORS.cobalt}
          strokeWidth={3.4}
          points={singlePts.join(' ')}
        />

        {/* Key operating points */}
        {/* GPU parallel point (r=1, 64x) */}
        <line
          x1={xOfR(1)}
          y1={yOfV(64)}
          x2={xOfR(1) + 54}
          y2={yOfV(64)}
          stroke={OBJ_COLORS.alu}
          strokeWidth={1.6}
        />
        <rect
          x={xOfR(1) - 6}
          y={yOfV(64) - 6}
          width={12}
          height={12}
          rx={0}
          fill={OBJ_COLORS.alu}
          stroke="#FFFFFF"
          strokeWidth={2}
        />
        <rect
          x={xOfR(1) + 54}
          y={yOfV(64) - 22}
          width={254}
          height={46}
          rx={0}
          fill={OBJ_COLORS.aluSoft}
          stroke={OBJ_COLORS.alu}
          strokeWidth={1.4}
        />
        <SvgText x={xOfR(1) + 64} y={yOfV(64) - 1} s={13.5} w={700} c={OBJ_COLORS.alu} m>
          GPU 并行峰值：64 × 1 = 64×
        </SvgText>
        <SvgText x={xOfR(1) + 64} y={yOfV(64) + 17} s={12} w={600} c={OBJ_COLORS.ink}>
          64 颗基础核 · 满载吞吐为 CPU 4 倍
        </SvgText>

        {/* CPU parallel point (r=16, 16x) */}
        <rect
          x={xOfR(16) - 6}
          y={yOfV(16) - 6}
          width={12}
          height={12}
          rx={0}
          fill={OBJ_COLORS.cobalt}
          stroke="#FFFFFF"
          strokeWidth={2}
        />
        <rect
          x={xOfR(16) + 14}
          y={yOfV(16) - 44}
          width={214}
          height={40}
          rx={0}
          fill={OBJ_COLORS.cobaltSoft}
          stroke={OBJ_COLORS.cobalt}
          strokeWidth={1.3}
        />
        <SvgText x={xOfR(16) + 24} y={yOfV(16) - 26} s={12.5} w={700} c={OBJ_COLORS.cobalt} m>
          CPU 并行：4 × √16 = 16×
        </SvgText>
        <SvgText x={xOfR(16) + 24} y={yOfV(16) - 10} s={11.5} w={500} c={OBJ_COLORS.ink2}>
          受核心数量上限制约
        </SvgText>

        {/* CPU single-thread point (r=16, 4x) */}
        <rect
          x={xOfR(16) - 6}
          y={yOfV(4) - 6}
          width={12}
          height={12}
          rx={0}
          fill={OBJ_COLORS.cobalt}
          stroke="#FFFFFF"
          strokeWidth={2}
        />
        <SvgText x={xOfR(16) - 12} y={yOfV(4) - 14} s={13} w={700} a="end" c={OBJ_COLORS.cobalt} m>
          CPU 单核 √16 = 4×
        </SvgText>

        {/* GPU single-thread point (r=1, 1x) */}
        <rect
          x={xOfR(1) - 6}
          y={yOfV(1) - 6}
          width={12}
          height={12}
          rx={0}
          fill={OBJ_COLORS.ink}
          stroke="#FFFFFF"
          strokeWidth={2}
        />
        <SvgText x={xOfR(1) + 14} y={yOfV(1) - 10} s={12.5} w={700} c={OBJ_COLORS.ink2} m>
          GPU 单核 √1 = 1×（串行慢 4 倍）
        </SvgText>

        {/* Legend top-right inside plot */}
        <rect
          x={gx + gw - 314}
          y={gy + 6}
          width={310}
          height={64}
          rx={0}
          fill={OBJ_COLORS.faint}
          stroke={OBJ_COLORS.hair}
          strokeWidth={1}
        />
        <line x1={gx + gw - 298} y1={gy + 26} x2={gx + gw - 266} y2={gy + 26} stroke={OBJ_COLORS.alu} strokeWidth={3.2} />
        <SvgText x={gx + gw - 258} y={gy + 31} s={13} w={700} c={OBJ_COLORS.alu}>
          并行总吞吐：64 / √r
        </SvgText>
        <line x1={gx + gw - 298} y1={gy + 50} x2={gx + gw - 266} y2={gy + 50} stroke={OBJ_COLORS.cobalt} strokeWidth={3.2} />
        <SvgText x={gx + gw - 258} y={gy + 55} s={13} w={700} c={OBJ_COLORS.cobalt}>
          单线程速度：√r（Pollack 定律）
        </SvgText>
      </g>

      {/* ── RIGHT TOP CARD: Serial 5 C Instructions Case ── */}
      <g opacity={serialOp}>
        <rect
          x={rightX}
          y={y}
          width={rightW}
          height={cardH}
          rx={0}
          fill={OBJ_COLORS.surface}
          stroke={highlightMode === 'serial' ? OBJ_COLORS.cobalt : OBJ_COLORS.line}
          strokeWidth={highlightMode === 'serial' ? 2 : 1.2}
        />
        <rect x={rightX} y={y} width={5} height={cardH} rx={0} fill={OBJ_COLORS.cobalt} />
        <SvgText x={rightX + 22} y={y + 30} s={13} w={700} c={OBJ_COLORS.cobalt} m>
          {`CASE 01 // 5 条 C 串行指令（并发度 = ${sCpu.effectiveParallelism}）`}
        </SvgText>
        <SvgText x={rightX + 22} y={y + 56} s={20} w={700} c={OBJ_COLORS.ink}>
          串行依赖链对比：CPU 5 拍 vs GPU 20 拍
        </SvgText>

        {/* CPU 5 cycles bar */}
        <SvgText x={rightX + 22} y={y + 96} s={14} w={700} c={OBJ_COLORS.cobalt} m>
          CPU（4 × 16 BCE · 1 拍/步）
        </SvgText>
        <rect x={rightX + 22} y={y + 106} width={rightW - 180} height={26} rx={0} fill={OBJ_COLORS.faint} stroke={OBJ_COLORS.hair} />
        <rect x={rightX + 22} y={y + 106} width={((rightW - 180) * sCpu.totalCycles) / 20} height={26} rx={0} fill={OBJ_COLORS.cobalt} />
        <SvgText x={rightX + rightW - 22} y={y + 125} s={16} w={700} a="end" c={OBJ_COLORS.cobalt} m>
          {`${sCpu.totalCycles} 拍 ✓`}
        </SvgText>

        {/* GPU 20 cycles bar */}
        <SvgText x={rightX + 22} y={y + 162} s={14} w={700} c={OBJ_COLORS.ink2} m>
          GPU（64 × 1 BCE · 4 拍/步 · 63 核闲置）
        </SvgText>
        <rect x={rightX + 22} y={y + 172} width={rightW - 180} height={26} rx={0} fill={OBJ_COLORS.faint} stroke={OBJ_COLORS.hair} />
        <rect x={rightX + 22} y={y + 172} width={rightW - 180} height={26} rx={0} fill={OBJ_COLORS.muted} />
        <SvgText x={rightX + rightW - 22} y={y + 191} s={16} w={700} a="end" c={OBJ_COLORS.ink2} m>
          {`${sGpu.totalCycles} 拍`}
        </SvgText>

        <SvgText x={rightX + 22} y={y + cardH - 22} s={15.5} w={700} c={OBJ_COLORS.cobalt}>
          结论：强依赖任务只能用单核，CPU 速度快 √16 = 4.0 倍
        </SvgText>
      </g>

      {/* ── RIGHT MIDDLE CARD: Parallel 256 Pixels Case ── */}
      <g opacity={parallelOp}>
        <rect
          x={rightX}
          y={card2Y}
          width={rightW}
          height={cardH}
          rx={0}
          fill={OBJ_COLORS.surface}
          stroke={highlightMode === 'parallel' ? OBJ_COLORS.alu : OBJ_COLORS.line}
          strokeWidth={highlightMode === 'parallel' ? 2 : 1.2}
        />
        <rect x={rightX} y={card2Y} width={5} height={cardH} rx={0} fill={OBJ_COLORS.alu} />
        <SvgText x={rightX + 22} y={card2Y + 30} s={13} w={700} c={OBJ_COLORS.alu} m>
          {`CASE 02 // ${PIXEL_COUNT} 像素色彩替换（零数据依赖）`}
        </SvgText>
        <SvgText x={rightX + 22} y={card2Y + 56} s={20} w={700} c={OBJ_COLORS.ink}>
          并行吞吐对比：GPU 16 拍 vs CPU 64 拍
        </SvgText>

        {/* CPU 64 cycles bar */}
        <SvgText x={rightX + 22} y={card2Y + 96} s={14} w={700} c={OBJ_COLORS.cobalt} m>
          {`CPU（${pCpu.batches} 批 × 4 像素 × 1 拍）`}
        </SvgText>
        <rect x={rightX + 22} y={card2Y + 106} width={rightW - 180} height={26} rx={0} fill={OBJ_COLORS.faint} stroke={OBJ_COLORS.hair} />
        <rect x={rightX + 22} y={card2Y + 106} width={rightW - 180} height={26} rx={0} fill={OBJ_COLORS.cobalt} />
        <SvgText x={rightX + rightW - 22} y={card2Y + 125} s={16} w={700} a="end" c={OBJ_COLORS.cobalt} m>
          {`${pCpu.totalCycles} 拍`}
        </SvgText>

        {/* GPU 16 cycles bar */}
        <SvgText x={rightX + 22} y={card2Y + 162} s={14} w={700} c={OBJ_COLORS.alu} m>
          {`GPU（${pGpu.batches} 批 × 64 像素 × 4 拍）`}
        </SvgText>
        <rect x={rightX + 22} y={card2Y + 172} width={rightW - 180} height={26} rx={0} fill={OBJ_COLORS.faint} stroke={OBJ_COLORS.hair} />
        <rect x={rightX + 22} y={card2Y + 172} width={((rightW - 180) * pGpu.totalCycles) / 64} height={26} rx={0} fill={OBJ_COLORS.alu} />
        <SvgText x={rightX + rightW - 22} y={card2Y + 191} s={16} w={700} a="end" c={OBJ_COLORS.alu} m>
          {`${pGpu.totalCycles} 拍 ✓`}
        </SvgText>

        <SvgText x={rightX + 22} y={card2Y + cardH - 22} s={15.5} w={700} c={OBJ_COLORS.alu}>
          结论：等面积并行下，GPU 吞吐快 64 / 16 = 4.0 倍
        </SvgText>
      </g>

      {/* ── RIGHT BOTTOM ENGINEERING NOTE ── */}
      <rect x={rightX} y={footY} width={rightW} height={footH} rx={0} fill={OBJ_COLORS.ink} />
      <rect x={rightX} y={footY} width={5} height={footH} rx={0} fill={OBJ_COLORS.alu} />
      <SvgText x={rightX + 20} y={footY + 26} s={12.5} w={700} c="#86EFAC" m>
        ENGINEERING LOWER BOUND // 真实硅片实测优势高于 4×
      </SvgText>
      <SvgText x={rightX + 20} y={footY + 52} s={14.5} w={600} c="#FAF9F6">
        真实 GPU 通过多通道共享控制列压低单通道面积，实际并行倍率显著高于 4× 理论下界
      </SvgText>
    </g>
  );
};
