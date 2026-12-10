// Episode 02 Deterministic Model & Visual Simulation Engine
// Self-contained (zero relative TS imports) for dual compatibility with `tsc --noEmit` and Node 24 `node --test`.

// ── 1. Real 3D Geometry, Perspective Projection, Rasterization & Shading Simulation ──
export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface ProjectedTri {
  id: number;
  verts2d: [{x: number; y: number}, {x: number; y: number}, {x: number; y: number}];
  verts3d: [Vec3, Vec3, Vec3];
  normal: Vec3;
  centerZ: number;
  diffuse: number;
  specular: number;
  fresnel: number;
}

export interface RasterPixel {
  gx: number;
  gy: number;
  triId: number;
  color: string;
  shade: number;
}

export type ShaderVisualMode = 'fixed' | 'programmable';

// Canonical regular icosahedron (12 vertices, 20 triangular faces) normalized to unit sphere
const PHI = (1 + Math.sqrt(5)) / 2;
const NORM_LEN = Math.hypot(1, PHI);

export const ICO_VERTICES: readonly Vec3[] = [
  [-1, PHI, 0],
  [1, PHI, 0],
  [-1, -PHI, 0],
  [1, -PHI, 0],
  [0, -1, PHI],
  [0, 1, PHI],
  [0, -1, -PHI],
  [0, 1, -PHI],
  [PHI, 0, -1],
  [PHI, 0, 1],
  [-PHI, 0, -1],
  [-PHI, 0, 1],
].map(([x, y, z]) => ({x: x / NORM_LEN, y: y / NORM_LEN, z: z / NORM_LEN}));

export const ICO_FACES: readonly [number, number, number][] = [
  [0, 11, 5],
  [0, 5, 1],
  [0, 1, 7],
  [0, 7, 10],
  [0, 10, 11],
  [1, 5, 9],
  [5, 11, 4],
  [11, 10, 2],
  [10, 7, 6],
  [7, 1, 8],
  [3, 9, 4],
  [3, 4, 2],
  [3, 2, 6],
  [3, 6, 8],
  [3, 8, 9],
  [4, 9, 5],
  [2, 4, 11],
  [6, 2, 10],
  [8, 6, 7],
  [9, 8, 1],
];

function sub3(a: Vec3, b: Vec3): Vec3 {
  return {x: a.x - b.x, y: a.y - b.y, z: a.z - b.z};
}

function cross3(a: Vec3, b: Vec3): Vec3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

function dot3(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function norm3(v: Vec3): Vec3 {
  const len = Math.hypot(v.x, v.y, v.z) || 1;
  return {x: v.x / len, y: v.y / len, z: v.z / len};
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function rgbStr(r: number, g: number, b: number): string {
  return `rgb(${Math.round(clamp01(r) * 255)}, ${Math.round(clamp01(g) * 255)}, ${Math.round(clamp01(b) * 255)})`;
}

const LIGHT_DIR = norm3({x: -0.55, y: -0.65, z: 0.92});
const VIEW_DIR = {x: 0, y: 0, z: 1};
const HALF_VEC = norm3({
  x: LIGHT_DIR.x + VIEW_DIR.x,
  y: LIGHT_DIR.y + VIEW_DIR.y,
  z: LIGHT_DIR.z + VIEW_DIR.z,
});

/**
 * Projects the 3D icosahedron with optional vertex-shader radial wave displacement.
 * Returns front-facing triangles sorted back-to-front in normalized [0..1] viewport coords.
 */
export function projectIcosahedron(
  angleY: number,
  angleX = 0.34,
  vertexWaveAmp = 0,
  wavePhase = 0,
): {
  projectedVertices: {x: number; y: number; z: number}[];
  triangles: ProjectedTri[];
} {
  const cosY = Math.cos(angleY);
  const sinY = Math.sin(angleY);
  const cosX = Math.cos(angleX);
  const sinX = Math.sin(angleX);

  const transformed: Vec3[] = ICO_VERTICES.map((v) => {
    // Optional programmable vertex shader displacement
    const scale =
      vertexWaveAmp > 0 ? 1 + vertexWaveAmp * Math.sin(v.y * 4.2 + wavePhase) * Math.cos(v.x * 2.5) : 1;
    const vx = v.x * scale;
    const vy = v.y * scale;
    const vz = v.z * scale;

    // Rotate Y then X
    const x1 = vx * cosY + vz * sinY;
    const z1 = -vx * sinY + vz * cosY;
    const y2 = vy * cosX - z1 * sinX;
    const z2 = vy * sinX + z1 * cosX;
    return {x: x1, y: y2, z: z2};
  });

  const camDist = 3.2;
  const fovScale = 1.08;
  const projectedVertices = transformed.map((v) => {
    const persp = fovScale / (camDist - v.z);
    return {
      x: 0.5 + v.x * persp,
      y: 0.5 - v.y * persp,
      z: v.z,
    };
  });

  const triangles: ProjectedTri[] = [];
  ICO_FACES.forEach(([i0, i1, i2], idx) => {
    const a = transformed[i0];
    const b = transformed[i1];
    const c = transformed[i2];
    const n = norm3(cross3(sub3(b, a), sub3(c, a)));
    // Keep front-facing triangles (camera looks from +z toward origin)
    if (n.z <= 0.02) return;

    const diff = clamp01(dot3(n, LIGHT_DIR));
    const spec = Math.pow(clamp01(dot3(n, HALF_VEC)), 18);
    const fresnel = Math.pow(1 - clamp01(dot3(n, VIEW_DIR)), 2.2);

    triangles.push({
      id: idx,
      verts2d: [
        {x: projectedVertices[i0].x, y: projectedVertices[i0].y},
        {x: projectedVertices[i1].x, y: projectedVertices[i1].y},
        {x: projectedVertices[i2].x, y: projectedVertices[i2].y},
      ],
      verts3d: [a, b, c],
      normal: n,
      centerZ: (a.z + b.z + c.z) / 3,
      diffuse: diff,
      specular: spec,
      fresnel,
    });
  });

  triangles.sort((t1, t2) => t1.centerZ - t2.centerZ);
  return {projectedVertices, triangles};
}

function edgeFn(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  px: number,
  py: number,
): number {
  return (px - ax) * (by - ay) - (py - ay) * (bx - ax);
}

/**
 * Deterministic point-in-triangle rasterizer + fixed/programmable pixel shading.
 */
export function rasterizeTriangles(
  triangles: readonly ProjectedTri[],
  gridSize: number,
  mode: ShaderVisualMode,
  shaderPhase = 0,
): RasterPixel[] {
  const depthBuf = new Float32Array(gridSize * gridSize).fill(-1e9);
  const pixelMap = new Map<number, RasterPixel>();

  for (const tri of triangles) {
    const [p0, p1, p2] = tri.verts2d;
    const area = edgeFn(p0.x, p0.y, p1.x, p1.y, p2.x, p2.y);
    if (Math.abs(area) < 1e-6) continue;

    const minX = Math.max(0, Math.floor(Math.min(p0.x, p1.x, p2.x) * gridSize));
    const maxX = Math.min(gridSize - 1, Math.ceil(Math.max(p0.x, p1.x, p2.x) * gridSize));
    const minY = Math.max(0, Math.floor(Math.min(p0.y, p1.y, p2.y) * gridSize));
    const maxY = Math.min(gridSize - 1, Math.ceil(Math.max(p0.y, p1.y, p2.y) * gridSize));

    for (let gy = minY; gy <= maxY; gy++) {
      const py = (gy + 0.5) / gridSize;
      for (let gx = minX; gx <= maxX; gx++) {
        const px = (gx + 0.5) / gridSize;
        const w0 = edgeFn(p1.x, p1.y, p2.x, p2.y, px, py) / area;
        const w1 = edgeFn(p2.x, p2.y, p0.x, p0.y, px, py) / area;
        const w2 = 1 - w0 - w1;
        if (w0 < -1e-4 || w1 < -1e-4 || w2 < -1e-4) continue;

        const z =
          w0 * tri.verts3d[0].z + w1 * tri.verts3d[1].z + w2 * tri.verts3d[2].z;
        const idx = gy * gridSize + gx;
        if (z <= depthBuf[idx]) continue;
        depthBuf[idx] = z;

        let color: string;
        let shade: number;

        if (mode === 'fixed') {
          // Flat faceted Lambertian shading (representative of fixed-function hardware T&L)
          const l = 0.28 + 0.62 * tri.diffuse;
          shade = l;
          color = rgbStr(0.22 + 0.34 * l, 0.28 + 0.38 * l, 0.38 + 0.42 * l);
        } else {
          // Programmable pixel shader: smooth interpolated normal + Blinn-Phong specular + Fresnel rim + subtle procedural band
          const ix =
            w0 * tri.verts3d[0].x + w1 * tri.verts3d[1].x + w2 * tri.verts3d[2].x;
          const iy =
            w0 * tri.verts3d[0].y + w1 * tri.verts3d[1].y + w2 * tri.verts3d[2].y;
          const iz = z;
          const smoothN = norm3({x: ix, y: iy, z: iz});
          const diff = clamp01(dot3(smoothN, LIGHT_DIR));
          const spec = Math.pow(clamp01(dot3(smoothN, HALF_VEC)), 14);
          const rim = Math.pow(1 - clamp01(dot3(smoothN, VIEW_DIR)), 2.0);
          const band = 0.5 + 0.5 * Math.sin(iy * 9.5 + ix * 3.0 + shaderPhase);

          // Rich architectural cobalt-teal metallic body + crisp warm gold specular highlight + bright rim
          const baseR = 0.08 + 0.12 * diff + 0.16 * band * diff + 0.78 * spec + 0.22 * rim;
          const baseG = 0.24 + 0.32 * diff + 0.14 * band * diff + 0.64 * spec + 0.34 * rim;
          const baseB = 0.52 + 0.34 * diff - 0.06 * band + 0.38 * spec + 0.42 * rim;
          shade = clamp01(0.25 + 0.55 * diff + 0.45 * spec);
          color = rgbStr(baseR, baseG, baseB);
        }

        pixelMap.set(idx, {gx, gy, triId: tri.id, color, shade});
      }
    }
  }

  return Array.from(pixelMap.values());
}

// ── 2. Exact Chip Specs Verified Against Primary-Source Whitepapers ──
export const CHIP_SPECS = {
  g70: {
    vertexUnits: 8,
    pixelUnits: 24,
    totalShaderUnits: 32,
  },
  g80: {
    tpcs: 8,
    smsPerTpc: 2,
    sms: 16,
    spsPerSm: 8,
    totalSps: 128,
  },
  gf100: {
    gpcs: 4,
    smsPerGpc: 4,
    sms: 16,
    coresPerSm: 32,
    totalCudaCores: 512,
    l1SharedKbPerSm: 64,
    l2CacheKb: 768,
    memControllers: 6,
    busWidthPerController: 64,
    totalBusBits: 384,
    rops: 48,
  },
  ad102: {
    gpcs: 12,
    tpcsPerGpc: 6,
    tpcs: 72,
    smsPerTpc: 2,
    sms: 144,
    coresPerSm: 128,
    totalCudaCores: 18432,
    tensorPerSm: 4,
    totalTensorCores: 576,
    rtPerSm: 1,
    totalRtCores: 144,
    texPerSm: 4,
    totalTexUnits: 576,
    ropsPerGpc: 16,
    totalRops: 192,
    l1SharedKbPerSm: 128,
    l2CacheMb: 96,
    memControllers: 12,
    busWidthPerController: 32,
    totalBusBits: 384,
  },
} as const;

// ── 3. Iso-Compute 32-Unit Load Balance Simulation (Lindholm et al., IEEE Micro 2008) ──
export const ISO_COMPUTE_UNITS = 32;
export const SPLIT_VERTEX_UNITS = 8;
export const SPLIT_PIXEL_UNITS = 24;
export const WORKLOAD_TOTAL_TASKS = 320;

export type WorkloadId = 'geometry_heavy' | 'pixel_heavy' | 'compute_only';

export interface WorkloadProfile {
  id: WorkloadId;
  title: string;
  subtitle: string;
  sceneDesc: string;
  vertexTasks: number;
  pixelTasks: number;
  computeTasks: number;
  totalTasks: number;
  splitLegacyNote: string;
}

export const WORKLOAD_PROFILES: Record<WorkloadId, WorkloadProfile> = {
  geometry_heavy: {
    id: 'geometry_heavy',
    title: '场景 A：远景复杂模型（高几何负载）',
    subtitle: '三角形密集 · 240 顶点任务 + 80 像素任务 = 320 单位',
    sceneDesc: '模型由大量细小三角形构成，顶点坐标计算量极高，但覆盖屏幕面积小',
    vertexTasks: 240,
    pixelTasks: 80,
    computeTasks: 0,
    totalTasks: 320,
    splitLegacyNote: '8 个顶点核心跑满 30 拍，24 个像素核心 4 拍后空转等待 26 拍',
  },
  pixel_heavy: {
    id: 'pixel_heavy',
    title: '场景 B：近景精细表面（高像素负载）',
    subtitle: '大面积复杂光影 · 32 顶点任务 + 288 像素任务 = 320 单位',
    sceneDesc: '少量三角形覆盖大片屏幕，顶点计算很少，逐像素光照与反光计算密集',
    vertexTasks: 32,
    pixelTasks: 288,
    computeTasks: 0,
    totalTasks: 320,
    splitLegacyNote: '24 个像素核心跑满 12 拍，8 个顶点核心 4 拍后空转等待 8 拍',
  },
  compute_only: {
    id: 'compute_only',
    title: '场景 C：矩阵乘法与科学计算',
    subtitle: '纯数值并行任务 · 320 个通用计算单位',
    sceneDesc: '无三角形与屏幕绘制需求，直接对大规模浮点数组执行并行计算',
    vertexTasks: 0,
    pixelTasks: 0,
    computeTasks: 320,
    totalTasks: 320,
    splitLegacyNote: '无原生通用计算通路，借用像素管线最多仅动用 24/32 核心',
  },
};

export interface LoadBalanceResult {
  workload: WorkloadProfile;
  split: {
    vertexCycles: number;
    pixelCycles: number;
    totalCycles: number;
    idleVertexCycles: number;
    idlePixelCycles: number;
    effectiveUtilPct: number;
    nativeComputeSupported: boolean;
    bottleneck: 'vertex' | 'pixel' | 'unsupported';
  };
  unified: {
    totalCycles: number;
    vertexUnitShare: number;
    pixelUnitShare: number;
    computeUnitShare: number;
    effectiveUtilPct: number;
  };
  speedup: number;
}

export function simulateLoadBalance(id: WorkloadId): LoadBalanceResult {
  const w = WORKLOAD_PROFILES[id];
  const unifiedCycles = Math.ceil(w.totalTasks / ISO_COMPUTE_UNITS);
  const unifiedUtil = Math.round((w.totalTasks / (ISO_COMPUTE_UNITS * unifiedCycles)) * 1000) / 10;

  if (id === 'compute_only') {
    const hackPixelCycles = Math.ceil(w.computeTasks / SPLIT_PIXEL_UNITS);
    const hackUtil = Math.round((w.computeTasks / (ISO_COMPUTE_UNITS * hackPixelCycles)) * 1000) / 10;
    return {
      workload: w,
      split: {
        vertexCycles: 0,
        pixelCycles: hackPixelCycles,
        totalCycles: hackPixelCycles,
        idleVertexCycles: hackPixelCycles,
        idlePixelCycles: 0,
        effectiveUtilPct: hackUtil,
        nativeComputeSupported: false,
        bottleneck: 'unsupported',
      },
      unified: {
        totalCycles: unifiedCycles,
        vertexUnitShare: 0,
        pixelUnitShare: 0,
        computeUnitShare: ISO_COMPUTE_UNITS,
        effectiveUtilPct: unifiedUtil,
      },
      speedup: Math.round((hackPixelCycles / unifiedCycles) * 100) / 100,
    };
  }

  const vCycles = Math.ceil(w.vertexTasks / SPLIT_VERTEX_UNITS);
  const pCycles = Math.ceil(w.pixelTasks / SPLIT_PIXEL_UNITS);
  const splitTotal = Math.max(vCycles, pCycles);
  const splitUtil = Math.round((w.totalTasks / (ISO_COMPUTE_UNITS * splitTotal)) * 1000) / 10;

  const vShare = Math.round((w.vertexTasks / w.totalTasks) * ISO_COMPUTE_UNITS);
  const pShare = ISO_COMPUTE_UNITS - vShare;

  return {
    workload: w,
    split: {
      vertexCycles: vCycles,
      pixelCycles: pCycles,
      totalCycles: splitTotal,
      idleVertexCycles: splitTotal - vCycles,
      idlePixelCycles: splitTotal - pCycles,
      effectiveUtilPct: splitUtil,
      nativeComputeSupported: true,
      bottleneck: vCycles >= pCycles ? 'vertex' : 'pixel',
    },
    unified: {
      totalCycles: unifiedCycles,
      vertexUnitShare: vShare,
      pixelUnitShare: pShare,
      computeUnitShare: 0,
      effectiveUtilPct: unifiedUtil,
    },
    speedup: Math.round((splitTotal / unifiedCycles) * 100) / 100,
  };
}

// ── 4. Deterministic 4×4 Matrix Multiply Data for GPGPU/CUDA & Tensor Core Diagrams ──
export const MAT_A: readonly (readonly number[])[] = [
  [1.2, 0.5, 2.0, 0.8],
  [0.4, 1.8, 0.6, 1.5],
  [2.1, 0.3, 1.4, 0.9],
  [0.7, 1.1, 0.5, 2.2],
];

export const MAT_B: readonly (readonly number[])[] = [
  [0.9, 1.4, 0.3, 1.1],
  [1.6, 0.2, 1.8, 0.5],
  [0.5, 1.2, 0.7, 1.9],
  [1.3, 0.8, 1.5, 0.4],
];

export function computeMatMul(
  a: readonly (readonly number[])[],
  b: readonly (readonly number[])[],
): number[][] {
  const n = a.length;
  const out: number[][] = [];
  for (let i = 0; i < n; i++) {
    const row: number[] = [];
    for (let j = 0; j < n; j++) {
      let s = 0;
      for (let k = 0; k < n; k++) {
        s += a[i][k] * b[k][j];
      }
      row.push(Math.round(s * 100) / 100);
    }
    out.push(row);
  }
  return out;
}

export const MAT_C: readonly (readonly number[])[] = computeMatMul(MAT_A, MAT_B);

// ── 5. 2010 Computing GPU Maturity Milestones (Fermi Whitepaper p. 4–5, jargon-free) ──
export interface MaturityPillar {
  idx: string;
  title: string;
  motivation: string;
  solution: string;
}

export const FERMI_MATURITY_PILLARS: readonly MaturityPillar[] = [
  {
    idx: '01',
    title: '完整双精度浮点计算',
    motivation: '图形渲染只需单精度近似颜色，物理仿真与科学计算需要更高小数精度',
    solution: '大幅提升 64 位双精度浮点运算速度，满足科研与工程计算标准',
  },
  {
    idx: '02',
    title: '片上自动高速缓存',
    motivation: '许多通用算法访存模式不规则，每次直接读写外部显存延迟极高',
    solution: '引入分级片上缓存，自动把高频复用数据留在计算核心附近',
  },
  {
    idx: '03',
    title: '显存自动错误校验',
    motivation: '数据中心成百上千张卡连续运行数日，偶发比特翻转会导致结果失真',
    solution: '增加硬件纠错校验电路，自动检测并纠正运行过程中的内存位错误',
  },
];

// ── 6. Exact Measured Aspect Ratios & Beginner-Friendly 4-Domain Official Chip Spotlights ──
export const AD102_FULL_ASPECT = 2048 / 865;
export const ADA_SM_ASPECT = 1332 / 2048;

export interface SpotlightRect {
  x: number;
  y: number;
  w: number;
  h: number;
  label?: string;
  color?: string;
  labelPos?: 'top' | 'bottom' | 'inside';
}

export const AD102_SPOTLIGHTS = {
  // Region 1: Top host interface + global task scheduler
  hostAndSched: [
    {
      x: 0.013,
      y: 0.014,
      w: 0.974,
      h: 0.048,
      label: '① 主机接口与全局调度引擎 · 连接 CPU 接收命令并分发并行任务',
      color: '#1847B8',
      labelPos: 'bottom' as const,
    },
  ],
  // Region 2: Main symmetric unified compute arrays (144 SM)
  computeArrays: [
    {
      x: 0.029,
      y: 0.088,
      w: 0.942,
      h: 0.330,
      label: '② 通用并行计算阵列（上半区）· 密集排布的流式多处理器 SM',
      color: '#0B6E4F',
      labelPos: 'inside' as const,
    },
    {
      x: 0.029,
      y: 0.638,
      w: 0.942,
      h: 0.326,
      label: '② 通用并行计算阵列（下半区）· 占据芯片主体面积，统筹图形与 AI 计算',
      color: '#0B6E4F',
      labelPos: 'inside' as const,
    },
  ],
  // Region 3: Central L2 cache + left/right external memory controllers
  cacheAndMemory: [
    {
      x: 0.030,
      y: 0.425,
      w: 0.941,
      h: 0.205,
      label: '③ 片上中央缓存 · 全部计算阵列共享的高速数据中转区',
      color: '#1847B8',
      labelPos: 'inside' as const,
    },
    {
      x: 0.010,
      y: 0.088,
      w: 0.020,
      h: 0.876,
      label: '③ 左右两侧外部显存控制器 · 高带宽读写芯片外显存',
      color: '#1D5E7A',
      labelPos: 'top' as const,
    },
    {
      x: 0.970,
      y: 0.088,
      w: 0.020,
      h: 0.876,
      color: '#1D5E7A',
    },
  ],
  // All 3 macro regions overview
  overview: [
    {
      x: 0.013,
      y: 0.014,
      w: 0.974,
      h: 0.048,
      label: '① 主机接口与全局调度',
      color: '#1847B8',
      labelPos: 'bottom' as const,
    },
    {
      x: 0.029,
      y: 0.088,
      w: 0.942,
      h: 0.330,
      label: '② 通用并行计算阵列（SM）',
      color: '#0B6E4F',
      labelPos: 'inside' as const,
    },
    {
      x: 0.030,
      y: 0.425,
      w: 0.941,
      h: 0.205,
      label: '③ 中央片上缓存与两侧显存接口',
      color: '#1D5E7A',
      labelPos: 'inside' as const,
    },
    {
      x: 0.029,
      y: 0.638,
      w: 0.942,
      h: 0.326,
      color: '#0B6E4F',
    },
  ],
} satisfies Record<string, SpotlightRect[]>;

export const SM_SPOTLIGHTS = {
  generalAndTensor: [
    {
      x: 0.025,
      y: 0.036,
      w: 0.950,
      h: 0.710,
      label: '通用并行核心 + 专用 AI 矩阵单元（Tensor Core）并排集成',
      color: '#0B6E4F',
      labelPos: 'inside' as const,
    },
  ],
  localMemAndGraphics: [
    {
      x: 0.025,
      y: 0.758,
      w: 0.950,
      h: 0.062,
      label: '片上高速存储 + 专用纹理采样电路',
      color: '#1847B8',
      labelPos: 'top' as const,
    },
    {
      x: 0.025,
      y: 0.826,
      w: 0.950,
      h: 0.154,
      label: '专用光线追踪求交硬件（RT Core）',
      color: '#C8321E',
      labelPos: 'inside' as const,
    },
  ],
} satisfies Record<string, SpotlightRect[]>;
