// node --test videos/gpu-bank-swizzle/model/sim.test.mjs
// 每条断言对应 MODEL.md 里一条可查证的事实；片中任何数字都必须先在这里过一遍。
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BANKS, N, addressFields, arbitrate, bankImage, bankLoad, place, rawRequest, warpRequest,
} from './sim.ts';

const passes = (layout, pattern, k = 2) => arbitrate(warpRequest(layout, pattern, k)).length;

test('CUDA 文档契约：连续 32 位字依次落到连续 Bank，第 32 个字回到 Bank 0', () => {
  const req = rawRequest(Array.from({length: 33}, (_, i) => i * 4));
  assert.deepEqual(req.map((q) => q.bank), [...Array(32).keys(), 0]);
});

test('地址字段：ROW | BANK | BYTE（专利 FIG. 4），行主序下 bank = c、wordline = r', () => {
  for (const [r, c] of [[0, 0], [1, 2], [2, 2], [31, 31]]) {
    const p = place('rowMajor', r, c);
    assert.deepEqual(addressFields(p.byte), {byteInWord: 0, bank: c, wordline: r});
  }
  assert.equal(place('rowMajor', 1, 2).byte, 136);
  assert.equal(place('rowMajor', 2, 2).byte, 264);
});

test('行主序 32×32：tile 的一行恰好是 Bank 阵列的一条“Bank 行”，一列恰好是一个 Bank', () => {
  const img = bankImage('rowMajor');
  assert.equal(img.length, 32);
  for (let w = 0; w < 32; w++) for (let b = 0; b < BANKS; b++) assert.deepEqual(img[w][b], {r: w, c: b});
});

test('横着读：32 个 Bank 各开一条字线，一遍完成', () => {
  for (const L of ['rowMajor', 'padded', 'xor']) assert.equal(passes(L, 'row'), 1, L);
});

test('竖着读（行主序）：同一个 Bank 要依次打开 32 条字线 → 32 遍，其余 31 个 Bank 空闲', () => {
  const req = warpRequest('rowMajor', 'col', 2);
  const ps = arbitrate(req);
  assert.equal(ps.length, 32);
  for (const p of ps) {
    assert.equal(p.grants.length, 1);
    assert.equal(p.grants[0].bank, 2);
    assert.equal(p.idleBanks.length, 31);
  }
  assert.deepEqual(ps.map((p) => p.grants[0].wordline), [...Array(32).keys()]);
  assert.equal(Math.max(...bankLoad(req)), 32);
});

test('补位 [32][33]：列元素沿对角线散到 32 个 Bank → 1 遍；但行起点不再按 128 B 对齐', () => {
  assert.equal(passes('padded', 'col'), 1);
  assert.deepEqual([0, 1, 2].map((r) => place('padded', r, 2).bank), [2, 3, 4]);
  assert.equal(place('padded', 1, 0).byte, 132);
  assert.notEqual(place('padded', 1, 0).byte % 128, 0);
  assert.equal(bankImage('padded').length, 33); // 多占一条 Bank 行
});

test('XOR 编址：每行只在行内重排（仍按 128 B 对齐），列元素落到 32 个不同 Bank → 1 遍', () => {
  assert.equal(passes('xor', 'col'), 1);
  assert.deepEqual([0, 1, 2].map((r) => place('xor', r, 2).bank), [2, 3, 0]);
  for (let r = 0; r < N; r++) {
    const rowStart = Math.min(...Array.from({length: N}, (_, c) => place('xor', r, c).byte));
    assert.equal(rowStart, r * 128);
    const banks = new Set(Array.from({length: N}, (_, c) => place('xor', r, c).bank));
    assert.equal(banks.size, 32); // 行内是一个置换
    assert.equal(new Set(Array.from({length: N}, (_, c) => place('xor', r, c).wordline)).size, 1);
  }
  assert.equal(bankImage('xor').length, 32); // 不多占空间
});

test('XOR 等价于在地址上把字线位 [11:7] 异或进 Bank 位 [6:2]（CuTe Swizzle<5,0,5>，按 float 偏移计）', () => {
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      const plain = r * 32 + c;
      const swz = plain ^ ((plain >> 5) & 31);
      assert.equal(place('xor', r, c).word, swz);
    }
  }
});

test('多播：32 条 lane 读同一个字不算冲突', () => {
  assert.equal(arbitrate(rawRequest(Array(32).fill(64))).length, 1);
});

test('步长 2 个字：每个偶数 Bank 收到 2 个不同的字 → 2 遍', () => {
  assert.equal(arbitrate(rawRequest(Array.from({length: 32}, (_, i) => i * 8))).length, 2);
});
