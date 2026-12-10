// Episode 02 Canonical Visual Objects (Shared by ModelSheet.tsx and scenes/*.tsx)
// Swiss Architectural Drafting Standard: 0px sharp radii, 1px hairlines, warm archival paper + carbon ink.
import React from 'react';
import {
  FERMI_MATURITY_PILLARS,
  ISO_COMPUTE_UNITS,
  MAT_A,
  MAT_B,
  MAT_C,
  SPLIT_PIXEL_UNITS,
  SPLIT_VERTEX_UNITS,
  ShaderVisualMode,
  WorkloadId,
  projectIcosahedron,
  rasterizeTriangles,
  simulateLoadBalance,
} from './sim';

export const SANS = '"Inter", "Noto Sans SC", sans-serif';
export const MONO = '"JetBrains Mono", "Noto Sans SC", monospace';

export const C = {
  paper: '#F3F1EC',
  surface: '#FAF9F6',
  recessed: '#EAE7E0',
  ink: '#0C0E12',
  inkSec: '#454B54',
  inkMuted: '#787F8A',
  hair: 'rgba(12, 14, 18, 0.16)',
  hairStrong: 'rgba(12, 14, 18, 0.34)',
  blue: '#1847B8',
  blueSoft: '#E4EAF5',
  teal: '#1D5E7A',
  tealSoft: '#E2EDF2',
  green: '#0B6E4F',
  greenSoft: '#DFECE6',
  red: '#C8321E',
  redSoft: '#F5E3DF',
  amber: '#9A5B13',
  amberSoft: '#F5ECDD',
};

// ── Object ①: Real 3D Rendering Pipeline Demo (Vertex -> Rasterization -> Pixel Shading) ──
export const RenderingPipelineDemoView: React.FC<{
  width?: number;
  angleY?: number;
  shaderMode?: ShaderVisualMode;
  vertexWaveAmp?: number;
  wavePhase?: number;
  activeStep?: -1 | 0 | 1 | 2; // -1 = all active, 0=vertex, 1=raster, 2=pixel
  hardwareStage?: 'none' | 'fixed' | 'split';
}> = ({
  width = 1760,
  angleY = 0.45,
  shaderMode = 'fixed',
  vertexWaveAmp = 0,
  wavePhase = 0,
  activeStep = -1,
  hardwareStage = 'fixed',
}) => {
  const vbW = 1760;
  const vbH = 710;
  const gridN = 28;

  const {projectedVertices, triangles} = projectIcosahedron(angleY, 0.36, vertexWaveAmp, wavePhase);
  const pixels = rasterizeTriangles(triangles, gridN, shaderMode, wavePhase);

  const panelY = 48;
  const panelW = 532;
  const panelH = 492;
  const gap = 58;
  const startX = 24;

  const vpPadX = 66;
  const vpTop = 74;
  const vpSize = 360;
  const cell = vpSize / gridN;

  const stepOp = (idx: number) => (activeStep === -1 || activeStep === idx ? 1 : 0.32);
  const isProg = shaderMode === 'programmable';

  const panelMeta = [
    {
      num: '01',
      title: '顶点处理（Vertex）',
      sub: isProg ? '可编程顶点着色器：实时计算三维坐标与波形形变' : '计算三维物体每个三角形角点的屏幕位置',
      accent: C.amber,
    },
    {
      num: '02',
      title: '光栅化（Rasterization）',
      sub: '判断每个三角形覆盖了屏幕上哪些离散像素格',
      accent: C.teal,
    },
    {
      num: '03',
      title: '像素着色（Pixel Shading）',
      sub: isProg ? '可编程像素着色器：自定义金属高光、边缘光与材质' : '固定光照电路：按预设公式填充基础明暗颜色',
      accent: isProg ? C.blue : C.inkSec,
    },
  ];

  // Sample 3 prominent vertices to annotate with live (x,y,z) coordinates
  const sampleIndices = [0, 5, 9];

  return (
    <svg width={width} height={(width * vbH) / vbW} viewBox={`0 0 ${vbW} ${vbH}`}>
      {/* Top hairline label */}
      <text x={startX} y={28} fill={C.inkMuted} fontFamily={MONO} fontSize={14} fontWeight={700} letterSpacing="0.08em">
        3D GRAPHICS RENDERING PIPELINE · REAL-TIME DETERMINISTIC SIMULATION
      </text>
      <text
        x={vbW - startX}
        y={28}
        textAnchor="end"
        fill={isProg ? C.blue : C.inkSec}
        fontFamily={MONO}
        fontSize={14}
        fontWeight={700}
      >
        {isProg
          ? 'MODE: PROGRAMMABLE VERTEX + PIXEL SHADER'
          : 'MODE: FIXED-FUNCTION HARDWARE PIPELINE'}
      </text>
      <line x1={startX} y1={38} x2={vbW - startX} y2={38} stroke={C.hair} strokeWidth={1} />

      {/* 3 Rendering Panels */}
      {[0, 1, 2].map((idx) => {
        const px = startX + idx * (panelW + gap);
        const meta = panelMeta[idx];
        const op = stepOp(idx);
        const vx = px + vpPadX;
        const vy = panelY + vpTop;

        return (
          <g key={meta.num} opacity={op}>
            <rect
              x={px}
              y={panelY}
              width={panelW}
              height={panelH}
              rx={0}
              fill={C.surface}
              stroke={activeStep === idx ? meta.accent : C.hairStrong}
              strokeWidth={activeStep === idx ? 2 : 1}
            />
            <rect x={px} y={panelY} width={panelW} height={4} rx={0} fill={meta.accent} />

            {/* Panel header */}
            <text x={px + 20} y={panelY + 34} fill={meta.accent} fontFamily={MONO} fontSize={15} fontWeight={700}>
              {`STEP ${meta.num}`}
            </text>
            <text x={px + 106} y={panelY + 34} fill={C.ink} fontFamily={SANS} fontSize={21} fontWeight={700}>
              {meta.title}
            </text>
            <text x={px + 20} y={panelY + 58} fill={C.inkSec} fontFamily={SANS} fontSize={14} fontWeight={500}>
              {meta.sub}
            </text>

            {/* Dark drafting viewport for crisp visual contrast */}
            <rect
              x={vx}
              y={vy}
              width={vpSize}
              height={vpSize}
              rx={0}
              fill="#11151C"
              stroke={C.ink}
              strokeWidth={1.5}
            />

            {/* Viewport 1: 3D Vertices & Wireframe Triangles */}
            {idx === 0 && (
              <g>
                {/* Subtle coordinate crosshairs */}
                <line x1={vx + vpSize / 2} y1={vy} x2={vx + vpSize / 2} y2={vy + vpSize} stroke="rgba(255,255,255,0.08)" strokeWidth={1} />
                <line x1={vx} y1={vy + vpSize / 2} x2={vx + vpSize} y2={vy + vpSize / 2} stroke="rgba(255,255,255,0.08)" strokeWidth={1} />
                {/* Projected front-facing triangles */}
                {triangles.map((t) => {
                  const pts = t.verts2d
                    .map((p) => `${(vx + p.x * vpSize).toFixed(1)},${(vy + p.y * vpSize).toFixed(1)}`)
                    .join(' ');
                  return (
                    <polygon
                      key={t.id}
                      points={pts}
                      fill="rgba(24, 71, 184, 0.14)"
                      stroke={isProg ? '#60A5FA' : '#CBD5E1'}
                      strokeWidth={1.5}
                    />
                  );
                })}
                {/* Highlighted 3D Vertex Nodes */}
                {projectedVertices.map((v, vi) => {
                  const cx = vx + v.x * vpSize;
                  const cy = vy + v.y * vpSize;
                  const front = v.z > -0.15;
                  return (
                    <rect
                      key={vi}
                      x={cx - (front ? 4 : 2.5)}
                      y={cy - (front ? 4 : 2.5)}
                      width={front ? 8 : 5}
                      height={front ? 8 : 5}
                      rx={0}
                      fill={front ? (isProg ? '#F59E0B' : '#E2E8F0') : 'rgba(226,232,240,0.32)'}
                      stroke="#11151C"
                      strokeWidth={1}
                    />
                  );
                })}
                {/* Live coordinate callouts on 2 key vertices */}
                {sampleIndices.slice(0, 2).map((si) => {
                  const v = projectedVertices[si];
                  if (v.z < 0) return null;
                  const cx = vx + v.x * vpSize;
                  const cy = vy + v.y * vpSize;
                  const labelX = cx + 8 > vx + vpSize - 115 ? cx - 116 : cx + 8;
                  return (
                    <g key={si}>
                      <rect x={labelX} y={cy - 12} width={110} height={20} rx={0} fill="rgba(17,21,28,0.88)" stroke="#F59E0B" strokeWidth={1} />
                      <text x={labelX + 6} y={cy + 2} fill="#FDE68A" fontFamily={MONO} fontSize={11} fontWeight={600}>
                        {`(${v.x.toFixed(2)}, ${v.y.toFixed(2)})`}
                      </text>
                    </g>
                  );
                })}
              </g>
            )}

            {/* Viewport 2: Discrete Pixel Grid Rasterization */}
            {idx === 1 && (
              <g>
                {/* Pixel grid lines */}
                {Array.from({length: gridN + 1}).map((_, gi) => (
                  <g key={gi}>
                    <line
                      x1={vx + gi * cell}
                      y1={vy}
                      x2={vx + gi * cell}
                      y2={vy + vpSize}
                      stroke="rgba(255,255,255,0.08)"
                      strokeWidth={0.7}
                    />
                    <line
                      x1={vx}
                      y1={vy + gi * cell}
                      x2={vx + vpSize}
                      y2={vy + gi * cell}
                      stroke="rgba(255,255,255,0.08)"
                      strokeWidth={0.7}
                    />
                  </g>
                ))}
                {/* Rasterized covered pixels */}
                {pixels.map((p) => (
                  <rect
                    key={`${p.gx}-${p.gy}`}
                    x={vx + p.gx * cell + 0.8}
                    y={vy + p.gy * cell + 0.8}
                    width={cell - 1.6}
                    height={cell - 1.6}
                    rx={0}
                    fill={p.triId % 2 === 0 ? 'rgba(56, 189, 248, 0.56)' : 'rgba(29, 94, 122, 0.68)'}
                  />
                ))}
                {/* Triangle outlines overlaid to show exact coverage test */}
                {triangles.map((t) => {
                  const pts = t.verts2d
                    .map((p) => `${(vx + p.x * vpSize).toFixed(1)},${(vy + p.y * vpSize).toFixed(1)}`)
                    .join(' ');
                  return (
                    <polygon
                      key={t.id}
                      points={pts}
                      fill="none"
                      stroke="rgba(255, 255, 255, 0.72)"
                      strokeWidth={1.1}
                    />
                  );
                })}
              </g>
            )}

            {/* Viewport 3: Per-Pixel Shading Output (Fixed vs Programmable) */}
            {idx === 2 && (
              <g>
                {pixels.map((p) => (
                  <rect
                    key={`${p.gx}-${p.gy}`}
                    x={vx + p.gx * cell}
                    y={vy + p.gy * cell}
                    width={cell + 0.4}
                    height={cell + 0.4}
                    rx={0}
                    fill={p.color}
                  />
                ))}
                {/* Mode badge inside top-left of viewport */}
                <rect
                  x={vx + 10}
                  y={vy + 10}
                  width={isProg ? 186 : 156}
                  height={24}
                  rx={0}
                  fill="rgba(17,21,28,0.88)"
                  stroke={isProg ? '#60A5FA' : '#94A3B8'}
                  strokeWidth={1}
                />
                <text x={vx + 18} y={vy + 26} fill={isProg ? '#93C5FD' : '#CBD5E1'} fontFamily={MONO} fontSize={12} fontWeight={700}>
                  {isProg ? 'CUSTOM SHADER ON' : 'FIXED LIGHTING'}
                </text>
              </g>
            )}

            {/* Footer caption inside each panel */}
            <rect
              x={px + 20}
              y={panelY + 446}
              width={panelW - 40}
              height={32}
              rx={0}
              fill={idx === 2 && isProg ? C.blueSoft : C.recessed}
              stroke={idx === 2 && isProg ? C.blue : C.hair}
              strokeWidth={1}
            />
            <text
              x={px + 32}
              y={panelY + 467}
              fill={idx === 2 && isProg ? C.blue : C.inkSec}
              fontFamily={MONO}
              fontSize={13}
              fontWeight={700}
            >
              {idx === 0
                ? isProg
                  ? 'vertex_shader: pos *= 1 + 0.14 * sin(y + t)'
                  : `输入 12 个三维顶点 · 输出 ${triangles.length} 个可见三角形`
                : idx === 1
                  ? `28 × 28 像素网格 · 覆盖 ${pixels.length} 个有效像素`
                  : isProg
                    ? 'pixel_shader: color = diff + spec^14 + rim'
                    : '固定漫反射公式 · 无法自定义材质与高光'}
            </text>

            {/* Arrow to next panel */}
            {idx < 2 && (
              <g>
                <line
                  x1={px + panelW + 8}
                  y1={panelY + panelH / 2}
                  x2={px + panelW + gap - 10}
                  y2={panelY + panelH / 2}
                  stroke={C.ink}
                  strokeWidth={2}
                />
                <polygon
                  points={`${px + panelW + gap - 14},${panelY + panelH / 2 - 7} ${px + panelW + gap - 4},${panelY + panelH / 2} ${px + panelW + gap - 14},${panelY + panelH / 2 + 7}`}
                  fill={C.ink}
                />
              </g>
            )}
          </g>
        );
      })}

      {/* Bottom Hardware Mapping Bar (Fixed 1999 vs Split Programmable 2001-2005) */}
      {hardwareStage !== 'none' && (
        <g>
          <rect
            x={startX}
            y={564}
            width={vbW - startX * 2}
            height={126}
            rx={0}
            fill={C.surface}
            stroke={hardwareStage === 'split' ? C.amber : C.hairStrong}
            strokeWidth={1.5}
          />
          <rect
            x={startX}
            y={564}
            width={6}
            height={126}
            rx={0}
            fill={hardwareStage === 'split' ? C.amber : C.inkSec}
          />
          <text x={startX + 24} y={596} fill={hardwareStage === 'split' ? C.amber : C.ink} fontFamily={SANS} fontSize={20} fontWeight={700}>
            {hardwareStage === 'fixed'
              ? '1999 年初代硬件形态：固定功能流水线（GeForce 256）'
              : '2001 — 2005 年硬件形态：分离式可编程着色器（如 8 顶点核 + 24 像素核）'}
          </text>
          <text x={startX + 24} y={622} fill={C.inkSec} fontFamily={SANS} fontSize={15} fontWeight={500}>
            {hardwareStage === 'fixed'
              ? '上述三步全部由不可更改的专用电路实现，吞吐量高于 CPU，但软件只能调整预设开关，无法编写自定义算法。'
              : '顶点处理与像素处理升级为可编程计算核心，允许开发者自由编写特效程序；但两类核心在芯片上被物理隔离、按固定比例制造。'}
          </text>

          {/* Hardware stage boxes */}
          {hardwareStage === 'fixed' ? (
            <g>
              {[
                {x: startX + 24, w: 480, label: '顶点变换电路（固定不可编程）', fill: C.recessed, stroke: C.hairStrong},
                {x: startX + 544, w: 460, label: '光栅化电路（固定不可编程）', fill: C.recessed, stroke: C.hairStrong},
                {x: startX + 1044, w: 640, label: '像素着色与输出电路（固定不可编程）', fill: C.recessed, stroke: C.hairStrong},
              ].map((b, i) => (
                <g key={b.label}>
                  <rect x={b.x} y={638} width={b.w} height={38} rx={0} fill={b.fill} stroke={b.stroke} strokeWidth={1.2} />
                  <text x={b.x + b.w / 2} y={662} textAnchor="middle" fill={C.ink} fontFamily={SANS} fontSize={15} fontWeight={600}>
                    {b.label}
                  </text>
                  {i < 2 && (
                    <text x={b.x + b.w + 20} y={663} textAnchor="middle" fill={C.inkMuted} fontFamily={MONO} fontSize={18} fontWeight={700}>
                      →
                    </text>
                  )}
                </g>
              ))}
            </g>
          ) : (
            <g>
              <rect x={startX + 24} y={638} width={450} height={38} rx={0} fill={C.amberSoft} stroke={C.amber} strokeWidth={1.6} />
              <text x={startX + 249} y={662} textAnchor="middle" fill={C.amber} fontFamily={SANS} fontSize={15} fontWeight={700}>
                专用顶点核心区（8 个可编程核心）
              </text>

              {/* Isolation wall indicator */}
              <rect x={startX + 494} y={634} width={84} height={46} rx={0} fill={C.redSoft} stroke={C.red} strokeWidth={1.5} />
              <text x={startX + 536} y={662} textAnchor="middle" fill={C.red} fontFamily={SANS} fontSize={14} fontWeight={700}>
                物理隔离
              </text>

              <rect x={startX + 598} y={638} width={280} height={38} rx={0} fill={C.recessed} stroke={C.hairStrong} strokeWidth={1.2} />
              <text x={startX + 738} y={662} textAnchor="middle" fill={C.inkSec} fontFamily={SANS} fontSize={15} fontWeight={600}>
                光栅化（固定电路）
              </text>

              <rect x={startX + 898} y={634} width={84} height={46} rx={0} fill={C.redSoft} stroke={C.red} strokeWidth={1.5} />
              <text x={startX + 940} y={662} textAnchor="middle" fill={C.red} fontFamily={SANS} fontSize={14} fontWeight={700}>
                物理隔离
              </text>

              <rect x={startX + 1002} y={638} width={682} height={38} rx={0} fill={C.blueSoft} stroke={C.blue} strokeWidth={1.6} />
              <text x={startX + 1343} y={662} textAnchor="middle" fill={C.blue} fontFamily={SANS} fontSize={15} fontWeight={700}>
                专用像素核心区（24 个可编程核心 · 无法分担顶点任务）
              </text>
            </g>
          )}
        </g>
      )}
    </svg>
  );
};

// ── Object ②: Visual Scene Preview + Iso-Compute 32-Unit Load Balance Simulation ──
export const LoadBalanceSimView: React.FC<{
  workloadId: WorkloadId;
  cycle: number;
  width?: number;
  focusArch?: 'both' | 'split' | 'unified';
}> = ({workloadId, cycle, width = 1760, focusArch = 'both'}) => {
  const res = simulateLoadBalance(workloadId);
  const splitC = Math.min(cycle, res.split.totalCycles);
  const uniC = Math.min(cycle, res.unified.totalCycles);

  const vbW = 1760;
  const vbH = 700;
  const padX = 24;

  // Left visual scene column
  const leftW = 410;
  const rightX = padX + leftW + 28;
  const rightW = vbW - rightX - padX;

  const splitActive = focusArch === 'both' || focusArch === 'split';
  const uniActive = focusArch === 'both' || focusArch === 'unified';

  // Live miniature scene rendering for visual intuition
  const denseMesh1 = projectIcosahedron(0.4 + cycle * 0.05, 0.35);
  const denseMesh2 = projectIcosahedron(1.5 - cycle * 0.04, 0.55);

  const splitDoneVertex = Math.min(res.workload.vertexTasks, splitC * SPLIT_VERTEX_UNITS);
  const splitDonePixel = Math.min(res.workload.pixelTasks, splitC * SPLIT_PIXEL_UNITS);
  const uniDone = Math.min(res.workload.totalTasks, uniC * ISO_COMPUTE_UNITS);

  const cellW = 34;
  const cellH = 38;
  const cellGap = 5;

  return (
    <svg width={width} height={(width * vbH) / vbW} viewBox={`0 0 ${vbW} ${vbH}`}>
      {/* Header bar */}
      <text x={padX} y={28} fill={C.ink} fontFamily={SANS} fontSize={22} fontWeight={700}>
        {res.workload.title}
      </text>
      <text x={padX + 430} y={28} fill={C.inkSec} fontFamily={MONO} fontSize={15} fontWeight={600}>
        {res.workload.subtitle}
      </text>
      <text x={vbW - padX} y={28} textAnchor="end" fill={C.inkMuted} fontFamily={MONO} fontSize={14} fontWeight={700}>
        等算力基准：32 计算核心 · 总任务 320 单位
      </text>
      <line x1={padX} y1={42} x2={vbW - padX} y2={42} stroke={C.hairStrong} strokeWidth={1} />

      {/* LEFT COLUMN: Real Visual Scene Preview Explaining Why Load Shifts */}
      <g>
        <rect x={padX} y={60} width={leftW} height={616} rx={0} fill={C.surface} stroke={C.hairStrong} strokeWidth={1.2} />
        <rect x={padX} y={60} width={leftW} height={4} rx={0} fill={workloadId === 'geometry_heavy' ? C.amber : C.blue} />
        <text x={padX + 20} y={94} fill={C.inkMuted} fontFamily={MONO} fontSize={13} fontWeight={700} letterSpacing="0.06em">
          RENDERING WORKLOAD VISUAL
        </text>
        <text x={padX + 20} y={124} fill={C.ink} fontFamily={SANS} fontSize={20} fontWeight={700}>
          {workloadId === 'geometry_heavy' ? '密集细碎三角网格画面' : '大面积复杂光影画面'}
        </text>

        {/* Visual viewport */}
        <rect x={padX + 20} y={142} width={370} height={310} rx={0} fill="#11151C" stroke={C.ink} strokeWidth={1.5} />

        {workloadId === 'geometry_heavy' ? (
          <g>
            {/* Render 3 small distant dense wireframe polyhedra: tons of vertices, small pixel footprint */}
            {[
              {ox: padX + 55, oy: 195, s: 120, mesh: denseMesh1},
              {ox: padX + 215, oy: 175, s: 112, mesh: denseMesh2},
              {ox: padX + 140, oy: 310, s: 115, mesh: denseMesh1},
            ].map((inst, idx) => (
              <g key={idx}>
                {inst.mesh.triangles.map((t) => {
                  const pts = t.verts2d
                    .map((p) => `${(inst.ox + p.x * inst.s).toFixed(1)},${(inst.oy + p.y * inst.s).toFixed(1)}`)
                    .join(' ');
                  return (
                    <polygon
                      key={t.id}
                      points={pts}
                      fill="rgba(245, 158, 11, 0.16)"
                      stroke="#F59E0B"
                      strokeWidth={1.1}
                    />
                  );
                })}
                {inst.mesh.projectedVertices.map((v, vi) => (
                  <rect
                    key={vi}
                    x={inst.ox + v.x * inst.s - 2}
                    y={inst.oy + v.y * inst.s - 2}
                    width={4}
                    height={4}
                    fill="#FDE68A"
                  />
                ))}
              </g>
            ))}
            <rect x={padX + 30} y={152} width={220} height={24} fill="rgba(17,21,28,0.9)" stroke="#F59E0B" strokeWidth={1} />
            <text x={padX + 38} y={168} fill="#FDE68A" fontFamily={MONO} fontSize={12} fontWeight={700}>
              海量顶点 · 屏幕覆盖面积小
            </text>
          </g>
        ) : (
          <g>
            {/* Close-up 2-triangle shaded wall filling the entire screen: only 4 vertices, dense pixel shading */}
            {Array.from({length: 14}).map((_, gy) =>
              Array.from({length: 17}).map((__, gx) => {
                const nx = gx / 16 - 0.35;
                const ny = gy / 13 - 0.35;
                const dist = Math.hypot(nx, ny);
                const spec = Math.max(0, 1 - dist * 1.35);
                const wave = 0.5 + 0.5 * Math.sin(gx * 0.7 + gy * 0.5 + cycle * 0.3);
                const r = Math.round((0.12 + 0.18 * wave + 0.65 * Math.pow(spec, 2.2)) * 255);
                const g = Math.round((0.30 + 0.24 * wave + 0.52 * Math.pow(spec, 2.0)) * 255);
                const b = Math.round((0.58 + 0.22 * wave + 0.32 * Math.pow(spec, 1.8)) * 255);
                return (
                  <rect
                    key={`${gx}-${gy}`}
                    x={padX + 34 + gx * 20}
                    y={156 + gy * 20}
                    width={19}
                    height={19}
                    fill={`rgb(${r},${g},${b})`}
                  />
                );
              }),
            )}
            {/* Only 4 corner vertices & 1 diagonal line */}
            <rect x={padX + 34} y={156} width={340} height={280} fill="none" stroke="rgba(255,255,255,0.65)" strokeWidth={1.2} />
            <line x1={padX + 34} y1={156} x2={padX + 374} y2={436} stroke="rgba(255,255,255,0.5)" strokeWidth={1.2} strokeDasharray="5 4" />
            {[
              [padX + 34, 156],
              [padX + 374, 156],
              [padX + 34, 436],
              [padX + 374, 436],
            ].map(([cx, cy], i) => (
              <rect key={i} x={cx - 5} y={cy - 5} width={10} height={10} fill="#F59E0B" stroke="#11151C" strokeWidth={1.5} />
            ))}
            <rect x={padX + 42} y={164} width={220} height={24} fill="rgba(17,21,28,0.9)" stroke="#60A5FA" strokeWidth={1} />
            <text x={padX + 50} y={180} fill="#93C5FD" fontFamily={MONO} fontSize={12} fontWeight={700}>
              仅 4 个顶点 · 全屏像素复杂着色
            </text>
          </g>
        )}

        {/* Workload ratio bar */}
        <text x={padX + 20} y={486} fill={C.ink} fontFamily={SANS} fontSize={15} fontWeight={700}>
          任务比例构成（总计 320 单位）
        </text>
        <rect x={padX + 20} y={500} width={370} height={28} rx={0} fill={C.recessed} />
        <rect
          x={padX + 20}
          y={500}
          width={(370 * res.workload.vertexTasks) / 320}
          height={28}
          rx={0}
          fill={C.amber}
        />
        <rect
          x={padX + 20 + (370 * res.workload.vertexTasks) / 320}
          y={500}
          width={(370 * res.workload.pixelTasks) / 320}
          height={28}
          rx={0}
          fill={C.blue}
        />
        <text x={padX + 20} y={550} fill={C.amber} fontFamily={MONO} fontSize={14} fontWeight={700}>
          {`■ 顶点任务：${res.workload.vertexTasks}（${Math.round((res.workload.vertexTasks / 320) * 100)}%）`}
        </text>
        <text x={padX + 20} y={574} fill={C.blue} fontFamily={MONO} fontSize={14} fontWeight={700}>
          {`■ 像素任务：${res.workload.pixelTasks}（${Math.round((res.workload.pixelTasks / 320) * 100)}%）`}
        </text>

        <line x1={padX + 20} y1={596} x2={padX + 390} y2={596} stroke={C.hair} strokeWidth={1} />
        <text x={padX + 20} y={624} fill={C.inkSec} fontFamily={SANS} fontSize={14} fontWeight={600}>
          {workloadId === 'geometry_heavy' ? '瓶颈落在 8 个顶点核心：' : '瓶颈落在 24 个像素核心：'}
        </text>
        <text x={padX + 20} y={650} fill={C.red} fontFamily={SANS} fontSize={14} fontWeight={700}>
          {workloadId === 'geometry_heavy'
            ? '24 个像素核心大部分时间闲置等待'
            : '8 个顶点核心提前结束后只能空转'}
        </text>
      </g>

      {/* RIGHT TOP PANEL: 2D Spatiotemporal Occupancy Matrix (Split: 8 Vertex × 30 cyc + 24 Pixel × 30 cyc) */}
      <g opacity={splitActive ? 1 : 0.28}>
        <rect x={rightX} y={60} width={rightW} height={294} rx={0} fill={C.surface} stroke={splitActive ? C.red : C.hair} strokeWidth={1.5} />
        <rect x={rightX} y={60} width={6} height={294} rx={0} fill={C.red} />

        <text x={rightX + 24} y={92} fill={C.ink} fontFamily={SANS} fontSize={21} fontWeight={700}>
          方案一：分离式固定配比（8 顶点核 + 24 像素核 · 32 Core × 30 Cycle 时空占用矩阵）
        </text>
        <text x={rightX + rightW - 24} y={92} textAnchor="end" fill={C.red} fontFamily={MONO} fontSize={19} fontWeight={700}>
          {`耗时 ${res.split.totalCycles} 拍 · 利用率 ${res.split.effectiveUtilPct}%`}
        </text>

        <text x={rightX + 24} y={118} fill={C.amber} fontFamily={MONO} fontSize={12.5} fontWeight={700}>
          {`V0–V7 (8 核): ${Math.min(splitC, res.split.vertexCycles)}/${res.split.vertexCycles} 拍 · ${splitDoneVertex}/${res.workload.vertexTasks}`}
        </text>
        <text x={rightX + 410} y={118} fill={C.blue} fontFamily={MONO} fontSize={12.5} fontWeight={700}>
          {`P0–P23 (24 核): ${Math.min(splitC, res.split.pixelCycles)}/${res.split.pixelCycles} 拍 · ${splitDonePixel}/${res.workload.pixelTasks}`}
        </text>
        <text x={rightX + rightW - 24} y={118} textAnchor="end" fill={C.red} fontFamily={MONO} fontSize={12.5} fontWeight={700}>
          {workloadId === 'geometry_heavy'
            ? `空转泡影：24 核 × ${Math.max(0, splitC - res.split.pixelCycles)} 拍 = ${24 * Math.max(0, splitC - res.split.pixelCycles)} 核拍闲置`
            : `空转泡影：8 核 × ${Math.max(0, splitC - res.split.vertexCycles)} 拍 = ${8 * Math.max(0, splitC - res.split.vertexCycles)} 核拍闲置`}
        </text>

        {(() => {
          const gx = rightX + 96;
          const gw = rightW - 122;
          const colW = gw / 30;
          const vTop = 132;
          const rowH = 5;
          const wallY = vTop + 8 * rowH + 4;
          const pTop = wallY + 6;
          const totalGridBottom = pTop + 24 * rowH;

          return (
            <g>
              {/* Left row group labels */}
              <text x={gx - 10} y={vTop + 26} textAnchor="end" fill={C.amber} fontFamily={MONO} fontSize={11.5} fontWeight={700}>
                8× V-CORE
              </text>
              <text x={gx - 10} y={wallY + 2} textAnchor="end" fill={C.red} fontFamily={MONO} fontSize={10} fontWeight={700}>
                物理隔离
              </text>
              <text x={gx - 10} y={pTop + 66} textAnchor="end" fill={C.blue} fontFamily={MONO} fontSize={11.5} fontWeight={700}>
                24× P-CORE
              </text>

              {/* 8 Vertex rows × 30 cycle cols */}
              {Array.from({length: SPLIT_VERTEX_UNITS}).map((_, r) =>
                Array.from({length: 30}).map((__, cIdx) => {
                  const t = cIdx + 1;
                  const busy = t <= splitC && t <= res.split.vertexCycles;
                  const idle = t <= splitC && t > res.split.vertexCycles && t <= res.split.totalCycles;
                  const fill = busy ? C.amber : idle ? C.redSoft : C.recessed;
                  return (
                    <rect
                      key={`sv-${r}-${cIdx}`}
                      x={gx + cIdx * colW}
                      y={vTop + r * rowH}
                      width={colW - 1.5}
                      height={rowH - 1}
                      rx={0}
                      fill={fill}
                      stroke={idle ? 'rgba(200, 50, 30, 0.35)' : undefined}
                      strokeWidth={idle ? 0.5 : 0}
                    />
                  );
                }),
              )}

              {/* Crisp red physical isolation wall */}
              <line x1={gx - 4} y1={wallY} x2={gx + gw} y2={wallY} stroke={C.red} strokeWidth={2.2} />

              {/* 24 Pixel rows × 30 cycle cols */}
              {Array.from({length: SPLIT_PIXEL_UNITS}).map((_, r) =>
                Array.from({length: 30}).map((__, cIdx) => {
                  const t = cIdx + 1;
                  const busy = t <= splitC && t <= res.split.pixelCycles;
                  const idle = t <= splitC && t > res.split.pixelCycles && t <= res.split.totalCycles;
                  const fill = busy ? C.blue : idle ? C.redSoft : C.recessed;
                  return (
                    <rect
                      key={`sp-${r}-${cIdx}`}
                      x={gx + cIdx * colW}
                      y={pTop + r * rowH}
                      width={colW - 1.5}
                      height={rowH - 1}
                      rx={0}
                      fill={fill}
                      stroke={idle ? 'rgba(200, 50, 30, 0.32)' : undefined}
                      strokeWidth={idle ? 0.5 : 0}
                    />
                  );
                }),
              )}

              {/* Idle bubble callout overlay when visible */}
              {workloadId === 'geometry_heavy' && splitC >= 12 && (
                <g>
                  <rect
                    x={gx + 4 * colW + 4}
                    y={pTop + 20}
                    width={Math.min(26, splitC - 4) * colW - 8}
                    height={80}
                    rx={0}
                    fill="rgba(250, 249, 246, 0.84)"
                    stroke={C.red}
                    strokeWidth={1.4}
                    strokeDasharray="4 3"
                  />
                  {splitC >= 14 && (
                    <text
                      x={gx + (4 + Math.min(26, splitC - 4) / 2) * colW}
                      y={pTop + 65}
                      textAnchor="middle"
                      fill={C.red}
                      fontFamily={MONO}
                      fontSize={14}
                      fontWeight={700}
                    >
                      {`IDLE BUBBLE · ${24 * Math.max(0, splitC - res.split.pixelCycles)} CORE-CYCLES WASTED`}
                    </text>
                  )}
                </g>
              )}

              {/* Cycle axis ticks 0..30 */}
              {[1, 5, 10, 15, 20, 25, 30].map((tick) => (
                <text
                  key={`st-${tick}`}
                  x={gx + (tick - 0.5) * colW}
                  y={totalGridBottom + 16}
                  textAnchor="middle"
                  fill={C.inkMuted}
                  fontFamily={MONO}
                  fontSize={11}
                  fontWeight={600}
                >
                  {`t=${tick}`}
                </text>
              ))}
            </g>
          );
        })()}

        <text x={rightX + 24} y={338} fill={C.red} fontFamily={SANS} fontSize={15.5} fontWeight={700}>
          {res.workload.splitLegacyNote}
        </text>
      </g>

      {/* RIGHT BOTTOM PANEL: 2D Spatiotemporal Occupancy Matrix (Unified: 32 Homogeneous Cores × 30 Cycles) */}
      <g opacity={uniActive ? 1 : 0.28}>
        <rect x={rightX} y={382} width={rightW} height={294} rx={0} fill={C.surface} stroke={uniActive ? C.green : C.hair} strokeWidth={1.5} />
        <rect x={rightX} y={382} width={6} height={294} rx={0} fill={C.green} />

        <text x={rightX + 24} y={414} fill={C.ink} fontFamily={SANS} fontSize={21} fontWeight={700}>
          方案二：统一架构（32 个通用核心 · 同刻度时空占用矩阵，无隔离墙）
        </text>
        <text x={rightX + rightW - 24} y={414} textAnchor="end" fill={C.green} fontFamily={MONO} fontSize={19} fontWeight={700}>
          {`耗时 ${res.unified.totalCycles} 拍 · 利用率 100% · 提速 ${res.speedup}×`}
        </text>

        <text x={rightX + 24} y={440} fill={C.green} fontFamily={MONO} fontSize={12.5} fontWeight={700}>
          {`动态分配：${res.unified.vertexUnitShare} 核处理顶点 + ${res.unified.pixelUnitShare} 核处理像素 · 完成 ${uniDone} / 320`}
        </text>

        {(() => {
          const gx = rightX + 96;
          const gw = rightW - 122;
          const colW = gw / 30;
          const uTop = 454;
          const rowH = 5.2;
          const uBottom = uTop + ISO_COMPUTE_UNITS * rowH;

          return (
            <g>
              <text x={gx - 10} y={uTop + 76} textAnchor="end" fill={C.green} fontFamily={MONO} fontSize={11.5} fontWeight={700}>
                32× UNIFIED
              </text>
              <text x={gx - 10} y={uTop + 94} textAnchor="end" fill={C.inkMuted} fontFamily={MONO} fontSize={10.5}>
                ZERO WALL
              </text>

              {Array.from({length: ISO_COMPUTE_UNITS}).map((_, r) =>
                Array.from({length: 30}).map((__, cIdx) => {
                  const t = cIdx + 1;
                  const busy = t <= uniC && t <= res.unified.totalCycles;
                  const isVertex = r < res.unified.vertexUnitShare;
                  const fill = busy ? (isVertex ? C.amber : C.blue) : t <= 10 ? C.recessed : '#EFECE5';
                  return (
                    <rect
                      key={`u-${r}-${cIdx}`}
                      x={gx + cIdx * colW}
                      y={uTop + r * rowH}
                      width={colW - 1.5}
                      height={rowH - 1}
                      rx={0}
                      fill={fill}
                    />
                  );
                }),
              )}

              {/* Exact t = 10 finish vertical hairline */}
              <line
                x1={gx + 10 * colW}
                y1={uTop - 6}
                x2={gx + 10 * colW}
                y2={uBottom + 6}
                stroke={C.green}
                strokeWidth={2.2}
              />
              <rect
                x={gx + 10.6 * colW}
                y={uTop + 44}
                width={Math.max(180, 18.8 * colW)}
                height={76}
                rx={0}
                fill={C.greenSoft}
                stroke={C.green}
                strokeWidth={1.4}
              />
              <text
                x={gx + 20 * colW}
                y={uTop + 78}
                textAnchor="middle"
                fill={C.green}
                fontFamily={MONO}
                fontSize={16}
                fontWeight={700}
              >
                {`t = 10 拍全部完工 · 节省 ${30 - res.unified.totalCycles} 拍`}
              </text>
              <text
                x={gx + 20 * colW}
                y={uTop + 102}
                textAnchor="middle"
                fill={C.ink}
                fontFamily={SANS}
                fontSize={13.5}
                fontWeight={600}
              >
                {`32 核 × 10 拍密实矩形 = 320 单位任务，零核心闲置`}
              </text>

              {[1, 5, 10, 15, 20, 25, 30].map((tick) => (
                <text
                  key={`ut-${tick}`}
                  x={gx + (tick - 0.5) * colW}
                  y={uBottom + 16}
                  textAnchor="middle"
                  fill={tick === 10 ? C.green : C.inkMuted}
                  fontFamily={MONO}
                  fontSize={11}
                  fontWeight={tick === 10 ? 700 : 600}
                >
                  {`t=${tick}`}
                </text>
              ))}
            </g>
          );
        })()}

        <text x={rightX + 24} y={662} fill={C.green} fontFamily={SANS} fontSize={15.5} fontWeight={700}>
          核心总数完全相同，拆除隔离墙后，芯片消除“部分核心过载、其余核心空转”的结构浪费。
        </text>
      </g>
    </svg>
  );
};

// ── Object ③: Visual Matrix Multiply Comparison (2003 Legacy GPGPU Hack vs 2006 Native CUDA + 2010 Pillars) ──
export const GpgpuToCudaMatrixView: React.FC<{
  width?: number;
  activeLane?: 'legacy' | 'cuda' | 'both';
  showMaturityPillars?: boolean;
}> = ({width = 1760, activeLane = 'both', showMaturityPillars = false}) => {
  const vbW = 1760;
  const vbH = showMaturityPillars ? 720 : 620;
  const padX = 24;

  const legOp = activeLane === 'legacy' || activeLane === 'both' ? 1 : 0.26;
  const cudaOp = activeLane === 'cuda' || activeLane === 'both' ? 1 : 0.26;

  // Color helper to show numbers disguised as RGB texture pixels
  const valToRgb = (v: number) => {
    const t = Math.min(1, v / 2.4);
    return `rgb(${Math.round(40 + 180 * t)}, ${Math.round(90 + 110 * (1 - t))}, ${Math.round(190 - 90 * t)})`;
  };

  return (
    <svg width={width} height={(width * vbH) / vbW} viewBox={`0 0 ${vbW} ${vbH}`}>
      {/* LANE 1: 2003 Legacy GPGPU Hack */}
      <g opacity={legOp}>
        <rect x={padX} y={16} width={vbW - padX * 2} height={244} rx={0} fill={C.surface} stroke={C.red} strokeWidth={1.6} />
        <rect x={padX} y={16} width={6} height={244} rx={0} fill={C.red} />
        <text x={padX + 24} y={50} fill={C.red} fontFamily={MONO} fontSize={14} fontWeight={700}>
          2003 — 2006 · 早期借壳图形接口（GPGPU）
        </text>
        <text x={padX + 370} y={50} fill={C.ink} fontFamily={SANS} fontSize={19} fontWeight={700}>
          硬件只认画图流程，科学矩阵必须伪装成图片才能借用像素核心计算
        </text>

        {/* Step 1: Real numeric 4x4 matrix */}
        <g transform={`translate(${padX + 24}, 72)`}>
          <text x={0} y={14} fill={C.inkSec} fontFamily={SANS} fontSize={14} fontWeight={700}>
            ① 原始浮点矩阵 A, B
          </text>
          <rect x={0} y={24} width={172} height={116} rx={0} fill={C.recessed} stroke={C.hairStrong} strokeWidth={1} />
          {MAT_A.map((row, r) =>
            row.map((val, c) => (
              <text
                key={`${r}-${c}`}
                x={22 + c * 42}
                y={50 + r * 26}
                textAnchor="middle"
                fill={C.ink}
                fontFamily={MONO}
                fontSize={13}
                fontWeight={600}
              >
                {val.toFixed(1)}
              </text>
            )),
          )}
          <text x={0} y={160} fill={C.inkMuted} fontFamily={SANS} fontSize={13}>
            普通科学计算数组
          </text>
        </g>

        <text x={padX + 226} y={160} textAnchor="middle" fill={C.red} fontFamily={MONO} fontSize={22} fontWeight={700}>
          →
        </text>

        {/* Step 2: Disguised as RGBA texture image */}
        <g transform={`translate(${padX + 256}, 72)`}>
          <text x={0} y={14} fill={C.red} fontFamily={SANS} fontSize={14} fontWeight={700}>
            ② 强行编码成图像纹理
          </text>
          <rect x={0} y={24} width={172} height={116} rx={0} fill="#11151C" stroke={C.red} strokeWidth={1.2} />
          {MAT_A.map((row, r) =>
            row.map((val, c) => (
              <rect
                key={`${r}-${c}`}
                x={10 + c * 39}
                y={32 + r * 25}
                width={35}
                height={21}
                rx={0}
                fill={valToRgb(val)}
              />
            )),
          )}
          <text x={0} y={160} fill={C.red} fontFamily={SANS} fontSize={13} fontWeight={600}>
            数字伪装为像素颜色通道
          </text>
        </g>

        <text x={padX + 458} y={160} textAnchor="middle" fill={C.red} fontFamily={MONO} fontSize={22} fontWeight={700}>
          →
        </text>

        {/* Step 3: Draw full-screen 2-triangle rectangle */}
        <g transform={`translate(${padX + 488}, 72)`}>
          <text x={0} y={14} fill={C.red} fontFamily={SANS} fontSize={14} fontWeight={700}>
            ③ 绘制全屏矩形触发像素计算
          </text>
          <rect x={0} y={24} width={220} height={116} rx={0} fill="#11151C" stroke={C.red} strokeWidth={1.2} />
          <polygon points="14,34 206,34 14,130" fill="rgba(24,71,184,0.34)" stroke="#60A5FA" strokeWidth={1.3} />
          <polygon points="206,34 206,130 14,130" fill="rgba(29,94,122,0.34)" stroke="#60A5FA" strokeWidth={1.3} />
          <text x={110} y={88} textAnchor="middle" fill="#FAF9F6" fontFamily={MONO} fontSize={12} fontWeight={700}>
            2 Triangles = Full Grid
          </text>
          <text x={0} y={160} fill={C.red} fontFamily={SANS} fontSize={13} fontWeight={600}>
            借光栅化强行遍历每个元素
          </text>
        </g>

        <text x={padX + 738} y={160} textAnchor="middle" fill={C.red} fontFamily={MONO} fontSize={22} fontWeight={700}>
          →
        </text>

        {/* Step 4: Read back + Hardware limitations box */}
        <g transform={`translate(${padX + 768}, 72)`}>
          <text x={0} y={14} fill={C.red} fontFamily={SANS} fontSize={14} fontWeight={700}>
            ④ 从图像缓冲拷回并还原数字
          </text>
          <rect x={0} y={24} width={240} height={116} rx={0} fill={C.recessed} stroke={C.hairStrong} strokeWidth={1} />
          {MAT_C.map((row, r) =>
            row.map((val, c) => (
              <text
                key={`${r}-${c}`}
                x={32 + c * 58}
                y={50 + r * 26}
                textAnchor="middle"
                fill={C.ink}
                fontFamily={MONO}
                fontSize={12.5}
                fontWeight={600}
              >
                {val.toFixed(1)}
              </text>
            )),
          )}
          <text x={0} y={160} fill={C.inkMuted} fontFamily={SANS} fontSize={13}>
            结果矩阵 C 需再次解码
          </text>
        </g>

        {/* Bottleneck summary box on right */}
        <g transform={`translate(${padX + 1044}, 72)`}>
          <rect x={0} y={24} width={640} height={116} rx={0} fill={C.redSoft} stroke={C.red} strokeWidth={1.3} />
          <text x={18} y={54} fill={C.red} fontFamily={SANS} fontSize={16} fontWeight={700}>
            早期借壳方式的三重局限（Fermi 白皮书原文总结）：
          </text>
          <text x={18} y={82} fill={C.ink} fontFamily={SANS} fontSize={14.5} fontWeight={500}>
            • 开发者必须精通图形接口，把数学问题改写成贴图与画图代码
          </text>
          <text x={18} y={106} fill={C.ink} fontFamily={SANS} fontSize={14.5} fontWeight={500}>
            • 硬件不支持按任意内存地址自由读写，很多通用算法无法实现
          </text>
          <text x={18} y={130} fill={C.ink} fontFamily={SANS} fontSize={14.5} fontWeight={500}>
            • 缺乏高精度双精度小数计算，且顶点核心在计算时全部闲置
          </text>
        </g>
      </g>

      {/* LANE 2: 2006 Native Unified GPU + CUDA */}
      <g opacity={cudaOp}>
        <rect x={padX} y={282} width={vbW - padX * 2} height={240} rx={0} fill={C.surface} stroke={C.green} strokeWidth={1.8} />
        <rect x={padX} y={282} width={6} height={240} rx={0} fill={C.green} />
        <text x={padX + 24} y={316} fill={C.green} fontFamily={MONO} fontSize={14} fontWeight={700}>
          2006 起 · 统一架构 + CUDA 原生通用计算（GeForce 8800 / Tesla）
        </text>
        <text x={padX + 556} y={316} fill={C.ink} fontFamily={SANS} fontSize={19} fontWeight={700}>
          拆除硬件隔离墙，用标准 C 语言直接操作显存数组并驱动全部通用核心
        </text>

        {/* Step 1: Linear memory arrays */}
        <g transform={`translate(${padX + 24}, 338)`}>
          <text x={0} y={14} fill={C.green} fontFamily={SANS} fontSize={14} fontWeight={700}>
            ① 直接传入线性显存数组
          </text>
          <rect x={0} y={24} width={250} height={116} rx={0} fill={C.greenSoft} stroke={C.green} strokeWidth={1.2} />
          <text x={16} y={56} fill={C.ink} fontFamily={MONO} fontSize={14} fontWeight={700}>
            float *A, *B, *C;
          </text>
          <text x={16} y={84} fill={C.inkSec} fontFamily={SANS} fontSize={14}>
            直接按普通数组排布在显存中
          </text>
          <text x={16} y={110} fill={C.green} fontFamily={SANS} fontSize={14} fontWeight={700}>
            无需伪装为图像与三角形
          </text>
        </g>

        <text x={padX + 304} y={422} textAnchor="middle" fill={C.green} fontFamily={MONO} fontSize={22} fontWeight={700}>
          →
        </text>

        {/* Step 2: Clean CUDA C kernel */}
        <g transform={`translate(${padX + 334}, 338)`}>
          <text x={0} y={14} fill={C.green} fontFamily={SANS} fontSize={14} fontWeight={700}>
            ② 编写原生 CUDA C 并行函数
          </text>
          <rect x={0} y={24} width={380} height={116} rx={0} fill="#11151C" stroke={C.green} strokeWidth={1.3} />
          <text x={16} y={54} fill="#93C5FD" fontFamily={MONO} fontSize={13.5} fontWeight={600}>
            {'__global__ void matmul(A, B, C) {'}
          </text>
          <text x={28} y={80} fill="#E2E8F0" fontFamily={MONO} fontSize={13.5}>
            {'  for (int k=0; k<N; k++)'}
          </text>
          <text x={28} y={104} fill="#86EFAC" fontFamily={MONO} fontSize={13.5} fontWeight={600}>
            {'    sum += A[r*N+k] * B[k*N+c];'}
          </text>
          <text x={16} y={128} fill="#93C5FD" fontFamily={MONO} fontSize={13.5}>
            {'  C[r*N+c] = sum; }'}
          </text>
        </g>

        <text x={padX + 744} y={422} textAnchor="middle" fill={C.green} fontFamily={MONO} fontSize={22} fontWeight={700}>
          →
        </text>

        {/* Step 3: 100% Unified Compute Array */}
        <g transform={`translate(${padX + 774}, 338)`}>
          <text x={0} y={14} fill={C.green} fontFamily={SANS} fontSize={14} fontWeight={700}>
            ③ 全部统一通用核心 100% 满载执行
          </text>
          <rect x={0} y={24} width={480} height={116} rx={0} fill={C.greenSoft} stroke={C.green} strokeWidth={1.3} />
          {Array.from({length: 32}).map((_, i) => {
            const r = Math.floor(i / 16);
            const c = i % 16;
            return (
              <rect
                key={i}
                x={14 + c * 28.5}
                y={38 + r * 36}
                width={23}
                height={28}
                rx={0}
                fill={C.green}
              />
            );
          })}
          <text x={14} y={128} fill={C.green} fontFamily={SANS} fontSize={13.5} fontWeight={700}>
            支持任意内存地址随机读写 · 全部核心参与数值计算（利用率 100%）
          </text>
        </g>

        <text x={padX + 1284} y={422} textAnchor="middle" fill={C.green} fontFamily={MONO} fontSize={22} fontWeight={700}>
          →
        </text>

        {/* Step 4: Direct array output */}
        <g transform={`translate(${padX + 1314}, 338)`}>
          <text x={0} y={14} fill={C.green} fontFamily={SANS} fontSize={14} fontWeight={700}>
            ④ 直接写回结果数组 C
          </text>
          <rect x={0} y={24} width={370} height={116} rx={0} fill={C.recessed} stroke={C.green} strokeWidth={1.2} />
          {MAT_C.map((row, r) =>
            row.map((val, c) => (
              <text
                key={`${r}-${c}`}
                x={52 + c * 88}
                y={50 + r * 26}
                textAnchor="middle"
                fill={C.ink}
                fontFamily={MONO}
                fontSize={13.5}
                fontWeight={700}
              >
                {val.toFixed(2)}
              </text>
            )),
          )}
        </g>
      </g>

      {/* Optional 2010 Computing GPU Maturity Pillars (Fermi Whitepaper p.4-5) */}
      {showMaturityPillars && (
        <g>
          <text x={padX} y={554} fill={C.blue} fontFamily={MONO} fontSize={14} fontWeight={700} letterSpacing="0.06em">
            2010 · FERMI ARCHITECTURE — 现代通用计算 GPU 补齐的三项核心能力
          </text>
          {FERMI_MATURITY_PILLARS.map((p, i) => {
            const colW = (vbW - padX * 2 - 36) / 3;
            const cx = padX + i * (colW + 18);
            return (
              <g key={p.idx}>
                <rect x={cx} y={568} width={colW} height={138} rx={0} fill={C.surface} stroke={C.blue} strokeWidth={1.4} />
                <rect x={cx} y={568} width={colW} height={4} rx={0} fill={C.blue} />
                <text x={cx + 18} y={598} fill={C.blue} fontFamily={MONO} fontSize={14} fontWeight={700}>
                  {p.idx}
                </text>
                <text x={cx + 48} y={598} fill={C.ink} fontFamily={SANS} fontSize={19} fontWeight={700}>
                  {p.title}
                </text>
                <text x={cx + 18} y={632} fill={C.inkSec} fontFamily={SANS} fontSize={14}>
                  {`需求：${p.motivation}`}
                </text>
                <text x={cx + 18} y={664} fill={C.blue} fontFamily={SANS} fontSize={14.5} fontWeight={700}>
                  {`改进：${p.solution}`}
                </text>
              </g>
            );
          })}
        </g>
      )}
    </svg>
  );
};

// ── Object ④: Visual Comparison of Scalar General Core vs Dedicated AI Matrix Unit (Tensor Core) ──
export const MatrixAccelCompareView: React.FC<{
  width?: number;
  highlightStep?: number; // 0..3 animated step
  focusMode?: 'both' | 'scalar' | 'tensor';
}> = ({width = 940, highlightStep = 0, focusMode = 'both'}) => {
  const vbW = 940;
  const vbH = 770;
  const step = Math.abs(Math.floor(highlightStep)) % 4;

  const scalarOp = focusMode === 'both' || focusMode === 'scalar' ? 1 : 0.35;
  const tensorOp = focusMode === 'both' || focusMode === 'tensor' ? 1 : 0.35;

  const drawSmallMat = (
    ox: number,
    oy: number,
    title: string,
    data: readonly (readonly number[])[],
    highlightFn: (r: number, c: number) => 'none' | 'active' | 'accent',
  ) => {
    const cw = 42;
    const ch = 30;
    return (
      <g transform={`translate(${ox}, ${oy})`}>
        <text x={0} y={-8} fill={C.inkSec} fontFamily={MONO} fontSize={13} fontWeight={700}>
          {title}
        </text>
        {data.map((row, r) =>
          row.map((val, c) => {
            const st = highlightFn(r, c);
            const fill = st === 'accent' ? C.green : st === 'active' ? C.blue : C.recessed;
            const textColor = st === 'none' ? C.ink : '#FAF9F6';
            return (
              <g key={`${r}-${c}`}>
                <rect x={c * cw} y={r * ch} width={cw - 2} height={ch - 2} rx={0} fill={fill} stroke={C.hair} strokeWidth={1} />
                <text
                  x={c * cw + (cw - 2) / 2}
                  y={r * ch + 19}
                  textAnchor="middle"
                  fill={textColor}
                  fontFamily={MONO}
                  fontSize={12}
                  fontWeight={st === 'none' ? 500 : 700}
                >
                  {val.toFixed(1)}
                </text>
              </g>
            );
          }),
        )}
      </g>
    );
  };

  return (
    <svg width={width} height={(width * vbH) / vbW} viewBox={`0 0 ${vbW} ${vbH}`}>
      {/* TOP PANEL: Scalar General Core */}
      <g opacity={scalarOp}>
        <rect x={0} y={0} width={vbW} height={294} rx={0} fill={C.surface} stroke={C.hairStrong} strokeWidth={1.4} />
        <rect x={0} y={0} width={vbW} height={4} rx={0} fill={C.blue} />
        <text x={22} y={36} fill={C.blue} fontFamily={MONO} fontSize={13.5} fontWeight={700}>
          GENERAL-PURPOSE SCALAR CORE · 通用并行核心
        </text>
        <text x={22} y={64} fill={C.ink} fontFamily={SANS} fontSize={20} fontWeight={700}>
          逐个标量乘加：支持任意条件分支与复杂程序逻辑
        </text>

        {drawSmallMat(24, 108, '输入矩阵 A', MAT_A, (r, c) => (r === 0 && c === step ? 'active' : 'none'))}
        <text x={212} y={175} textAnchor="middle" fill={C.inkSec} fontFamily={MONO} fontSize={22} fontWeight={700}>
          ×
        </text>
        {drawSmallMat(236, 108, '输入矩阵 B', MAT_B, (r, c) => (r === step && c === 0 ? 'active' : 'none'))}
        <text x={424} y={175} textAnchor="middle" fill={C.inkSec} fontFamily={MONO} fontSize={22} fontWeight={700}>
          →
        </text>

        {/* Single FMA box */}
        <g transform="translate(450, 114)">
          <rect x={0} y={0} width={220} height={106} rx={0} fill={C.blueSoft} stroke={C.blue} strokeWidth={1.6} />
          <text x={110} y={34} textAnchor="middle" fill={C.blue} fontFamily={MONO} fontSize={14} fontWeight={700}>
            单条乘加指令 (FMA)
          </text>
          <text x={110} y={64} textAnchor="middle" fill={C.ink} fontFamily={MONO} fontSize={15} fontWeight={700}>
            {`${MAT_A[0][step].toFixed(1)} × ${MAT_B[step][0].toFixed(1)} + acc`}
          </text>
          <text x={110} y={90} textAnchor="middle" fill={C.inkSec} fontFamily={SANS} fontSize={13}>
            每拍完成 1 次标量乘加
          </text>
        </g>

        <text x={696} y={175} textAnchor="middle" fill={C.inkSec} fontFamily={MONO} fontSize={22} fontWeight={700}>
          →
        </text>
        {drawSmallMat(720, 108, '逐格累加 C[0][0]', MAT_C, (r, c) => (r === 0 && c === 0 ? 'active' : 'none'))}

        <text x={24} y={272} fill={C.inkSec} fontFamily={SANS} fontSize={14.5} fontWeight={600}>
          通用性最强，可执行物理计算、图形着色、数据库查询与控制逻辑；计算超大矩阵时指令开销偏高。
        </text>
      </g>

      {/* BOTTOM PANEL: Dedicated Tensor Core Matrix Accelerator */}
      <g opacity={tensorOp}>
        <rect x={0} y={316} width={vbW} height={328} rx={0} fill={C.surface} stroke={C.green} strokeWidth={1.8} />
        <rect x={0} y={316} width={vbW} height={4} rx={0} fill={C.green} />
        <text x={22} y={352} fill={C.green} fontFamily={MONO} fontSize={13.5} fontWeight={700}>
          DEDICATED MATRIX ACCELERATOR · 专用 AI 矩阵单元（Tensor Core）
        </text>
        <text x={22} y={380} fill={C.ink} fontFamily={SANS} fontSize={20} fontWeight={700}>
          整块矩阵乘加：单条指令同步完成 4×4 矩阵块运算
        </text>

        {drawSmallMat(24, 426, '4×4 矩阵块 A', MAT_A, () => 'accent')}
        <text x={212} y={492} textAnchor="middle" fill={C.green} fontFamily={MONO} fontSize={22} fontWeight={700}>
          ×
        </text>
        {drawSmallMat(236, 426, '4×4 矩阵块 B', MAT_B, () => 'accent')}
        <text x={424} y={492} textAnchor="middle" fill={C.green} fontFamily={MONO} fontSize={22} fontWeight={700}>
          ⇒
        </text>

        {/* Matrix Array Hardware Box */}
        <g transform="translate(450, 420)">
          <rect x={0} y={0} width={220} height={132} rx={0} fill={C.greenSoft} stroke={C.green} strokeWidth={1.8} />
          <text x={110} y={26} textAnchor="middle" fill={C.green} fontFamily={MONO} fontSize={13.5} fontWeight={700}>
            矩阵乘加阵列
          </text>
          {/* 4x4 hardware MAC grid */}
          {Array.from({length: 4}).map((_, r) =>
            Array.from({length: 4}).map((__, c) => (
              <rect
                key={`${r}-${c}`}
                x={38 + c * 38}
                y={38 + r * 20}
                width={32}
                height={15}
                rx={0}
                fill={C.green}
                opacity={0.72 + 0.28 * ((r + c + step) % 2)}
              />
            )),
          )}
          <text x={110} y={124} textAnchor="middle" fill={C.ink} fontFamily={MONO} fontSize={12} fontWeight={700}>
            D = A × B + C（整块输出）
          </text>
        </g>

        <text x={696} y={492} textAnchor="middle" fill={C.green} fontFamily={MONO} fontSize={22} fontWeight={700}>
          ⇒
        </text>
        {drawSmallMat(720, 426, '整块输出矩阵 C', MAT_C, () => 'accent')}

        <text x={24} y={596} fill={C.green} fontFamily={SANS} fontSize={15} fontWeight={700}>
          神经网络推理与训练绝大部分算力消耗在密集矩阵乘法上：硬件直接支持整块乘加，能效提升一个数量级。
        </text>
        <text x={24} y={624} fill={C.inkSec} fontFamily={SANS} fontSize={14}>
          同理，图形渲染中的纹理滤波与光线求交也因运算高度规整，在单块 SM 底部保留了专用电路。
        </text>
      </g>

      {/* Bottom Engineering Design Principle Bar */}
      <rect x={0} y={664} width={vbW} height={104} rx={0} fill={C.ink} />
      <rect x={0} y={664} width={6} height={104} rx={0} fill={C.green} />
      <text x={26} y={702} fill="#86EFAC" fontFamily={MONO} fontSize={13.5} fontWeight={700} letterSpacing="0.06em">
        MODERN GPU ARCHITECTURE PRINCIPLE · 现代 GPU 软硬件分工原则
      </text>
      <text x={26} y={740} fill="#FAF9F6" fontFamily={SANS} fontSize={20} fontWeight={700}>
        灵活多变的程序逻辑交给通用并行核心，高度规整且高频重复的矩阵与图形运算交给专用加速电路。
      </text>
    </svg>
  );
};

// ── Object ⑤: Mobile Integrated SoC GPU Architecture Diagram (Paired with AD102 & H100 Real Figures) ──
export const MobileSocLayoutView: React.FC<{
  width?: number;
  height?: number;
}> = ({width = 560, height = 430}) => {
  const vbW = 560;
  const vbH = 430;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${vbW} ${vbH}`}>
      <rect x={0} y={0} width={vbW} height={vbH} rx={0} fill={C.surface} stroke={C.hairStrong} strokeWidth={1.4} />
      <rect x={0} y={0} width={vbW} height={4} rx={0} fill={C.teal} />

      <text x={18} y={32} fill={C.teal} fontFamily={MONO} fontSize={13} fontWeight={700}>
        FIG. 05 · 移动端集成 SoC GPU 架构示意（ARM MALI 模式）
      </text>

      {/* Single SoC Silicon Package */}
      <rect x={18} y={48} width={vbW - 36} height={246} rx={0} fill={C.recessed} stroke={C.ink} strokeWidth={1.5} strokeDasharray="6 4" />
      <text x={32} y={72} fill={C.inkSec} fontFamily={MONO} fontSize={12.5} fontWeight={700}>
        单一手机 SoC 芯片封装（无独立显卡插槽）
      </text>

      {/* CPU Cluster */}
      <rect x={34} y={88} width={170} height={116} rx={0} fill={C.surface} stroke={C.inkSec} strokeWidth={1.4} />
      <text x={119} y={128} textAnchor="middle" fill={C.ink} fontFamily={SANS} fontSize={18} fontWeight={700}>
        CPU 核心群
      </text>
      <text x={119} y={156} textAnchor="middle" fill={C.inkSec} fontFamily={SANS} fontSize={13}>
        系统控制与串行逻辑
      </text>
      <text x={119} y={180} textAnchor="middle" fill={C.inkMuted} fontFamily={MONO} fontSize={12}>
        同芯片集成
      </text>

      {/* Mobile GPU Block */}
      <rect x={224} y={88} width={302} height={116} rx={0} fill={C.tealSoft} stroke={C.teal} strokeWidth={1.6} />
      <text x={375} y={118} textAnchor="middle" fill={C.teal} fontFamily={SANS} fontSize={18} fontWeight={700}>
        移动端集成 GPU
      </text>
      <rect x={240} y={132} width={130} height={56} rx={0} fill={C.surface} stroke={C.green} strokeWidth={1.2} />
      <text x={305} y={157} textAnchor="middle" fill={C.green} fontFamily={SANS} fontSize={13.5} fontWeight={700}>
        统一着色核心
      </text>
      <text x={305} y={177} textAnchor="middle" fill={C.inkSec} fontFamily={SANS} fontSize={12}>
        精简通用阵列
      </text>
      <rect x={382} y={132} width={130} height={56} rx={0} fill={C.surface} stroke={C.teal} strokeWidth={1.2} />
      <text x={447} y={157} textAnchor="middle" fill={C.teal} fontFamily={SANS} fontSize={13.5} fontWeight={700}>
        片上分块缓冲
      </text>
      <text x={447} y={177} textAnchor="middle" fill={C.inkSec} fontFamily={SANS} fontSize={12}>
        切小块算完再写回
      </text>

      {/* On-chip System Bus */}
      <rect x={34} y={222} width={492} height={52} rx={0} fill={C.blueSoft} stroke={C.blue} strokeWidth={1.4} />
      <text x={280} y={254} textAnchor="middle" fill={C.blue} fontFamily={SANS} fontSize={16} fontWeight={700}>
        高速片上系统总线（替代桌面独立 PCIe 插槽）
      </text>

      {/* Connectors */}
      <line x1={119} y1={204} x2={119} y2={222} stroke={C.blue} strokeWidth={2.5} />
      <line x1={375} y1={204} x2={375} y2={222} stroke={C.blue} strokeWidth={2.5} />
      <line x1={280} y1={274} x2={280} y2={316} stroke={C.blue} strokeWidth={3} />

      {/* Shared System Memory */}
      <rect x={34} y={316} width={492} height={64} rx={0} fill={C.ink} />
      <text x={280} y={346} textAnchor="middle" fill="#FAF9F6" fontFamily={SANS} fontSize={17} fontWeight={700}>
        共享系统低功耗内存（LPDDR）
      </text>
      <text x={280} y={369} textAnchor="middle" fill="#CBD5E1" fontFamily={SANS} fontSize={13}>
        CPU 与 GPU 直接共用同一份内存空间，省去独立显存与总线拷贝功耗
      </text>

      <text x={18} y={412} fill={C.inkMuted} fontFamily={SANS} fontSize={12.5}>
        参考：Arm GPU Training Series (Module 1: Mobile GPU Architecture)
      </text>
    </svg>
  );
};

// ── Object ⑥: Quantitative Architectural Block & Spec Matrix Across 3 GPU Form Factors (No Repeated Chip Floorplans) ──
export const ThreeFormFactorsMatrixView: React.FC<{
  width?: number;
  activePlat?: -1 | 0 | 1 | 2;
}> = ({width = 1808, activePlat = -1}) => {
  const vbW = 1808;
  const vbH = 656;
  const gap = 24;
  const colW = (vbW - gap * 2) / 3;
  const op = (idx: number) => (activePlat === -1 || activePlat === idx ? 1 : 0.34);

  const specs: {
    idx: number;
    code: string;
    name: string;
    accent: string;
    soft: string;
    busLabel: string;
    memSpec: string;
    computeSpec: string;
    gfxSpec: string;
    summary1: string;
    summary2: string;
    blocks: {title: string; sub: string; fill: string; stroke: string; textCol: string}[];
  }[] = [
    {
      idx: 0,
      code: '01 // DESKTOP GRAPHICS GPU',
      name: '桌面全功能 GPU（AD102 架构模式）',
      accent: C.blue,
      soft: C.blueSoft,
      busLabel: '主板 PCIe 4.0 ×16 插槽（外接）',
      memSpec: 'GDDR6X 384-bit · 1,008 GB/s',
      computeSpec: '12 GPC / 144 SM · FP32 + Tensor',
      gfxSpec: '完整保留光栅 / 纹理 / RT Core / 显示输出',
      summary1: '兼顾 3D 实时渲染与本地并行计算，完整保留',
      summary2: '显示输出与独立高带宽 GDDR6X 显存接口。',
      blocks: [
        {title: 'PCIe 主机接口 + GigaThread 全局调度', sub: '连接主板 CPU 与显存', fill: C.blueSoft, stroke: C.blue, textCol: C.blue},
        {title: '144 × 流式多处理器 SM（FP32 + Tensor）', sub: '通用计算与着色主力阵列', fill: C.greenSoft, stroke: C.green, textCol: C.green},
        {title: '光栅化 + RT 光线追踪 + 显示输出引擎', sub: '完整保留实时图形硬件管线', fill: C.amberSoft, stroke: C.amber, textCol: C.amber},
        {title: '共享 L2 Cache (72 MB) + GDDR6X', sub: '1,008 GB/s 独立高频显存', fill: C.ink, stroke: C.ink, textCol: '#FAF9F6'},
      ],
    },
    {
      idx: 1,
      code: '02 // DATACENTER COMPUTE GPU',
      name: '数据中心计算 GPU（H100 架构模式）',
      accent: C.green,
      soft: C.greenSoft,
      busLabel: '900 GB/s NVLink + PCIe Gen5',
      memSpec: 'HBM3 5120-bit 堆叠显存 · 3,350 GB/s',
      computeSpec: '高密度 Tensor Core + 64-bit FP64',
      gfxSpec: '裁减显示输出与光线追踪，专注算力面积',
      summary1: '面向 AI 大模型训练与科学计算，裁减图形显示',
      summary2: '部件，全力堆叠矩阵算力与 HBM3 显存带宽。',
      blocks: [
        {title: 'NVLink 互连 + 集群同步调度引擎', sub: '多卡直连高速张量通信', fill: C.blueSoft, stroke: C.blue, textCol: C.blue},
        {title: 'Tensor Core + 完整 FP64 计算阵列', sub: '整块矩阵乘加与双精度主力', fill: C.green, stroke: C.green, textCol: '#FAF9F6'},
        {title: '【已裁减】显示接口 / 实时光栅 / RT', sub: '释放芯片面积与 TDP 功耗预算', fill: C.redSoft, stroke: C.red, textCol: C.red},
        {title: '共享 L2 (50 MB) + HBM3 硅中介层堆叠', sub: '3,350 GB/s 超高带宽显存', fill: C.ink, stroke: C.ink, textCol: '#FAF9F6'},
      ],
    },
    {
      idx: 2,
      code: '03 // MOBILE INTEGRATED SOC GPU',
      name: '移动端集成 GPU（手机 SoC 模式）',
      accent: C.teal,
      soft: C.tealSoft,
      busLabel: '片上一致性总线（无 PCIe 插槽）',
      memSpec: '与 CPU 共享系统内存 LPDDR5/5X',
      computeSpec: '精简统一着色器阵列（低功耗预算）',
      gfxSpec: '片上 Tile Buffer SRAM 分块渲染',
      summary1: '受限于电池续航与热封装，将画面分块留在',
      summary2: '片上缓存算完再写回共享 LPDDR 系统内存。',
      blocks: [
        {title: '同硅片集成 CPU 核 + 系统控制', sub: '共享单颗 SoC 封装无独立显卡', fill: C.recessed, stroke: C.inkSec, textCol: C.ink},
        {title: '紧凑统一着色器核阵列', sub: '3–10W 极低功耗约束设计', fill: C.tealSoft, stroke: C.teal, textCol: C.teal},
        {title: '片上 Tile Buffer（分块缓冲 SRAM）', sub: '小块渲染全部片内命中减少访存', fill: C.amberSoft, stroke: C.amber, textCol: C.amber},
        {title: '统一物理系统内存（LPDDR 共享）', sub: '零跨插槽独立拷贝功耗开销', fill: C.ink, stroke: C.ink, textCol: '#FAF9F6'},
      ],
    },
  ];

  return (
    <svg width={width} height={(width * vbH) / vbW} viewBox={`0 0 ${vbW} ${vbH}`}>
      {specs.map((item, colIdx) => {
        const cx = colIdx * (colW + gap);
        const isFocus = activePlat === item.idx;
        return (
          <g key={item.code} opacity={op(item.idx)}>
            <rect
              x={cx}
              y={0}
              width={colW}
              height={vbH}
              rx={0}
              fill={C.surface}
              stroke={isFocus ? item.accent : C.hairStrong}
              strokeWidth={isFocus ? 2 : 1.2}
            />
            <rect x={cx} y={0} width={colW} height={5} rx={0} fill={item.accent} />

            <text x={cx + 22} y={34} fill={item.accent} fontFamily={MONO} fontSize={13} fontWeight={700}>
              {item.code}
            </text>
            <text x={cx + 22} y={64} fill={C.ink} fontFamily={SANS} fontSize={21} fontWeight={700}>
              {item.name}
            </text>

            {/* 4 stacked architectural silicon blocks */}
            {item.blocks.map((blk, bIdx) => {
              const by = 84 + bIdx * 82;
              return (
                <g key={blk.title}>
                  <rect
                    x={cx + 22}
                    y={by}
                    width={colW - 44}
                    height={68}
                    rx={0}
                    fill={blk.fill}
                    stroke={blk.stroke}
                    strokeWidth={1.4}
                  />
                  <text x={cx + 38} y={by + 28} fill={blk.textCol} fontFamily={SANS} fontSize={15.5} fontWeight={700}>
                    {blk.title}
                  </text>
                  <text
                    x={cx + 38}
                    y={by + 51}
                    fill={blk.textCol === '#FAF9F6' ? '#E2E8F0' : C.inkSec}
                    fontFamily={SANS}
                    fontSize={13}
                    fontWeight={500}
                  >
                    {blk.sub}
                  </text>
                  {bIdx < item.blocks.length - 1 && (
                    <line
                      x1={cx + colW / 2}
                      y1={by + 68}
                      x2={cx + colW / 2}
                      y2={by + 82}
                      stroke={item.accent}
                      strokeWidth={2}
                    />
                  )}
                </g>
              );
            })}

            {/* Quantitative engineering spec table */}
            <line x1={cx + 22} y1={422} x2={cx + colW - 22} y2={422} stroke={C.hairStrong} strokeWidth={1.2} />
            {[
              ['互连总线', item.busLabel],
              ['显存接口', item.memSpec],
              ['核心侧重', item.computeSpec],
              ['图形硬件', item.gfxSpec],
            ].map(([k, v], rIdx) => {
              const ry = 448 + rIdx * 34;
              return (
                <g key={k}>
                  <text x={cx + 22} y={ry} fill={C.inkMuted} fontFamily={MONO} fontSize={13} fontWeight={700}>
                    {k}
                  </text>
                  <text x={cx + 106} y={ry} fill={C.ink} fontFamily={SANS} fontSize={14} fontWeight={700}>
                    {v}
                  </text>
                </g>
              );
            })}

            <rect x={cx + 22} y={580} width={colW - 44} height={58} rx={0} fill={item.soft} stroke={item.accent} strokeWidth={1.1} />
            <text x={cx + 34} y={604} fill={item.accent} fontFamily={SANS} fontSize={14} fontWeight={700}>
              {item.summary1}
            </text>
            <text x={cx + 34} y={626} fill={C.ink} fontFamily={SANS} fontSize={13.5} fontWeight={500}>
              {item.summary2}
            </text>
          </g>
        );
      })}
    </svg>
  );
};
