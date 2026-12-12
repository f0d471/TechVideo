import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {validateFigureSources} from '../../../src/core/figureMeta.ts';
import {
  CPP_LINE_OF, HELLO_OUTPUT, TRACE, sampleAt,
  DEMO_ARRAY_N,
  DEMO_BLOCK_DIM,
  HELLO_CPP_LINES,
  HELLO_CPP_SOURCE,
  HELLO_CPU_ENTRY_ADDR,
  HW_MAX_THREADS_PER_BLOCK,
  MAIN_BYTES,
  MAIN_ENTRY_ADDR,
  MAIN_INSTRUCTIONS,
  MAIN_OBJDUMP_INTEL,
  PROD_ARRAY_N,
  PROD_BLOCK_DIM,
  QUALIFIER_ROUTING,
  TOOLCHAIN_PROVENANCE,
  TOOLCHAIN_STAGES,
  X86_EFFECT_OF_CPP_LINE,
  computeGridDim,
  decodeX86,
  simulateFetchExecute,
  simulateMultiBlockGrid,


} from './sim.ts';

const DIR = path.dirname(fileURLToPath(import.meta.url));


const log = (name) => fs.readFileSync(path.join(DIR,'refs/full',name+'.txt'),'utf8').trim().replaceAll('\r','');
test('两次实测打印与三种函数的目标', () => {
  assert.deepEqual(QUALIFIER_ROUTING.map(q=>q.executedOn),['CPU','GPU','GPU']);
  assert.equal(log('direct'),HELLO_OUTPUT[0]);
  assert.deepEqual(log('sync').split('\n'),HELLO_OUTPUT);
  assert.match(log('hello-images'),/sm_89.cubin[\s\S]*sm_89.ptx/);
});
test('反汇编偏移和操作数逐条匹配本机 vecAdd',()=>{
  const actual=log('vector.sass').replace(/\s+/g,' ');
  for (const [pc,ins] of TRACE) assert.ok(actual.includes('/*'+pc+'*/ '+ins+' ;'),ins);
  assert.match(log('vector.ptx'),/setp.ge.u32 %p1, %r1, %r2;/);
});
test('8/10 元素计算与 GPU 回读和哨兵一致',()=>{
  for(const n of [8,10]){
    const B=n===8?8:4;
    const cells=Array.from({length:12},(_,i)=>i<n ? sampleAt(i).c : 'FFFFFFFF');
    assert.ok(log('result').includes('n='+n+' B='+B+' C = '+cells.join(' ')));
  }
  assert.equal(sampleAt(9).byteOffset,36);
  assert.match(log('result'),/pageableMemoryAccess=0 maxThreadsPerBlock=1024/);
});
test('多块向上取整公式与 末块边界：N=10, B=4 -> 3 块 12 线程 (2 路屏蔽)；N=1000, B=256 -> 4 块 1024 线程 (24 路屏蔽)', () => {
  assert.equal(HW_MAX_THREADS_PER_BLOCK, 1024);
  assert.equal(computeGridDim(PROD_ARRAY_N, PROD_BLOCK_DIM), 4);
  assert.equal(4 * PROD_BLOCK_DIM - PROD_ARRAY_N, 24);

  const demo = simulateMultiBlockGrid(DEMO_ARRAY_N, DEMO_BLOCK_DIM);
  assert.equal(demo.gridDim, 3);
  assert.equal(demo.totalThreads, 12);
  assert.equal(demo.maskedCount, 2);
  assert.equal(demo.threads[9].globalIdx, 9);
  assert.equal(demo.threads[9].inBounds, true);
  assert.equal(demo.threads[10].globalIdx, 10);
  assert.equal(demo.threads[10].inBounds, false);
  assert.equal(demo.threads[11].predicateP0Skip, true);
});

test('Ep 03 一手参考图台账 sources.json 校验通过且磁盘文件全部存在', () => {
  const refsDir = path.join(DIR, 'refs');
  const sources = JSON.parse(fs.readFileSync(path.join(refsDir, 'sources.json'), 'utf8'));
  validateFigureSources(sources);
  for (const s of sources) {
    assert.ok(fs.existsSync(path.join(refsDir, s.file)), `Missing ref image ${s.file}`);
  }
});

// ── 01A：源程序 → 工具链 → 机器指令 → 取指执行 ─────────────────────────────────────────

test('hello.cpp 源码共 10 行，两处写出来的语句分别在 main() 的第 8、9 行', () => {
  assert.equal(HELLO_CPP_LINES.length, 10);
  assert.equal(HELLO_CPP_LINES.map((l) => l.code).join('\n'), HELLO_CPP_SOURCE);
  assert.equal(HELLO_CPP_LINES[CPP_LINE_OF.helloCpuCall - 1].code.trim(), 'hello_cpu();');
  assert.equal(HELLO_CPP_LINES[CPP_LINE_OF.returnZero - 1].code.trim(), 'return 0;');
  assert.equal(HELLO_CPP_LINES[CPP_LINE_OF.helloCpuCall - 1].block, 'main');
  assert.equal(HELLO_CPP_LINES[3].code, '  printf("Hello from CPU\\n");');
  assert.deepEqual(
    HELLO_CPP_LINES.filter((l) => l.block === 'hello_cpu').map((l) => l.no),
    [3, 4, 5],
  );
  assert.deepEqual(
    HELLO_CPP_LINES.filter((l) => l.block === 'main').map((l) => l.no),
    [7, 8, 9, 10],
  );
});

test('四阶段工具链首尾相接，每站引用实际产物片段', () => {
  assert.deepEqual(
    TOOLCHAIN_STAGES.map((s) => s.name),
    ['预处理', '编译', '汇编', '链接'],
  );

  for (let i = 1; i < TOOLCHAIN_STAGES.length; i++) {
    assert.equal(TOOLCHAIN_STAGES[i].input, TOOLCHAIN_STAGES[i - 1].output, `${TOOLCHAIN_STAGES[i].id} 的输入应等于上一阶段的输出`);
  }
  assert.equal(TOOLCHAIN_STAGES[0].input, 'hello.cpp');
  assert.equal(TOOLCHAIN_STAGES[3].output, 'hello');
  assert.deepEqual(TOOLCHAIN_STAGES.map((stage) => stage.output), ['hello.ii', 'hello.s', 'hello.o', 'hello']);
  for (const {specimen} of TOOLCHAIN_STAGES) assert.ok(specimen.length > 0);
  assert.equal(TOOLCHAIN_PROVENANCE.targetTriple, 'x86_64-linux-gnu');
});

test('x86-64 解码器从 main() 的 20 个真实字节解出 7 条指令，与 objdump 原文逐条一致', () => {
  assert.equal(MAIN_BYTES.length, 20);
  const prog = decodeX86(MAIN_BYTES, MAIN_ENTRY_ADDR, {[HELLO_CPU_ENTRY_ADDR]: 'hello_cpu'});
  assert.equal(prog.length, 7);
  assert.equal(prog.reduce((sum, x) => sum + x.bytes.length, 0), MAIN_BYTES.length);
  assert.deepEqual(
    prog.map((x) => x.addr),
    [0x1163, 0x1167, 0x1168, 0x116b, 0x1170, 0x1175, 0x1176],
  );
  const squash = (s) => s.replace(/\s+/g, '');
  prog.forEach((instr, i) => {
    const [rawBytes, ...rest] = MAIN_OBJDUMP_INTEL[i].trim().split(/\s{2,}/);
    assert.equal(rawBytes, instr.bytes.map((b) => b.toString(16).padStart(2, '0')).join(' '), `bytes #${i}`);
    // objdump 与屏幕上的 call 都带 <符号> 注记，数值地址在尖括号之前
    const objdumpText = rest.join(' ').split('<')[0];
    assert.equal(squash(instr.text).split('<')[0], squash(objdumpText), `mnemonic #${i}`);
  });
  // 屏幕上用函数名代替裸地址：hello_cpu 是源码里写的函数，mangled 名不进画面
  assert.equal(prog.find((x) => x.effect === 'call').text, 'call   1149 <hello_cpu>');
  assert.deepEqual(MAIN_INSTRUCTIONS, prog);
  // 不给符号表时只输出数值地址
  assert.equal(decodeX86(MAIN_BYTES, MAIN_ENTRY_ADDR)[3].text, 'call   1149');
});

test('call 指令的 rel32 解出的目标地址等于 hello_cpu 入口；写出的两行源码各对应一条指令', () => {
  const call = MAIN_INSTRUCTIONS.find((x) => x.effect === 'call');
  assert.ok(call);
  assert.equal(call.relTarget, HELLO_CPU_ENTRY_ADDR);
  assert.equal(call.relTarget, 0x116b + 5 + (0xffffffd9 - 0x100000000));
  for (const [line, effect] of Object.entries(X86_EFFECT_OF_CPP_LINE)) {
    const match = MAIN_INSTRUCTIONS.filter((x) => x.effect === effect);
    assert.equal(match.length, 1, `effect ${effect} 应恰好对应一条指令`);
    assert.equal(Number(line), CPP_LINE_OF[effect === 'call' ? 'helloCpuCall' : 'returnZero']);
  }
  assert.deepEqual(
    MAIN_INSTRUCTIONS.map((x) => x.effect),
    ['entry-mark', 'prologue', 'prologue', 'call', 'return-value', 'epilogue', 'return'],
  );
});

test('解码器遇到表外 opcode 显式报错，不做猜测', () => {
  assert.throws(() => decodeX86([0x0f, 0x0b], 0x1000), /未实现的 opcode 0xf/);
  assert.throws(() => decodeX86([0x48, 0x89, 0x05, 0, 0, 0, 0], 0x1000), /未实现的 opcode/);
});

test('ISA 控制流进入 hello_cpu，在其中调用 puts，按实际返回地址回到 main', () => {
  const run = simulateFetchExecute();
  const steps = run.steps;
  assert.equal(steps.length, 16);
  assert.equal(steps[0].pc, MAIN_ENTRY_ADDR);
  assert.deepEqual(steps.filter(({event}) => event).map(({pc, event}) => [pc, event]), [
    [0x116b, 'call-hello-cpu'],
    [0x115b, 'call-puts'],
    [0x1162, 'return-to-main'],
    [0x1176, 'return-to-runtime'],
  ]);
  assert.equal(steps[4].pc, HELLO_CPU_ENTRY_ADDR);
  assert.equal(steps[4].functionName, 'hello_cpu');
  assert.equal(steps[13].pc, 0x1170);
  assert.equal(steps[13].functionName, 'main');
  assert.equal(run.returnValue, 0);
  assert.deepEqual(run.stdout, ['Hello from CPU']);
});
