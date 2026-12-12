// 帧驱动电影摄影机：关键帧路径求值、世界点投影、CSS 3D 矩阵序列化。
// 纯函数模块（仅可擦除 TS 语法，不依赖 three 与 DOM），Node 24 可直接 node --test。
// WebGL 摄影机（three PerspectiveCamera）与 DOM 矢量信息层（CSS matrix3d）共用同一组位姿，
// 使 2D 文字与 3D 实体贴合同一透视；全部输出只由帧号决定，不含时间增量与随机量。

export type Vec3 = readonly [number, number, number];

export type CameraPose = {
  position: Vec3;
  target: Vec3;
  fov: number; // 垂直视场角（度）
};

/** ease 作用于“到达本关键帧”的那一段位移；首关键帧的 ease 无意义。 */
export type CameraEase = 'linear' | 'inOut' | 'out' | 'in';

export type CameraKey = {
  at: number; // 绝对帧号
  pose: CameraPose;
  ease?: CameraEase;
};

const EASE: Record<CameraEase, (t: number) => number> = {
  linear: (t) => t,
  inOut: (t) => t * t * (3 - 2 * t),
  out: (t) => 1 - Math.pow(1 - t, 3),
  in: (t) => t * t * t,
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

/** 关键帧帧号必须严格递增，否则分段插值会出现零长度区间。 */
export const cameraKeysAreOrdered = (keys: readonly CameraKey[]): boolean => {
  for (let i = 1; i < keys.length; i++) {
    if (!(keys[i].at > keys[i - 1].at)) {
      throw new Error(`cameraPath: 关键帧帧号必须严格递增，第 ${i} 帧 ${keys[i].at} 未大于 ${keys[i - 1].at}`);
    }
  }
  return true;
};

export const evalCameraPath = (keys: readonly CameraKey[], f: number): CameraPose => {
  if (keys.length === 0) throw new Error('evalCameraPath: 至少需要一个关键帧');
  if (f <= keys[0].at) return keys[0].pose;
  const last = keys[keys.length - 1];
  if (f >= last.at) return last.pose;
  let i = 0;
  while (i < keys.length - 2 && f >= keys[i + 1].at) i++;
  const a = keys[i];
  const b = keys[i + 1];
  const span = b.at - a.at;
  const t = span <= 0 ? 1 : (f - a.at) / span;
  const e = EASE[b.ease ?? 'inOut'](t);
  return {
    position: lerp3(a.pose.position, b.pose.position, e),
    target: lerp3(a.pose.target, b.pose.target, e),
    fov: lerp(a.pose.fov, b.pose.fov, e),
  };
};

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a: Vec3): Vec3 => {
  const len = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / len, a[1] / len, a[2] / len];
};

/** 焦距（像素）：与 three 透视相机的投影一致，也是 CSS `perspective` 的取值。 */
export const focalLengthPx = (fov: number, height: number) => height / 2 / Math.tan((fov * Math.PI) / 360);

export type ViewBasis = {forward: Vec3; right: Vec3; up: Vec3};

/** 与 three `Object3D.lookAt`（up = +Y）完全一致的相机正交基。 */
export const viewBasis = (pose: CameraPose): ViewBasis => {
  const forward = norm(sub(pose.target, pose.position));
  const worldUp: Vec3 = [0, 1, 0];
  const flat = Math.hypot(forward[0], forward[2]) < 1e-6;
  const right = flat ? ([1, 0, 0] as Vec3) : norm(cross(forward, worldUp));
  const up = cross(right, forward);
  return {forward, right, up};
};

export type Projected = {
  x: number; // 屏幕像素
  y: number;
  depth: number; // 沿视轴距离（世界单位）
  scale: number; // 该深度处“世界单位 → 屏幕像素”的比例
  inFront: boolean;
};

/** 世界点投影到屏幕；等价于 three 的 `Vector3.project(camera)`。 */
export const projectPoint = (pose: CameraPose, p: Vec3, width: number, height: number): Projected => {
  const {forward, right, up} = viewBasis(pose);
  const d = sub(p, pose.position);
  const xc = dot(d, right);
  const yc = dot(d, up);
  const zc = dot(d, forward);
  const focal = focalLengthPx(pose.fov, height);
  const depth = Math.max(zc, 1e-6);
  return {
    x: width / 2 + (xc * focal) / depth,
    y: height / 2 - (yc * focal) / depth,
    depth: zc,
    scale: focal / depth,
    inFront: zc > 0,
  };
};

/**
 * 列主序 4×4（three `Matrix4.elements`）→ CSS `matrix3d()`。
 * 世界系 y 朝上、元素系 v 朝下，两端各翻一次 y，即 S·M·S（S = diag(1,-1,1,1)）：
 * 恰有一个行/列下标为 1 的元素取负。平移列按 pxPerUnit 换算成像素。
 */
export const cssMatrix3d = (e: ArrayLike<number>, pxPerUnit = 100): string => {
  const n = (v: number) => (Math.abs(v) < 5e-7 ? 0 : Number(v.toFixed(8)));
  const k = pxPerUnit;
  return `matrix3d(${n(e[0])}, ${n(-e[1])}, ${n(e[2])}, ${n(e[3])}, ${n(-e[4])}, ${n(e[5])}, ${n(-e[6])}, ${n(-e[7])}, ${n(e[8])}, ${n(-e[9])}, ${n(e[10])}, ${n(e[11])}, ${n(e[12] * k)}, ${n(-e[13] * k)}, ${n(e[14] * k)}, ${n(e[15])})`;
};

/** 解析 cssMatrix3d 的输出，供测试与布局探针使用（列主序，平移已还原为世界单位）。 */
export const parseCssMatrix3d = (s: string, pxPerUnit = 100): number[] => {
  const body = s.slice(s.indexOf('(') + 1, s.lastIndexOf(')'));
  const v = body.split(',').map((t) => Number(t.trim()));
  if (v.length !== 16 || v.some(Number.isNaN)) throw new Error(`parseCssMatrix3d: 非法矩阵 "${s}"`);
  const m = [...v];
  for (const i of [1, 4, 6, 7, 9, 13]) m[i] = -m[i];
  m[12] /= pxPerUnit;
  m[13] /= pxPerUnit;
  m[14] /= pxPerUnit;
  return m;
};

/** 摄影机路径在 [f0, f1] 内的相邻帧最大位移（世界单位），用于平滑性断言。 */
export const pathMaxStep = (keys: readonly CameraKey[], f0: number, f1: number, pick: (p: CameraPose) => Vec3) => {
  let max = 0;
  let prev = pick(evalCameraPath(keys, f0));
  for (let f = f0 + 1; f <= f1; f++) {
    const cur = pick(evalCameraPath(keys, f));
    max = Math.max(max, Math.hypot(cur[0] - prev[0], cur[1] - prev[1], cur[2] - prev[2]));
    prev = cur;
  }
  return max;
};
