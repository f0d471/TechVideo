import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  cameraKeysAreOrdered,
  cssMatrix3d,
  evalCameraPath,
  focalLengthPx,
  parseCssMatrix3d,
  pathMaxStep,
  projectPoint,
  viewBasis,
} from './cameraPath.ts';

const makeThreeCamera = (pose, width = 1920, height = 1080) => {
  const cam = new THREE.PerspectiveCamera(pose.fov, width / height, 0.1, 500);
  cam.position.set(...pose.position);
  cam.up.set(0, 1, 0);
  cam.lookAt(new THREE.Vector3(...pose.target));
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld(true);
  return cam;
};

// 确定性伪随机（固定种子），避免测试自身依赖 Math.random。
const rng = (seed) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};

const KEYS = [
  {at: 0, pose: {position: [-16, 6, 20], target: [-14, 3.5, 0], fov: 34}},
  {at: 120, pose: {position: [-13, 5, 15], target: [-13, 3.2, 0], fov: 32}, ease: 'out'},
  {at: 240, pose: {position: [-4, 7, 18], target: [0, 3, 0], fov: 34}, ease: 'linear'},
  {at: 360, pose: {position: [6, 6, 16], target: [10, 2.5, 0], fov: 32}, ease: 'inOut'},
];

test('摄影机路径在关键帧处精确命中位姿，区间外钳位，区间内分量落在两关键帧之间', () => {
  for (const k of KEYS) {
    const p = evalCameraPath(KEYS, k.at);
    assert.deepEqual(p.position, k.pose.position);
    assert.deepEqual(p.target, k.pose.target);
    assert.equal(p.fov, k.pose.fov);
  }
  assert.deepEqual(evalCameraPath(KEYS, -50), KEYS[0].pose);
  assert.deepEqual(evalCameraPath(KEYS, 9999), KEYS[3].pose);
  const mid = evalCameraPath(KEYS, 300);
  assert.ok(mid.position[0] > -4 && mid.position[0] < 6);
  assert.ok(mid.fov >= 32 && mid.fov <= 34);
  // linear 段中点恰为一半
  const half = evalCameraPath(KEYS, 180);
  assert.ok(Math.abs(half.position[0] - (-8.5)) < 1e-9);
});

test('摄影机路径无跳变：任意相邻帧位移有界（cubic ease-out 峰值斜率为 3 倍平均速度）', () => {
  const maxPos = pathMaxStep(KEYS, 0, 360, (p) => p.position);
  const maxTgt = pathMaxStep(KEYS, 0, 360, (p) => p.target);
  let longest = 0;
  for (let i = 1; i < KEYS.length; i++) {
    const d = Math.hypot(...KEYS[i].pose.position.map((v, j) => v - KEYS[i - 1].pose.position[j]));
    longest = Math.max(longest, d / (KEYS[i].at - KEYS[i - 1].at));
  }
  assert.ok(maxPos <= longest * 3.01, `position step ${maxPos} exceeds ${longest * 3.01}`);
  assert.ok(maxTgt <= 0.2, `target step ${maxTgt}`);
});

test('projectPoint 与 three PerspectiveCamera 投影逐点一致（随机位姿 × 随机点）', () => {
  const rand = rng(20261211);
  let checked = 0;
  for (let k = 0; k < 40; k++) {
    const pose = {
      position: [rand() * 60 - 30, rand() * 14 + 1, rand() * 30 + 4],
      target: [rand() * 60 - 30, rand() * 6, rand() * -10],
      fov: 20 + rand() * 30,
    };
    const cam = makeThreeCamera(pose);
    const v = new THREE.Vector3();
    for (let i = 0; i < 60; i++) {
      const p = [rand() * 80 - 40, rand() * 10, rand() * 40 - 20];
      const mine = projectPoint(pose, p, 1920, 1080);
      if (!mine.inFront) continue; // 相机背后的点不做比较
      v.set(...p).project(cam);
      const tx = (v.x * 0.5 + 0.5) * 1920;
      const ty = (0.5 - v.y * 0.5) * 1080;
      assert.ok(Math.abs(mine.x - tx) < 1e-6, `x mismatch ${mine.x} vs ${tx}`);
      assert.ok(Math.abs(mine.y - ty) < 1e-6, `y mismatch ${mine.y} vs ${ty}`);
      assert.ok(Math.abs(mine.scale - focalLengthPx(pose.fov, 1080) / mine.depth) < 1e-9);
      checked++;
    }
  }
  assert.ok(checked > 1000, `only ${checked} points compared`);
});

test('viewBasis 与 three 相机世界矩阵的正交基一致；俯视退化时右轴回退到 +X', () => {
  const pose = {position: [3, 9, 7], target: [-2, 1, -4], fov: 30};
  const cam = makeThreeCamera(pose);
  const m = cam.matrixWorld.elements;
  const b = viewBasis(pose);
  const close = (a, c) => Math.abs(a - c) < 1e-9;
  assert.ok(close(b.right[0], m[0]) && close(b.right[1], m[1]) && close(b.right[2], m[2]));
  assert.ok(close(b.up[0], m[4]) && close(b.up[1], m[5]) && close(b.up[2], m[6]));
  assert.ok(close(-b.forward[0], m[8]) && close(-b.forward[1], m[9]) && close(-b.forward[2], m[10]));
  const top = viewBasis({position: [0, 10, 0], target: [0, 0, 0], fov: 30});
  assert.deepEqual(top.right, [1, 0, 0]);
});

test('cssMatrix3d 把元素系 (u, v) 投到屏幕后与 three 投影重合，且元素 v 朝下对应世界 y 朝下', () => {
  const rand = rng(7);
  let cssChecked = 0;
  const K = 100; // px / 世界单位
  for (let k = 0; k < 12; k++) {
    const pose = {
      position: [rand() * 40 - 20, rand() * 10 + 2, rand() * 24 + 8],
      target: [rand() * 40 - 20, rand() * 5, rand() * -6],
      fov: 24 + rand() * 20,
    };
    const cam = makeThreeCamera(pose);
    const plane = new THREE.Object3D();
    plane.position.set(rand() * 30 - 15, rand() * 4 + 2, rand() * -8);
    plane.rotation.set((rand() - 0.5) * 0.6, (rand() - 0.5) * 1.2, 0);
    plane.updateMatrixWorld(true);

    const view = cam.matrixWorldInverse.clone();
    const vm = view.clone().multiply(plane.matrixWorld);
    const planeCss = parseCssMatrix3d(cssMatrix3d(vm.elements, K), K);

    // DOM 层级：外层相机 div = translateZ(focal)·css(V)，内层平面 = css(M)。
    // 浏览器按原始数字相乘，必须等于直接合成的 css(V·M)。
    const raw = (str) => str.slice(str.indexOf('(') + 1, str.lastIndexOf(')')).split(',').map((t) => Number(t));
    // 列主序：out[4c + r] = Σ_k x[4k + r] · y[4c + k]
    const mul = (x, y) =>
      Array.from({length: 16}, (_, i) => {
        const r = i % 4;
        const c = Math.floor(i / 4);
        return [0, 1, 2, 3].reduce((acc, k) => acc + x[4 * k + r] * y[4 * c + k], 0);
      });
    const cascaded = mul(raw(cssMatrix3d(view.elements, K)), raw(cssMatrix3d(plane.matrixWorld.elements, K)));
    const direct = raw(cssMatrix3d(vm.elements, K));
    for (let i = 0; i < 16; i++) {
      // cssMatrix3d 每项保留 8 位小数，平移项按 K 放大后误差仍在 1e-5 px 量级
      assert.ok(Math.abs(cascaded[i] - direct[i]) < 1e-4 * Math.max(1, Math.abs(direct[i])), `cascade[${i}] ${cascaded[i]} vs ${direct[i]}`);
    }
    const roundTrip = parseCssMatrix3d(cssMatrix3d(view.elements, K), K);
    for (let i = 0; i < 16; i++) {
      assert.ok(Math.abs(roundTrip[i] - view.elements[i]) < 1e-7, `roundTrip[${i}]`);
    }

    const apply = (e, x, y, z) => {
      const out = [0, 0, 0, 0];
      for (let r = 0; r < 4; r++) out[r] = e[r] * x + e[4 + r] * y + e[8 + r] * z + e[12 + r];
      return out;
    };
    const focal = focalLengthPx(pose.fov, 1080);
    const v = new THREE.Vector3();
    for (let i = 0; i < 40; i++) {
      // 元素局部坐标：u 朝右，v 朝下（像素）
      const u = (rand() - 0.5) * 600;
      const vv = (rand() - 0.5) * 600;
      const camSpace = apply(planeCss, u / K, -vv / K, 0);
      if (camSpace[2] >= -0.2) continue; // three 相机系 z >= 0 即在相机背后，不做比较
      // CSS：容器 perspective = focal，相机层先 translateZ(focal)；
      // 点的 z 变为 zc 后缩放 s = focal / (focal - zc)，屏幕偏移 = 坐标(K) * s
      const zc = camSpace[2] * K + focal;
      const s = focal / (focal - zc);
      const sx = camSpace[0] * K * s;
      const sy = -camSpace[1] * K * s; // 相机系 y 朝上 → 屏幕 y 朝下
      // three：元素 v 朝下 = 世界 y 负方向
      const local = new THREE.Vector3(u / K, -vv / K, 0).applyMatrix4(plane.matrixWorld);
      v.copy(local).project(cam);
      const tx = (v.x * 0.5 + 0.5) * 1920;
      const ty = (0.5 - v.y * 0.5) * 1080;
      // 矩阵项四舍五入到 8 位小数（平移项放大 K=100 倍）：绝对误差上界约 1e-4 px
      const tol = (v) => Math.max(1e-4, Math.abs(v) * 1e-8);
      assert.ok(Math.abs(960 + sx - tx) < tol(tx), `x ${960 + sx} vs ${tx}`);
      assert.ok(Math.abs(540 + sy - ty) < tol(ty), `y ${540 + sy} vs ${ty}`);
      // 相机矩阵与平面矩阵的级联等于直接级联后的单矩阵

      cssChecked++;
    }
  }
  assert.ok(cssChecked > 200, `only ${cssChecked} css points compared`);
});

test('关键帧必须按帧号严格递增，否则显式报错', () => {
  assert.doesNotThrow(() => cameraKeysAreOrdered(KEYS));
  assert.throws(
    () => cameraKeysAreOrdered([KEYS[2], {at: 10, pose: KEYS[1].pose}, KEYS[3]]),
    /递增/,
  );
});
