import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {
  ADD_INPUT, ADD_RESULT, addU32, binary, decodeX86RegisterAdd, GPU_ADD, GPU_ADD_BYTES,
  X86_ADD, X86_FIELDS, X86_RESULT_FLAGS,
} from './isa.ts';

const load = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const manifest = load('../build/manifest.json');

test('01B decodes the two original bytes into opcode and ModRM register fields', () => {
  assert.deepEqual(X86_ADD.bytes.map((byte) => binary(byte, 8)), ['00000001','11010000']);
  assert.equal(X86_ADD.form, 'ADD r/m32, r32');
  assert.deepEqual(X86_FIELDS, {mod: 3, reg: 2, rm: 0, source: 'EDX', destination: 'EAX'});
  assert.deepEqual([binary(X86_FIELDS.mod, 2), binary(X86_FIELDS.reg, 3), binary(X86_FIELDS.rm, 3)], ['11','010','000']);
  assert.throws(() => decodeX86RegisterAdd([1, 0]), /register addressing/);
  assert.throws(() => decodeX86RegisterAdd([0x40, 1, 0xd0]), /two-byte/);
  assert.equal(addU32(ADD_INPUT.a, ADD_INPUT.b), 30);
  assert.equal(addU32(0xffff_ffff, 1), 0);
  assert.deepEqual(X86_RESULT_FLAGS, [0, 1, 0, 0, 0, 0]);
});

test('01B GPU sample agrees with both official tool outputs and the CUBIN', () => {
  const refs = new URL('./refs/01b-v2/', import.meta.url);
  const bytes = Buffer.from(GPU_ADD_BYTES.join(' ').replaceAll(' ', ''), 'hex');
  assert.ok(readFileSync(new URL('add.sm89.cubin', refs)).includes(bytes));
  for (const tool of ['nvdisasm.txt', 'cuobjdump.txt']) {
    const output = readFileSync(new URL(tool, refs), 'utf8');
    const instruction = output.slice(output.indexOf(GPU_ADD.assembly), output.indexOf(GPU_ADD.assembly) + 230);
    assert.ok(instruction.startsWith(GPU_ADD.assembly));
    for (const word of GPU_ADD.machineWords) assert.ok(instruction.includes(word.toString(16).padStart(16, '0')));
  }
  assert.equal(addU32(ADD_INPUT.a, ADD_INPUT.b, 0), ADD_RESULT);
});

test('现行 01B 依次呈现字节、寄存器、GPU、ISA 与 CUDA',()=>{
 const ids=manifest.segments.map(s=>s.id);
 const sequence=['isa_decoder_wall','isa_bytes','isa_decode','read_isa_decode','flags','isa_gpu_add','isa_contract','isa_microarch','isa_native','isa_cuda'];
 let prior=-1;
 for(const id of sequence){const i=ids.indexOf(id);assert.ok(i>prior,id);prior=i}
});

test('全片语音、字幕与新分镜的锚点连续，保留全部讲解用词', () => {
  const source = load('../script.json');
  const normalize = text => text.replace(/[\s，。？！、：；,.?!:;]/gu, '');
  let cursor = 0;
  assert.equal(source.segments.length, manifest.segments.length);
  manifest.segments.forEach((segment, index) => {
    const written = source.segments[index];
    assert.equal(segment.id, written.id);
    assert.equal(segment.startFrame, cursor);
    cursor += segment.durationFrames;
    if (!written.text) return;
    assert.ok(segment.words.length);
    assert.equal(normalize(segment.captions.map(c => c.text).join('')), normalize(written.text));
    let frame = segment.startFrame + segment.audioOffsetFrames;
    for (const cap of segment.captions) {
      assert.equal(cap.startFrame, frame);
      assert.ok(cap.endFrame > frame && cap.endFrame <= cursor);
      frame = cap.endFrame;
    }
    assert.equal(frame, segment.startFrame + segment.audioOffsetFrames + segment.audioDurationFrames);
    let anchor = segment.startFrame;
    for (const name of Object.keys(written.cues)) {
      const cue = manifest.cues[name];
      assert.ok(cue >= anchor && cue < cursor, name);
      anchor = cue;
    }
  });
  assert.equal(cursor, manifest.totalFrames);
});
