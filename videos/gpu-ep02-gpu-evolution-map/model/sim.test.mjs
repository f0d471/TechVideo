import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {fileURLToPath} from 'node:url';
import {validateFigureSources} from '../../../src/core/figureMeta.ts';
import {
  AD102_SPOTLIGHTS,
  CHIP_SPECS,
  FERMI_MATURITY_PILLARS,
  ICO_FACES,
  ICO_VERTICES,
  ISO_COMPUTE_UNITS,
  MAT_A,
  MAT_B,
  MAT_C,
  SM_SPOTLIGHTS,
  SPLIT_PIXEL_UNITS,
  SPLIT_VERTEX_UNITS,
  WORKLOAD_TOTAL_TASKS,
  computeMatMul,
  projectIcosahedron,
  rasterizeTriangles,
  simulateLoadBalance,
} from './sim.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

test('3D icosahedron projection and deterministic rasterizer invariants', () => {
  assert.equal(ICO_VERTICES.length, 12);
  assert.equal(ICO_FACES.length, 20);

  const fixedProj = projectIcosahedron(0.45, 0.36, 0, 0);
  assert.equal(fixedProj.projectedVertices.length, 12);
  assert.ok(fixedProj.triangles.length >= 6 && fixedProj.triangles.length <= 14, 'Backface culling keeps visible faces');

  const fixedPixels = rasterizeTriangles(fixedProj.triangles, 28, 'fixed', 0);
  const progPixels = rasterizeTriangles(fixedProj.triangles, 28, 'programmable', 1.2);
  assert.ok(fixedPixels.length > 120, 'Rasterizer covers visible screen pixels');
  assert.equal(fixedPixels.length, progPixels.length, 'Same geometry covers identical pixel set');
  // Programmable shader produces distinct pixel colors from fixed flat shading
  const diffCount = fixedPixels.filter((p, i) => p.color !== progPixels[i].color).length;
  assert.ok(diffCount > fixedPixels.length * 0.8, 'Programmable shader visibly changes pixel colors');
});

test('4x4 deterministic matrix multiply invariants for GPGPU/CUDA & Tensor Core visuals', () => {
  const recomputed = computeMatMul(MAT_A, MAT_B);
  assert.deepEqual(MAT_C, recomputed);
  // Spot-check C[0][0] = 1.2*0.9 + 0.5*1.6 + 2.0*0.5 + 0.8*1.3 = 1.08 + 0.80 + 1.00 + 1.04 = 3.92
  assert.equal(MAT_C[0][0], 3.92);
});

test('primary-source chip invariants match Lindholm 2008, Fermi V1.1, and Ada V2.02', () => {
  assert.equal(CHIP_SPECS.g70.vertexUnits + CHIP_SPECS.g70.pixelUnits, CHIP_SPECS.g70.totalShaderUnits);
  assert.equal(CHIP_SPECS.g80.tpcs * CHIP_SPECS.g80.smsPerTpc, CHIP_SPECS.g80.sms);
  assert.equal(CHIP_SPECS.g80.sms * CHIP_SPECS.g80.spsPerSm, CHIP_SPECS.g80.totalSps);
  assert.equal(CHIP_SPECS.gf100.gpcs * CHIP_SPECS.gf100.smsPerGpc, CHIP_SPECS.gf100.sms);
  assert.equal(CHIP_SPECS.gf100.sms * CHIP_SPECS.gf100.coresPerSm, CHIP_SPECS.gf100.totalCudaCores);
  assert.equal(CHIP_SPECS.ad102.gpcs * CHIP_SPECS.ad102.tpcsPerGpc * CHIP_SPECS.ad102.smsPerTpc, CHIP_SPECS.ad102.sms);
  assert.equal(CHIP_SPECS.ad102.sms * CHIP_SPECS.ad102.coresPerSm, CHIP_SPECS.ad102.totalCudaCores);
  assert.equal(FERMI_MATURITY_PILLARS.length, 3);
});

test('iso-compute 32-unit load balance: geometry-heavy frame yields 3.0x speedup', () => {
  assert.equal(SPLIT_VERTEX_UNITS + SPLIT_PIXEL_UNITS, ISO_COMPUTE_UNITS);
  assert.equal(WORKLOAD_TOTAL_TASKS, 320);

  const geo = simulateLoadBalance('geometry_heavy');
  assert.equal(geo.split.vertexCycles, 30);
  assert.equal(geo.split.pixelCycles, 4);
  assert.equal(geo.split.totalCycles, 30);
  assert.equal(geo.split.idlePixelCycles, 26);
  assert.equal(geo.split.effectiveUtilPct, 33.3);
  assert.equal(geo.unified.totalCycles, 10);
  assert.equal(geo.unified.effectiveUtilPct, 100);
  assert.equal(geo.speedup, 3.0);
});

test('iso-compute 32-unit load balance: pixel-heavy frame yields 1.2x speedup', () => {
  const pix = simulateLoadBalance('pixel_heavy');
  assert.equal(pix.split.vertexCycles, 4);
  assert.equal(pix.split.pixelCycles, 12);
  assert.equal(pix.split.totalCycles, 12);
  assert.equal(pix.split.idleVertexCycles, 8);
  assert.equal(pix.split.effectiveUtilPct, 83.3);
  assert.equal(pix.unified.totalCycles, 10);
  assert.equal(pix.unified.effectiveUtilPct, 100);
  assert.equal(pix.speedup, 1.2);
});

test('official spotlight bounding boxes are strictly normalized within [0, 1]', () => {
  const groups = [
    ...Object.values(AD102_SPOTLIGHTS),
    ...Object.values(SM_SPOTLIGHTS),
  ];
  for (const list of groups) {
    for (const r of list) {
      assert.ok(r.x >= 0 && r.x <= 1, `x out of bounds: ${r.x}`);
      assert.ok(r.y >= 0 && r.y <= 1, `y out of bounds: ${r.y}`);
      assert.ok(r.w > 0 && r.x + r.w <= 1.001, `w out of bounds: ${r.x + r.w}`);
      assert.ok(r.h > 0 && r.y + r.h <= 1.001, `h out of bounds: ${r.y + r.h}`);
    }
  }
});

test('archived official figure sources pass schema validation and exist on disk', () => {
  const refsDir = path.join(__dirname, 'refs');
  const raw = JSON.parse(fs.readFileSync(path.join(refsDir, 'sources.json'), 'utf8'));
  const errors = validateFigureSources(raw);
  assert.deepEqual(errors, []);
  assert.equal(raw.length, 2);
  for (const entry of raw) {
    assert.ok(fs.existsSync(path.join(refsDir, entry.file)), `Missing archived ref: ${entry.file}`);
  }
});
