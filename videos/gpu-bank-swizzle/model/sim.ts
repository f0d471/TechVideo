// 本集的可执行对象模型。画面里出现的每个位置、颜色和拍数都必须从这里算出来，
// 不允许在场景里手摆。对象定义与出处见同目录 MODEL.md。
// 只用可擦除的 TS 语法（无 enum / namespace），Node 24 可直接运行测试。

// ── 对象 4：Bank 阵列的公开契约（CUDA Programming Guide, CC 5.x+）──────────
export const BANKS = 32; // 32 个 Bank
export const WORD_BYTES = 4; // 每个 Bank 每拍服务一个 32 位字
export const ROW_BYTES = BANKS * WORD_BYTES; // 一条“Bank 行”= 128 B
export const WARP = 32; // 一个 Warp 32 条 lane

// ── 对象 2：逻辑 tile ─────────────────────────────────────────────────────
export const N = 32; // float tile[32][32]

// ── 对象 3：布局函数（逻辑坐标 → 字节地址）────────────────────────────────
export type Layout = 'rowMajor' | 'padded' | 'xor';

export const LAYOUTS: Record<Layout, {label: string; decl: string; index: string; pitchWords: number}> = {
  rowMajor: {label: '行主序', decl: 'float tile[32][32]', index: 'tile[r][c]', pitchWords: 32},
  padded: {label: '每行补 1 个字', decl: 'float tile[32][33]', index: 'tile[r][c]', pitchWords: 33},
  xor: {label: 'XOR 编址', decl: 'float tile[32][32]', index: 'tile[r][c ^ r]', pitchWords: 32},
};

export type Placement = {
  r: number; // 逻辑行
  c: number; // 逻辑列
  physCol: number; // 存放时的列号
  byte: number; // 相对 tile 基址的字节偏移（tile 基址按 128 B 对齐，记为 0）
  word: number; // 字编号 = byte / 4
  bank: number; // 地址位 [6:2]
  wordline: number; // 地址位 [高:7]，即该 Bank 内被行译码器选中的那一行
};

export const place = (layout: Layout, r: number, c: number): Placement => {
  const {pitchWords} = LAYOUTS[layout];
  const physCol = layout === 'xor' ? c ^ r : c;
  const word = r * pitchWords + physCol;
  return {
    r,
    c,
    physCol,
    byte: word * WORD_BYTES,
    word,
    bank: word % BANKS,
    wordline: Math.floor(word / BANKS),
  };
};

// 地址字段拆分（专利 US8108625B1 FIG. 4：ROW | BANK | BYTE）
export const addressFields = (byte: number) => ({
  byteInWord: byte & 0b11,
  bank: (byte >> 2) & (BANKS - 1),
  wordline: byte >> 7,
});

// 整个 tile 放进 Bank 阵列后的样子：grid[wordline][bank] = 该位置存的逻辑元素（或 null = 空位/补位）
export type Cell = {r: number; c: number} | null;
export const bankImage = (layout: Layout): Cell[][] => {
  const words = N * LAYOUTS[layout].pitchWords;
  const lines = Math.ceil(words / BANKS);
  const grid: Cell[][] = Array.from({length: lines}, () => Array.from({length: BANKS}, () => null));
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      const p = place(layout, r, c);
      grid[p.wordline][p.bank] = {r, c};
    }
  }
  return grid;
};

// ── 对象 1：Warp 请求 ─────────────────────────────────────────────────────
export type Pattern = 'row' | 'col';
export type LaneRequest = Placement & {lane: number};

// row：lane i 读 tile[k][i]（横着读）；col：lane i 读 tile[i][k]（竖着读）
export const warpRequest = (layout: Layout, pattern: Pattern, k: number): LaneRequest[] =>
  Array.from({length: WARP}, (_, lane) => ({
    lane,
    ...(pattern === 'row' ? place(layout, k, lane) : place(layout, lane, k)),
  }));

// 任意字节地址请求（用于步长、广播等对照实验）
export const rawRequest = (bytes: number[]): LaneRequest[] =>
  bytes.map((byte, lane) => {
    const word = Math.floor(byte / WORD_BYTES);
    return {lane, r: -1, c: -1, physCol: -1, byte, word, bank: word % BANKS, wordline: Math.floor(word / BANKS)};
  });

// ── 对象 5：冲突逻辑 + 地址/数据交叉开关 ──────────────────────────────────
// 每一遍（pass）里，每个 Bank 至多打开一条字线；同一个字可以多播给多条 lane（CC 5.x+ 文档）。
// 优先级：lane 号小者优先（专利 US8108625B1 的 priority ranking；NVIDIA 未公开实际次序）。
export type Grant = {bank: number; wordline: number; word: number; lanes: number[]};
export type Pass = {index: number; grants: Grant[]; idleBanks: number[]};

export const arbitrate = (requests: LaneRequest[]): Pass[] => {
  const pending = [...requests].sort((a, b) => a.lane - b.lane);
  const passes: Pass[] = [];
  while (pending.length > 0) {
    const chosen = new Map<number, Grant>(); // bank → grant
    const deferred: LaneRequest[] = [];
    for (const q of pending) {
      const g = chosen.get(q.bank);
      if (!g) chosen.set(q.bank, {bank: q.bank, wordline: q.wordline, word: q.word, lanes: [q.lane]});
      else if (g.word === q.word) g.lanes.push(q.lane); // 同字多播
      else deferred.push(q); // 同 Bank 不同字：推迟到下一遍
    }
    const grants = [...chosen.values()].sort((a, b) => a.bank - b.bank);
    const busy = new Set(grants.map((g) => g.bank));
    passes.push({
      index: passes.length,
      grants,
      idleBanks: Array.from({length: BANKS}, (_, b) => b).filter((b) => !busy.has(b)),
    });
    pending.splice(0, pending.length, ...deferred);
  }
  return passes;
};

// 每个 Bank 收到多少个不同的字（= 该 Bank 需要打开几条字线）
export const bankLoad = (requests: LaneRequest[]): number[] => {
  const words = Array.from({length: BANKS}, () => new Set<number>());
  for (const q of requests) words[q.bank].add(q.word);
  return words.map((s) => s.size);
};

// ── 对象 4 内部：一个 Bank 的一次读取（教科书 SRAM 读周期，Weste & Harris Ch.12）──
// 这一串相位在一个 Bank 上一遍只能走一次：行译码器只驱动一条字线。
export const READ_PHASES = [
  {id: 'precharge', label: '位线预充', detail: '32 对 BL/BLB 预充到同一电压'},
  {id: 'decode', label: '行译码', detail: '地址位 [高:7] 选中 1 条字线'},
  {id: 'wordline', label: '字线打开', detail: '这一行 32 个位单元接上各自的位线对'},
  {id: 'develop', label: '位线分离', detail: '每对位线中一根略微下降'},
  {id: 'sense', label: '灵敏放大', detail: '32 个灵敏放大器恢复出 32 位'},
  {id: 'drive', label: '送出', detail: '32 位字经数据交叉开关送往 lane'},
] as const;

// 逻辑列 → 身份色相（全片固定：同一元素无论搬到哪里都保持同一颜色）
export const identityHue = (c: number) => Math.round((c / N) * 300 + 200) % 360;
