import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const lexicon = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/lexicon.json'), 'utf8'));

function applyLexicon(text) {
  let out = text;
  for (const {pattern, to} of lexicon.replace) {
    out = out.replace(new RegExp(pattern, 'g'), to.replace(/\\([1-9])/g, '$$1'));
  }
  return out;
}

function alignmentKey(text) {
  const digitMap = {'0': '零', '1': '一', '2': '二', '3': '三', '4': '四', '5': '五', '6': '六', '7': '七', '8': '八', '9': '九', '〇': '零'};
  const homoMap = {'杭': '行', '卓': '着', '虫': '重'};
  return text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[0-9〇]/g, (c) => digitMap[c] ?? c)
    .replace(/[杭卓虫]/g, (c) => homoMap[c] ?? c)
    .replace(/[^\p{L}\p{N}]/gu, '');
}

test('lexicon replaces polyphones, hardware codes, and colons without corrupting normal words', () => {
  assert.equal(applyLexicon('读第二行和第3行'), '读第二杭和第3杭');
  assert.equal(applyLexicon('按行写入共享内存与按列读回'), '按杭写入共享内存与按列读回');
  assert.equal(applyLexicon('执行、并行、运行、串行、放行'), '执行、并行、运行、串行、放行');
  assert.equal(applyLexicon('像素着色器与顶点着色'), '像素卓色器与顶点卓色');
  assert.equal(applyLexicon('竖着读、紧贴着'), '竖着读、紧贴着');
  assert.equal(applyLexicon('重排指令队列、退回重发'), '虫排指令队列、退回虫发');
  assert.equal(applyLexicon('重要、权重、繁重'), '重要、权重、繁重');
  assert.equal(applyLexicon('GeForce 256 与 GeForce 8800'), 'GeForce 二五六 与 G Force 八八零零');
  assert.equal(applyLexicon('Ada 架构 AD102 与 Fermi 架构'), '艾达架构 A-D 一零二 与 费米架构');
  assert.equal(applyLexicon('XOR 异或 tx 和 ty：完成'), 'X-O-R 异或 T-X 和 T-Y，完成');
  assert.equal(
    applyLexicon('cudaMalloc, cudaMallocHost, cudaMemcpy, cudaFree, PCIe, GigaThread'),
    'CUDA malloc, CUDA malloc host, CUDA memcopy, CUDA free, P-C-I-E, Giga Thread',
  );
  assert.equal(
    applyLexicon('nvcc, MMIO, PTX, SASS, ISA, BAR0, BAR, MMU, PIO'),
    'N-V-C-C, M-M-I-O, P-T-X, S-A-S-S, I-S-A, B-A-R 零, B-A-R, M-M-U, P-I-O',
  );
  assert.equal(
    applyLexicon('cudaDeviceSynchronize, cudaGetLastError, cudaError_t, cudaSuccess, cuobjdump, cuBLAS, PyTorch, Nsight, cubin, fatbin, g++'),
    'CUDA device synchronize, CUDA get last error, CUDA error T, CUDA success, C-U O-B-J dump, C-U-BLAS, Pie Torch, N-sight, C-U-bin, fat bin, G 加加',
  );
});

test('all non-template episodes keep clean visual text and monotonic cue anchors', () => {
  const videosDir = path.join(ROOT, 'videos');
  const episodes = fs
    .readdirSync(videosDir, {withFileTypes: true})
    .filter((d) => d.isDirectory() && !d.name.startsWith('_'))
    .map((d) => d.name);

  assert.ok(episodes.length >= 3, 'Expected at least 3 episodes');

  for (const ep of episodes) {
    const scriptPath = path.join(videosDir, ep, 'script.json');
    if (!fs.existsSync(scriptPath)) continue;
    const script = JSON.parse(fs.readFileSync(scriptPath, 'utf8'));

    for (const seg of script.segments ?? []) {
      if (!seg.text) continue;
      assert.doesNotMatch(
        seg.text,
        /卓色|虫[排发新算试写读用组建构映射定叠复]|第[零一二三四五六七八九十0-9]+杭/,
        `${ep}/${seg.id} visual text must not contain phonetic homophone hacks`,
      );

      const visKey = alignmentKey(seg.text);
      const sayKey = alignmentKey(applyLexicon(seg.say ?? seg.text));
      let prevVisPos = -1;
      let prevSayPos = -1;

      for (const [cname, anchor] of Object.entries(seg.cues ?? {})) {
        if (typeof anchor !== 'string') continue;
        const visAnchor = alignmentKey(anchor);
        const sayAnchor = alignmentKey(applyLexicon(anchor));
        const visPos = visKey.indexOf(visAnchor);
        const sayPos = sayKey.indexOf(sayAnchor);
        assert.ok(
          visPos >= 0 || sayPos >= 0,
          `${ep}/${seg.id} cue "${cname}" anchor "${anchor}" missing from segment text/say`,
        );
        if (visPos >= 0) {
          assert.ok(
            visPos >= prevVisPos,
            `${ep}/${seg.id} cue "${cname}" appears out of order in visual text (${visPos} < ${prevVisPos})`,
          );
          prevVisPos = visPos;
        }
        if (sayPos >= 0) {
          assert.ok(
            sayPos >= prevSayPos,
            `${ep}/${seg.id} cue "${cname}" appears out of order in spoken text (${sayPos} < ${prevSayPos})`,
          );
          prevSayPos = sayPos;
        }
      }
    }
  }
});
