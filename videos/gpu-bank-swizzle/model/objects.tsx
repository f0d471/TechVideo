// 本集五个核心硬件对象的唯一标准画法（Canonical Object Views）。
// ModelSheet.tsx（静态图版）与 scenes/*.tsx（正片镜头）共同调用这里的组件，
// 所有坐标、地址位、Bank 归属、仲裁遍数全部由 ./sim.ts 实时算出，严禁手画假框。
import React from 'react';
import {
  BANKS,
  LaneRequest,
  Layout,
  N,
  Pass,
  READ_PHASES,
  WARP,
  arbitrate,
  bankImage,
  identityHue,
  place,
} from './sim';

export const OBJ_COLORS = {
  ink: '#0F172A',
  ink2: '#475569',
  muted: '#94A3B8',
  hair: '#E2E8F0',
  line: '#CBD5E1',
  faint: '#F1F5F9',
  surface: '#FFFFFF',
  cobalt: '#0066FF',
  cobaltSoft: '#EBF3FF',
  red: '#E11D48',
  redSoft: '#FFF0F3',
  green: '#059669',
  greenSoft: '#E6F9F1',
  amber: '#B45309',
  amberSoft: '#FEF3C7',
  violet: '#6D28D9',
};

export const SANS = '"Inter", "Noto Sans SC", sans-serif';
export const MONO = '"JetBrains Mono", "Noto Sans SC", monospace';

export const idFill = (c: number, alpha = 1) =>
  `hsla(${identityHue(c)}, 72%, 60%, ${alpha})`;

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
      id="pad-hatch"
      width="6"
      height="6"
      patternUnits="userSpaceOnUse"
      patternTransform="rotate(45)"
    >
      <rect width="6" height="6" fill={OBJ_COLORS.faint} />
      <line x1="0" y1="0" x2="0" y2="6" stroke="#CBD5E1" strokeWidth="2" />
    </pattern>
  </defs>
);

// ── 对象 ①：Warp 32 条 Lane 请求排 ────────────────────────────────────────
export const WarpLaneStrip: React.FC<{
  x: number;
  y: number;
  pitch?: number;
  requests?: LaneRequest[];
  showLanes?: boolean;
  byteOpacity?: number;
  bankOpacity?: number;
  tone?: 'cobalt' | 'red' | 'green';
  focusLanes?: number[];
}> = ({
  x,
  y,
  pitch = 52,
  requests,
  showLanes = true,
  byteOpacity = 1,
  bankOpacity = 1,
  tone = 'cobalt',
  focusLanes,
}) => {
  const accent =
    tone === 'red'
      ? OBJ_COLORS.red
      : tone === 'green'
        ? OBJ_COLORS.green
        : OBJ_COLORS.cobalt;
  const soft =
    tone === 'red'
      ? OBJ_COLORS.redSoft
      : tone === 'green'
        ? OBJ_COLORS.greenSoft
        : OBJ_COLORS.cobaltSoft;
  const focusSet = focusLanes ? new Set(focusLanes) : null;

  return (
    <g>
      {showLanes && (
        <>
          <SvgText x={x - 14} y={y + 34} s={15} c={OBJ_COLORS.muted} a="end" m>
            lane
          </SvgText>
          {Array.from({length: WARP}, (_, i) => {
            const dim = focusSet && !focusSet.has(i);
            return (
              <g key={i} opacity={dim ? 0.34 : 1}>
                <rect
                  x={x + i * pitch + 3}
                  y={y}
                  width={pitch - 6}
                  height={52}
                  rx={10}
                  fill={OBJ_COLORS.surface}
                  stroke={focusSet?.has(i) ? accent : OBJ_COLORS.hair}
                  strokeWidth={focusSet?.has(i) ? 2 : 1.5}
                />
                <SvgText
                  x={x + i * pitch + pitch / 2}
                  y={y + 33}
                  s={18}
                  w={600}
                  m
                  a="middle"
                >
                  {i}
                </SvgText>
              </g>
            );
          })}
        </>
      )}

      {requests && byteOpacity > 0.01 && (
        <g opacity={byteOpacity}>
          <SvgText
            x={x - 14}
            y={y + (showLanes ? 88 : 22)}
            s={15}
            c={OBJ_COLORS.muted}
            a="end"
          >
            字节
          </SvgText>
          {requests.map((q, i) => {
            const dim = focusSet && !focusSet.has(i);
            return (
              <SvgText
                key={i}
                x={x + i * pitch + pitch / 2}
                y={y + (showLanes ? 88 : 22)}
                s={13.5}
                m
                a="middle"
                c={OBJ_COLORS.ink2}
                opacity={dim ? 0.3 : 1}
              >
                {q.byte}
              </SvgText>
            );
          })}
        </g>
      )}

      {requests && bankOpacity > 0.01 && (
        <g opacity={bankOpacity}>
          <SvgText
            x={x - 14}
            y={y + (showLanes ? 136 : 70)}
            s={15}
            c={OBJ_COLORS.muted}
            a="end"
          >
            Bank
          </SvgText>
          {requests.map((q, i) => {
            const dim = focusSet && !focusSet.has(i);
            const bankY = y + (showLanes ? 106 : 40);
            return (
              <g key={i} opacity={dim ? 0.3 : 1}>
                <rect
                  x={x + i * pitch + 5}
                  y={bankY}
                  width={pitch - 10}
                  height={42}
                  rx={8}
                  fill={soft}
                />
                <SvgText
                  x={x + i * pitch + pitch / 2}
                  y={bankY + 28}
                  s={18}
                  w={700}
                  m
                  a="middle"
                  c={accent}
                >
                  {q.bank}
                </SvgText>
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
};

// ── 对象 ②：逻辑 Tile (float tile[32][32]) ─────────────────────────────────
export const LogicalTileView: React.FC<{
  x: number;
  y: number;
  pitch?: number;
  hlRow?: number;
  hlRowProgress?: number;
  hlCol?: number;
  hlColProgress?: number;
  focusCell?: [number, number];
  dimNonFocus?: number;
}> = ({
  x,
  y,
  pitch = 22,
  hlRow,
  hlRowProgress = 1,
  hlCol,
  hlColProgress = 1,
  focusCell,
  dimNonFocus = 0,
}) => (
  <g>
    {[0, 2, 8, 16, 24, 31].map((c) => (
      <SvgText
        key={`c${c}`}
        x={x + c * pitch + (pitch - 2) / 2}
        y={y - 10}
        s={14}
        m
        a="middle"
        c={c === hlCol ? OBJ_COLORS.red : OBJ_COLORS.muted}
        w={c === hlCol ? 700 : 500}
      >
        {c}
      </SvgText>
    ))}
    {[0, 2, 8, 16, 24, 31].map((r) => (
      <SvgText
        key={`r${r}`}
        x={x - 10}
        y={y + r * pitch + pitch * 0.72}
        s={14}
        m
        a="end"
        c={r === hlRow ? OBJ_COLORS.cobalt : OBJ_COLORS.muted}
        w={r === hlRow ? 700 : 500}
      >
        {r}
      </SvgText>
    ))}
    <SvgText x={x + 16 * pitch} y={y - 34} s={16} c={OBJ_COLORS.ink2} a="middle">
      逻辑列 c
    </SvgText>
    <SvgText
      x={x - 44}
      y={y + 16 * pitch}
      s={16}
      c={OBJ_COLORS.ink2}
      a="middle"
    >
      行 r
    </SvgText>

    {Array.from({length: N}, (_, r) =>
      Array.from({length: N}, (_, c) => {
        const isRow = hlRow !== undefined && r === hlRow;
        const isCol = hlCol !== undefined && c === hlCol;
        const isCell =
          focusCell !== undefined && focusCell[0] === r && focusCell[1] === c;
        const active = isRow || isCol || isCell;
        const alpha = active ? 0.96 : 0.9 * (1 - dimNonFocus * 0.65);
        return (
          <rect
            key={`${r}-${c}`}
            x={x + c * pitch}
            y={y + r * pitch}
            width={pitch - 2}
            height={pitch - 2}
            rx={3}
            fill={idFill(c, alpha)}
            stroke={isCell ? OBJ_COLORS.ink : 'none'}
            strokeWidth={isCell ? 2.5 : 0}
          />
        );
      }),
    )}

    {hlRow !== undefined && hlRowProgress > 0.01 && (
      <rect
        x={x - 3}
        y={y + hlRow * pitch - 3}
        width={Math.max(8, (N * pitch + 4) * hlRowProgress)}
        height={pitch + 4}
        rx={6}
        fill="none"
        stroke={OBJ_COLORS.cobalt}
        strokeWidth={3.5}
      />
    )}
    {hlCol !== undefined && hlColProgress > 0.01 && (
      <rect
        x={x + hlCol * pitch - 3}
        y={y - 3}
        width={pitch + 4}
        height={Math.max(8, (N * pitch + 4) * hlColProgress)}
        rx={6}
        fill="none"
        stroke={OBJ_COLORS.red}
        strokeWidth={3.5}
      />
    )}
  </g>
);

// ── 对象 ③：12 位硬件地址切片器（US 8,108,625 B1 FIG. 4：WL | BANK | BYTE）──
export const AddressBitHeader: React.FC<{x: number; y: number; bw?: number}> = ({
  x,
  y,
  bw = 74,
}) => {
  const segs: [string, number, number, string][] = [
    ['字线（Bank 内的行）', 0, 5, OBJ_COLORS.cobalt],
    ['Bank 号（32 个）', 5, 5, OBJ_COLORS.red],
    ['字内字节', 10, 2, OBJ_COLORS.muted],
  ];
  return (
    <g>
      {segs.map(([name, start, len, col]) => (
        <g key={name}>
          <line
            x1={x + start * bw + 4}
            x2={x + (start + len) * bw - 4}
            y1={y + 14}
            y2={y + 14}
            stroke={col}
            strokeWidth={3}
          />
          <SvgText
            x={x + (start + len / 2) * bw}
            y={y}
            s={18}
            w={600}
            a="middle"
            c={col}
          >
            {name}
          </SvgText>
          <SvgText
            x={x + (start + len / 2) * bw}
            y={y + 38}
            s={13.5}
            m
            a="middle"
            c={OBJ_COLORS.muted}
          >
            {`bit ${11 - start}…${12 - start - len}`}
          </SvgText>
        </g>
      ))}
    </g>
  );
};

export const AddressBitRow: React.FC<{
  x: number;
  y: number;
  bw?: number;
  byte: number;
  bankOverride?: number;
  bankTone?: 'red' | 'green';
  label: string;
  note: string;
  opacity?: number;
}> = ({
  x,
  y,
  bw = 74,
  byte,
  bankOverride,
  bankTone = 'red',
  label,
  note,
  opacity = 1,
}) => {
  const bank = bankOverride ?? ((byte >> 2) & 31);
  const bits = Array.from({length: 12}, (_, k) => {
    const bit = 11 - k;
    if (bit >= 2 && bit <= 6) return (bank >> (bit - 2)) & 1;
    return (byte >> bit) & 1;
  });
  const bankFill =
    bankTone === 'green' ? OBJ_COLORS.greenSoft : OBJ_COLORS.redSoft;
  const bankInk = bankTone === 'green' ? OBJ_COLORS.green : OBJ_COLORS.red;

  return (
    <g opacity={opacity}>
      <SvgText x={x - 24} y={y + 39} s={21} w={600} a="end" m>
        {label}
      </SvgText>
      {bits.map((v, k) => {
        const bit = 11 - k;
        const fill =
          bit >= 7
            ? OBJ_COLORS.cobaltSoft
            : bit >= 2
              ? bankFill
              : OBJ_COLORS.faint;
        const ink =
          bit >= 7 ? OBJ_COLORS.cobalt : bit >= 2 ? bankInk : OBJ_COLORS.muted;
        return (
          <g key={k}>
            <rect
              x={x + k * bw + 2}
              y={y}
              width={bw - 4}
              height={58}
              rx={8}
              fill={fill}
            />
            <SvgText
              x={x + k * bw + bw / 2}
              y={y + 39}
              s={28}
              w={700}
              m
              a="middle"
              c={ink}
            >
              {v}
            </SvgText>
          </g>
        );
      })}
      <SvgText x={x + 12 * bw + 22} y={y + 38} s={19} c={OBJ_COLORS.ink2}>
        {note}
      </SvgText>
    </g>
  );
};

// ── 对象 ④A：单个 SRAM Bank 电路结构（US 8,108,625 B1 FIG. 3 + Weste & Harris Ch.12）
export const SramBankCircuit: React.FC<{
  x: number;
  y: number;
  pitch?: number;
  bankIndex?: number;
  activeWordline?: number | null;
  conflictWordlines?: [number, number] | null;
  phaseStep?: number; // 0..5 对应 READ_PHASES
  showRowLabels?: boolean;
  showPhasePanel?: boolean;
  show6TCallout?: boolean;
}> = ({
  x,
  y,
  pitch = 17.5,
  bankIndex = 2,
  activeWordline = 2,
  conflictWordlines = null,
  phaseStep = 4,
  showRowLabels = true,
  showPhasePanel = true,
  show6TCallout = false,
}) => {
  const rows = 32;
  const bits = 32;
  const decW = 108;
  const ax = x + decW + 52;
  const ay = y;
  const isPrecharge = phaseStep === 0;
  const isDecode = phaseStep >= 1;
  const isWlOpen = phaseStep >= 2;
  const isDevelop = phaseStep >= 3;
  const isSense = phaseStep >= 4;

  const conflictSet = conflictWordlines ? new Set(conflictWordlines) : null;

  return (
    <g>
      {/* 顶部标题徽标 */}
      <SvgText x={x + decW / 2} y={ay - 18} s={15} m a="middle" c={OBJ_COLORS.cobalt} w={600}>
        地址 bit 11…7
      </SvgText>

      {/* 独立行译码器 304(b) */}
      <rect
        x={x}
        y={ay}
        width={decW}
        height={rows * pitch}
        rx={12}
        fill={OBJ_COLORS.surface}
        stroke={isDecode ? OBJ_COLORS.cobalt : OBJ_COLORS.ink2}
        strokeWidth={isDecode ? 2.2 : 1.5}
      />
      <SvgText x={x + decW / 2} y={ay + (rows * pitch) / 2 - 22} s={15} m a="middle" c={OBJ_COLORS.muted}>
        {`Bank ${bankIndex}`}
      </SvgText>
      <SvgText x={x + decW / 2} y={ay + (rows * pitch) / 2 + 4} s={20} w={700} a="middle">
        独立行
      </SvgText>
      <SvgText x={x + decW / 2} y={ay + (rows * pitch) / 2 + 30} s={20} w={700} a="middle">
        译码器
      </SvgText>

      {/* 位线预充电路 × 32 */}
      <rect
        x={ax}
        y={ay - 44}
        width={bits * pitch}
        height={26}
        rx={6}
        fill={isPrecharge ? OBJ_COLORS.cobaltSoft : OBJ_COLORS.faint}
        stroke={isPrecharge ? OBJ_COLORS.cobalt : OBJ_COLORS.hair}
        strokeWidth={isPrecharge ? 2 : 1}
      />
      <SvgText
        x={ax + (bits * pitch) / 2}
        y={ay - 25}
        s={14.5}
        a="middle"
        c={isPrecharge ? OBJ_COLORS.cobalt : OBJ_COLORS.ink2}
        w={isPrecharge ? 700 : 500}
      >
        位线预充电路 × 32（BL / BLB 预充同电位）
      </SvgText>

      {/* 32 对贯穿全行的互补位线 BL / BLB */}
      {Array.from({length: bits}, (_, b) => {
        const blCol = conflictSet
          ? OBJ_COLORS.red
          : isDevelop
            ? '#60A5FA'
            : OBJ_COLORS.line;
        const blbCol = conflictSet ? OBJ_COLORS.red : OBJ_COLORS.line;
        return (
          <g key={b}>
            <line
              x1={ax + b * pitch + 4}
              x2={ax + b * pitch + 4}
              y1={ay - 18}
              y2={ay + rows * pitch + 14}
              stroke={blCol}
              strokeWidth={conflictSet || isDevelop ? 1.5 : 1}
            />
            <line
              x1={ax + b * pitch + pitch - 5}
              x2={ax + b * pitch + pitch - 5}
              y1={ay - 18}
              y2={ay + rows * pitch + 14}
              stroke={blbCol}
              strokeWidth={conflictSet ? 1.5 : 1}
            />
          </g>
        );
      })}

      {/* 32 条水平字线 WL + 32×32 个 6T 位单元 */}
      {Array.from({length: rows}, (_, r) => {
        const isConflictRow = conflictSet?.has(r) ?? false;
        const isLit = !conflictSet && isWlOpen && activeWordline === r;
        const strokeCol = isConflictRow
          ? OBJ_COLORS.red
          : isLit
            ? OBJ_COLORS.cobalt
            : OBJ_COLORS.hair;
        return (
          <g key={r}>
            <line
              x1={x + decW}
              x2={ax + bits * pitch}
              y1={ay + r * pitch + pitch / 2}
              y2={ay + r * pitch + pitch / 2}
              stroke={strokeCol}
              strokeWidth={isConflictRow || isLit ? 3 : 1}
            />
            {Array.from({length: bits}, (_, b) => (
              <rect
                key={b}
                x={ax + b * pitch + 5.5}
                y={ay + r * pitch + 3}
                width={pitch - 11}
                height={pitch - 6}
                rx={1.5}
                fill={
                  isConflictRow
                    ? OBJ_COLORS.red
                    : isLit
                      ? OBJ_COLORS.cobalt
                      : OBJ_COLORS.surface
                }
                stroke={
                  isConflictRow
                    ? OBJ_COLORS.red
                    : isLit
                      ? OBJ_COLORS.cobalt
                      : OBJ_COLORS.line
                }
                strokeWidth={1}
              />
            ))}
          </g>
        );
      })}

      {/* 32 个差分灵敏放大器 Sense Amplifiers */}
      {Array.from({length: bits}, (_, b) => {
        const saFill = conflictSet
          ? OBJ_COLORS.redSoft
          : isSense
            ? OBJ_COLORS.cobaltSoft
            : OBJ_COLORS.surface;
        const saStroke = conflictSet
          ? OBJ_COLORS.red
          : isSense
            ? OBJ_COLORS.cobalt
            : OBJ_COLORS.muted;
        return (
          <path
            key={b}
            d={`M ${ax + b * pitch + 2} ${ay + rows * pitch + 16} h ${pitch - 4} l ${-(pitch - 4) / 2} 18 z`}
            fill={saFill}
            stroke={saStroke}
            strokeWidth={1.2}
          />
        );
      })}
      <SvgText
        x={ax + (bits * pitch) / 2}
        y={ay + rows * pitch + 58}
        s={15.5}
        a="middle"
        c={conflictSet ? OBJ_COLORS.red : OBJ_COLORS.ink2}
        w={conflictSet ? 700 : 500}
      >
        {conflictSet
          ? '冲突！两条字线把不同单元同时接上同一对 BL/BLB，灵敏放大器无法同时读出两个字'
          : '差分灵敏放大器 × 32 → 恢复 1 个 32 位字（4 B）→ 数据交叉开关'}
      </SvgText>
      <SvgText x={ax} y={ay + rows * pitch + 82} s={13.5} m c={OBJ_COLORS.muted}>
        bit 31
      </SvgText>
      <SvgText
        x={ax + bits * pitch}
        y={ay + rows * pitch + 82}
        s={13.5}
        m
        a="end"
        c={OBJ_COLORS.muted}
      >
        bit 0
      </SvgText>

      {/* 行标签：展示行主序下 tile 的第 bankIndex 列整列都叠在这一个 Bank 的不同字线上 */}
      {showRowLabels && (
        <g>
          {[0, 1, 2, 3].map((r) => {
            const hi =
              (conflictSet && conflictSet.has(r)) ||
              (!conflictSet && activeWordline === r);
            const col = conflictSet && conflictSet.has(r) ? OBJ_COLORS.red : hi ? OBJ_COLORS.cobalt : OBJ_COLORS.ink2;
            return (
              <SvgText
                key={r}
                x={ax + bits * pitch + 22}
                y={ay + r * pitch + pitch - 3}
                s={14}
                m
                c={col}
                w={hi ? 700 : 500}
              >
                {`字线 ${r} ← tile[${r}][${bankIndex}]`}
              </SvgText>
            );
          })}
          <SvgText x={ax + bits * pitch + 22} y={ay + 6 * pitch} s={14} m c={OBJ_COLORS.muted}>
            ⋮
          </SvgText>
          <SvgText
            x={ax + bits * pitch + 22}
            y={ay + 31 * pitch + pitch - 3}
            s={14}
            m
            c={activeWordline === 31 ? OBJ_COLORS.cobalt : OBJ_COLORS.ink2}
            w={activeWordline === 31 ? 700 : 500}
          >
            {`字线 31 ← tile[31][${bankIndex}]`}
          </SvgText>
          <path
            d={`M ${ax + bits * pitch + 220} ${ay + 4} q 14 0 14 14 v ${(rows * pitch) / 2 - 28} l 10 10 l -10 10 v ${(rows * pitch) / 2 - 28} q 0 14 -14 14`}
            fill="none"
            stroke={OBJ_COLORS.red}
            strokeWidth={2.4}
          />
          <SvgText x={ax + bits * pitch + 256} y={ay + (rows * pitch) / 2 - 8} s={21} w={700} c={OBJ_COLORS.red}>
            行主序时
          </SvgText>
          <SvgText x={ax + bits * pitch + 256} y={ay + (rows * pitch) / 2 + 22} s={21} w={700} c={OBJ_COLORS.red}>
            {`tile 的第 ${bankIndex} 列`}
          </SvgText>
          <SvgText x={ax + bits * pitch + 256} y={ay + (rows * pitch) / 2 + 52} s={21} w={700} c={OBJ_COLORS.red}>
            全叠在这一个 Bank
          </SvgText>
        </g>
      )}

      {/* 右侧读周期 6 相位面板 */}
      {showPhasePanel && (
        <g>
          {READ_PHASES.map((ph, i) => {
            const current = phaseStep === i;
            const done = phaseStep > i;
            return (
              <g key={ph.id} opacity={done || current ? 1 : 0.42}>
                <SvgText
                  x={ax + bits * pitch + 470}
                  y={ay + 44 + i * 86}
                  s={20}
                  w={700}
                  c={current ? OBJ_COLORS.cobalt : OBJ_COLORS.ink}
                >
                  {`${i + 1}. ${ph.label}`}
                </SvgText>
                <SvgText
                  x={ax + bits * pitch + 470}
                  y={ay + 72 + i * 86}
                  s={15.5}
                  c={OBJ_COLORS.ink2}
                >
                  {ph.detail}
                </SvgText>
              </g>
            );
          })}
          <SvgText x={ax + bits * pitch + 470} y={ay + 566} s={18} w={700} c={OBJ_COLORS.red}>
            硬件铁律：一拍只开一条字线
          </SvgText>
        </g>
      )}

      {/* 可选：单个 6T 位单元电路放大图（展示 WL 驱动两只访问管把 Q/QB 接到 BL/BLB） */}
      {show6TCallout && (
        <g transform={`translate(${ax + bits * pitch + 460}, ${ay + 60})`}>
          <rect width={350} height={310} rx={18} fill={OBJ_COLORS.surface} stroke={OBJ_COLORS.hair} strokeWidth={1.5} />
          <SvgText x={175} y={34} s={17} w={700} a="middle" c={OBJ_COLORS.ink}>
            单个 6T 位单元（放大）
          </SvgText>
          {/* BL / BLB */}
          <line x1={62} x2={62} y1={56} y2={266} stroke={OBJ_COLORS.cobalt} strokeWidth={2.5} />
          <line x1={288} x2={288} y1={56} y2={266} stroke={OBJ_COLORS.ink2} strokeWidth={2.5} />
          <SvgText x={62} y={288} s={14} m a="middle" c={OBJ_COLORS.cobalt} w={700}>
            BL
          </SvgText>
          <SvgText x={288} y={288} s={14} m a="middle" c={OBJ_COLORS.ink2} w={700}>
            BLB
          </SvgText>
          {/* WL */}
          <line x1={24} x2={326} y1={112} y2={112} stroke={OBJ_COLORS.cobalt} strokeWidth={3} />
          <SvgText x={30} y={102} s={14} m c={OBJ_COLORS.cobalt} w={700}>
            字线 WL
          </SvgText>
          {/* 访问管 M5 / M6 */}
          <rect x={88} y={126} width={44} height={30} rx={6} fill={OBJ_COLORS.cobaltSoft} stroke={OBJ_COLORS.cobalt} strokeWidth={1.8} />
          <SvgText x={110} y={146} s={13} m a="middle" c={OBJ_COLORS.cobalt} w={700}>
            M5
          </SvgText>
          <rect x={218} y={126} width={44} height={30} rx={6} fill={OBJ_COLORS.cobaltSoft} stroke={OBJ_COLORS.cobalt} strokeWidth={1.8} />
          <SvgText x={240} y={146} s={13} m a="middle" c={OBJ_COLORS.cobalt} w={700}>
            M6
          </SvgText>
          <line x1={110} x2={110} y1={112} y2={126} stroke={OBJ_COLORS.cobalt} strokeWidth={2} />
          <line x1={240} x2={240} y1={112} y2={126} stroke={OBJ_COLORS.cobalt} strokeWidth={2} />
          <line x1={62} x2={88} y1={141} y2={141} stroke={OBJ_COLORS.ink2} strokeWidth={2} />
          <line x1={262} x2={288} y1={141} y2={141} stroke={OBJ_COLORS.ink2} strokeWidth={2} />
          {/* 锁存器 Q / QB */}
          <rect x={126} y={182} width={98} height={64} rx={10} fill={OBJ_COLORS.faint} stroke={OBJ_COLORS.ink2} strokeWidth={1.6} />
          <SvgText x={175} y={210} s={15} w={700} a="middle">
            双反相器锁存
          </SvgText>
          <SvgText x={175} y={232} s={13} m a="middle" c={OBJ_COLORS.ink2}>
            Q = 1 · QB = 0
          </SvgText>
          <line x1={132} x2={132} y1={141} y2={182} stroke={OBJ_COLORS.ink2} strokeWidth={2} />
          <line x1={218} x2={218} y1={141} y2={182} stroke={OBJ_COLORS.ink2} strokeWidth={2} />
        </g>
      )}
    </g>
  );
};

// ── 对象 ④B：32 个独立 Bank 阵列（支持真实元素级布局插值迁移！）────────────
export const BankArray32View: React.FC<{
  layout: Layout;
  morphFrom?: Layout;
  morphProgress?: number; // 0..1：1024 个元素从 morphFrom 的 (bank,wl) 飞向 layout 的 (bank,wl)
  x: number;
  y: number;
  cw: number;
  ch: number;
  gap?: number;
  hlCol?: number;
  hlRow?: number;
  hlBankOutline?: number;
  activePassGrants?: {bank: number; wordline: number}[];
  showChrome?: boolean;
}> = ({
  layout,
  morphFrom,
  morphProgress = 1,
  x,
  y,
  cw,
  ch,
  gap = 2,
  hlCol,
  hlRow,
  hlBankOutline,
  activePassGrants,
  showChrome = false,
}) => {
  const img = bankImage(layout);
  const isMorphing = morphFrom !== undefined && morphProgress < 0.999;
  const grantSet = activePassGrants
    ? new Set(activePassGrants.map((g) => `${g.bank}:${g.wordline}`))
    : null;
  const busyBanks = activePassGrants
    ? new Set(activePassGrants.map((g) => g.bank))
    : null;

  return (
    <g>
      {showChrome && (
        <>
          <SvgText x={x - 16} y={y - 34} s={14} a="end" c={OBJ_COLORS.ink2} w={600}>
            Bank
          </SvgText>
          <SvgText x={x - 16} y={y - 11} s={12} a="end" c={OBJ_COLORS.muted}>
            独立行译码
          </SvgText>
          {Array.from({length: BANKS}, (_, b) => {
            const hi = b === hlBankOutline || (busyBanks?.has(b) ?? false);
            return (
              <g key={`h${b}`}>
                <SvgText
                  x={x + b * cw + (cw - gap) / 2}
                  y={y - 34}
                  s={13}
                  m
                  a="middle"
                  c={hi ? OBJ_COLORS.red : OBJ_COLORS.muted}
                  w={hi ? 700 : 500}
                >
                  {b}
                </SvgText>
                <rect
                  x={x + b * cw + 1}
                  y={y - 22}
                  width={cw - gap - 2}
                  height={14}
                  rx={3}
                  fill={busyBanks?.has(b) ? OBJ_COLORS.cobaltSoft : OBJ_COLORS.faint}
                  stroke={busyBanks?.has(b) ? OBJ_COLORS.cobalt : OBJ_COLORS.hair}
                />
              </g>
            );
          })}
          {[0, 2, 8, 16, 24, 31, ...(img.length > 32 ? [32] : [])].map((w) => (
            <SvgText
              key={`w${w}`}
              x={x - 16}
              y={y + w * ch + ch * 0.74}
              s={13}
              m
              a="end"
              c={w === hlRow ? OBJ_COLORS.cobalt : OBJ_COLORS.muted}
              w={w === hlRow ? 700 : 500}
            >
              {`字线 ${w}`}
            </SvgText>
          ))}
        </>
      )}

      {/* 先画底层空槽 / 补位斜线槽 */}
      {img.map((line, w) =>
        line.map((cell, b) =>
          cell === null || isMorphing ? (
            <rect
              key={`slot-${w}-${b}`}
              x={x + b * cw}
              y={y + w * ch}
              width={cw - gap}
              height={ch - gap}
              rx={Math.min(3, ch / 5)}
              fill={cell === null ? 'url(#pad-hatch)' : OBJ_COLORS.faint}
              opacity={cell === null ? morphProgress : 0.45}
            />
          ) : null,
        ),
      )}

      {/* 1024 个真实逻辑元素 tile[r][c] 按 place() 计算出的物理 (Bank, 字线) 渲染 */}
      {Array.from({length: N}, (_, r) =>
        Array.from({length: N}, (_, c) => {
          if (hlCol !== undefined && c === hlCol) return null; // 高亮列最后压顶绘制，保证黑框不被遮挡
          const p1 = place(layout, r, c);
          const p0 = isMorphing ? place(morphFrom!, r, c) : p1;
          const bx = p0.bank + (p1.bank - p0.bank) * morphProgress;
          const wy = p0.wordline + (p1.wordline - p0.wordline) * morphProgress;
          const granted = grantSet?.has(`${p1.bank}:${p1.wordline}`) ?? false;
          const alpha =
            hlCol !== undefined
              ? 0.28
              : grantSet
                ? granted
                  ? 0.96
                  : 0.24
                : 0.9;
          return (
            <rect
              key={`e-${r}-${c}`}
              x={x + bx * cw}
              y={y + wy * ch}
              width={cw - gap}
              height={ch - gap}
              rx={Math.min(3, ch / 5)}
              fill={idFill(c, alpha)}
            />
          );
        }),
      )}

      {/* 高亮逻辑列 hlCol（压在最上层，带清晰深色描边） */}
      {hlCol !== undefined &&
        Array.from({length: N}, (_, r) => {
          const p1 = place(layout, r, cFromCol(hlCol));
          const p0 = isMorphing ? place(morphFrom!, r, hlCol) : p1;
          const bx = p0.bank + (p1.bank - p0.bank) * morphProgress;
          const wy = p0.wordline + (p1.wordline - p0.wordline) * morphProgress;
          const granted = grantSet?.has(`${p1.bank}:${p1.wordline}`) ?? true;
          return (
            <rect
              key={`hi-${r}`}
              x={x + bx * cw}
              y={y + wy * ch}
              width={cw - gap}
              height={ch - gap}
              rx={Math.min(3, ch / 5)}
              fill={idFill(hlCol, granted ? 0.98 : 0.45)}
              stroke={OBJ_COLORS.ink}
              strokeWidth={cw >= 28 ? 2 : 1.5}
            />
          );
        })}

      {hlRow !== undefined && (
        <rect
          x={x - 3}
          y={y + hlRow * ch - 3}
          width={BANKS * cw + 4}
          height={ch + 4}
          rx={5}
          fill="none"
          stroke={OBJ_COLORS.cobalt}
          strokeWidth={3}
        />
      )}
      {hlBankOutline !== undefined && (
        <rect
          x={x + hlBankOutline * cw - 3}
          y={y - 3}
          width={cw + 4}
          height={img.length * ch + 4}
          rx={5}
          fill="none"
          stroke={OBJ_COLORS.red}
          strokeWidth={3}
        />
      )}
    </g>
  );
};

const cFromCol = (col: number) => col;

// ── 对象 ⑤：冲突逻辑 + 地址交叉开关（US 8,108,625 B1 FIG. 3 / 7）──────────
export const ConflictCrossbarView: React.FC<{
  requests: LaneRequest[];
  passIndex?: number;
  x?: number;
  y?: number;
  pitch?: number;
  tone?: 'cobalt' | 'red' | 'green';
}> = ({requests, passIndex = 0, x = 160, y = 215, pitch = 50, tone}) => {
  const passes: Pass[] = arbitrate(requests);
  const clampedPass = Math.max(0, Math.min(passes.length - 1, passIndex));
  const cur = passes[clampedPass];
  const isConflict = passes.length > 1;
  const effectiveTone = tone ?? (isConflict ? 'red' : 'cobalt');
  const accent =
    effectiveTone === 'red'
      ? OBJ_COLORS.red
      : effectiveTone === 'green'
        ? OBJ_COLORS.green
        : OBJ_COLORS.cobalt;
  const soft =
    effectiveTone === 'red'
      ? OBJ_COLORS.redSoft
      : effectiveTone === 'green'
        ? OBJ_COLORS.greenSoft
        : OBJ_COLORS.cobaltSoft;

  const grantedNow = new Set(cur.grants.flatMap((g) => g.lanes));
  const doneBefore = new Set(
    passes
      .slice(0, clampedPass)
      .flatMap((p) => p.grants.flatMap((g) => g.lanes)),
  );
  const cx = (i: number) => x + i * pitch + pitch / 2;

  return (
    <g>
      {/* 1. Warp 32 条 Lane */}
      <SvgText x={x - 16} y={y + 6} s={15} a="end" c={OBJ_COLORS.muted} m>
        lane
      </SvgText>
      {Array.from({length: WARP}, (_, i) => {
        const now = grantedNow.has(i);
        const done = doneBefore.has(i);
        return (
          <g key={i} opacity={done ? 0.35 : 1}>
            <circle
              cx={cx(i)}
              cy={y}
              r={16.5}
              fill={now ? accent : done ? OBJ_COLORS.faint : OBJ_COLORS.surface}
              stroke={now ? accent : OBJ_COLORS.hair}
              strokeWidth={1.6}
            />
            <SvgText
              x={cx(i)}
              y={y + 5.5}
              s={13.5}
              w={700}
              m
              a="middle"
              c={now ? '#FFFFFF' : OBJ_COLORS.ink2}
            >
              {i}
            </SvgText>
          </g>
        );
      })}

      {/* 2. 地址冲突逻辑 310（专利 FIG. 7 四个子模块） */}
      {['冲突检测 (702)', '广播选择 (706)', '优先级判决 (708)', '放行选择 (710)'].map(
        (name, k) => (
          <g key={name}>
            <rect
              x={x + k * (pitch * 8) + 5}
              y={y + 44}
              width={pitch * 8 - 10}
              height={54}
              rx={10}
              fill={OBJ_COLORS.surface}
              stroke={OBJ_COLORS.ink2}
              strokeWidth={1.5}
            />
            <SvgText
              x={x + k * (pitch * 8) + pitch * 4}
              y={y + 78}
              s={18.5}
              w={600}
              a="middle"
            >
              {name}
            </SvgText>
          </g>
        ),
      )}
      <SvgText
        x={x + pitch * WARP + 16}
        y={y + 77}
        s={14.5}
        c={OBJ_COLORS.ink2}
        w={600}
      >
        冲突逻辑
      </SvgText>

      {/* 3. 地址交叉开关 312（先画推迟虚线，再画当拍放行实线） */}
      <SvgText
        x={x + pitch * WARP + 16}
        y={y + 275}
        s={14.5}
        c={OBJ_COLORS.ink2}
        w={600}
      >
        地址交叉开关
      </SvgText>
      {requests.map((q) => {
        if (grantedNow.has(q.lane)) return null;
        const done = doneBefore.has(q.lane);
        return (
          <path
            key={`bg-${q.lane}`}
            d={`M ${cx(q.lane)} ${y + 106} C ${cx(q.lane)} ${y + 270}, ${cx(q.bank)} ${y + 320}, ${cx(q.bank)} ${y + 478}`}
            fill="none"
            stroke={OBJ_COLORS.line}
            strokeWidth={1.3}
            strokeDasharray={done ? undefined : '5 6'}
            opacity={done ? 0.18 : 0.65}
          />
        );
      })}
      {requests.map((q) => {
        if (!grantedNow.has(q.lane)) return null;
        return (
          <path
            key={`fg-${q.lane}`}
            d={`M ${cx(q.lane)} ${y + 106} C ${cx(q.lane)} ${y + 270}, ${cx(q.bank)} ${y + 320}, ${cx(q.bank)} ${y + 478}`}
            fill="none"
            stroke={accent}
            strokeWidth={3.6}
          />
        );
      })}

      {/* 4. 32 个独立 Bank 302(0..31) */}
      <SvgText x={x - 16} y={y + 528} s={15} a="end" c={OBJ_COLORS.muted}>
        Bank
      </SvgText>
      {Array.from({length: BANKS}, (_, b) => {
        const g = cur.grants.find((it) => it.bank === b);
        return (
          <g key={b}>
            <rect
              x={x + b * pitch + 3.5}
              y={y + 484}
              width={pitch - 7}
              height={82}
              rx={8}
              fill={g ? soft : OBJ_COLORS.surface}
              stroke={g ? accent : OBJ_COLORS.hair}
              strokeWidth={g ? 2.4 : 1.4}
            />
            <SvgText
              x={cx(b)}
              y={y + 515}
              s={14.5}
              w={700}
              m
              a="middle"
              c={g ? accent : OBJ_COLORS.ink2}
            >
              {b}
            </SvgText>
            <SvgText
              x={cx(b)}
              y={y + 547}
              s={11.5}
              m
              a="middle"
              c={g ? accent : OBJ_COLORS.muted}
              w={g ? 700 : 500}
            >
              {g ? `WL ${g.wordline}` : '空闲'}
            </SvgText>
          </g>
        );
      })}
    </g>
  );
};
