import React from 'react';
import {CeramicCard, HeroHeading, StageBeat} from '../../../src/core/motion';
import {useTimeline} from '../../../src/core/timeline';
import {
  BankArray32View,
  MONO,
  OBJ_COLORS as C,
  SANS,
  SvgDefs,
  SvgText as T,
} from '../model/objects';
import {BANKS, LAYOUTS, Layout, N, arbitrate, bankImage, place, warpRequest} from '../model/sim';

export const Act5Finale: React.FC = () => {
  const {fps, progress} = useTimeline();

  const writeHi = progress('code_write', fps * 0.5);
  const readHi = progress('code_read', fps * 0.5);

  const layouts: Layout[] = ['rowMajor', 'padded', 'xor'];
  const cw = 15.5;
  const ch = 14.2;
  const span = cw * BANKS;
  const gap = 58;

  return (
    <>
      {/* ── Beat 8A：回到 CUDA 代码：只改两个异或下标 ── */}
      <StageBeat from="seg8_code" to="final_summary">
        <HeroHeading
          kicker="工程落地 · 零额外开销的 CUDA 写法"
          title="回到 CUDA 代码：不改声明、不浪费字节，只加两次异或"
          subtitle="写入与转置读回使用同一套列异或行映射规则"
          marginBottom={30}
        />
        <CeramicCard style={{padding: '44px 64px', width: 1320}}>
          <div
            style={{
              fontFamily: MONO,
              fontSize: 32,
              lineHeight: 1.9,
              color: C.ink,
            }}
          >
            <div style={{color: C.ink2}}>
              __shared__ float tile[32][32];{' '}
              <span style={{fontSize: 21, color: C.muted}}>
                // 严格 4096 B · 128 B 对齐
              </span>
            </div>

            <div
              style={{
                marginTop: 10,
                padding: '8px 18px',
                marginLeft: -18,
                borderRadius: 14,
                background: writeHi > 0.1 ? C.cobaltSoft : 'transparent',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span>
                tile[ty][
                <strong style={{color: C.cobalt}}>tx ^ ty</strong>] = reg_in;
              </span>
              <span
                style={{
                  fontFamily: SANS,
                  fontSize: 20,
                  fontWeight: 700,
                  color: C.cobalt,
                  opacity: writeHi,
                }}
              >
                按行写入 · 1 拍无冲突
              </span>
            </div>

            <div style={{color: C.ink2, marginTop: 10}}>__syncthreads();</div>

            <div
              style={{
                marginTop: 10,
                padding: '8px 18px',
                marginLeft: -18,
                borderRadius: 14,
                background: readHi > 0.1 ? C.greenSoft : 'transparent',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span>
                reg_out = tile[tx][
                <strong style={{color: C.green}}>ty ^ tx</strong>];
              </span>
              <span
                style={{
                  fontFamily: SANS,
                  fontSize: 20,
                  fontWeight: 700,
                  color: C.green,
                  opacity: readHi,
                }}
              >
                转置按列读回 · 1 拍无冲突
              </span>
            </div>
          </div>
        </CeramicCard>
      </StageBeat>

      {/* ── Beat 8B：全片收束：同一组 32 个 Bank 上的三种布局终极对照 ── */}
      <StageBeat from="final_summary">
        <HeroHeading
          kicker="全片总结 · 同一块 32-Bank 单端口阵列"
          kickerColor={C.green}
          title="同一块单端口 SRAM 阵列，三种地址映射的终极对照"
          marginBottom={20}
        />
        <CeramicCard style={{padding: '28px 42px'}}>
          <svg
            width={3 * span + 2 * gap + 40}
            height={625}
            viewBox={`0 0 ${3 * span + 2 * gap + 40} 625`}
          >
            <SvgDefs />
            {layouts.map((L, k) => {
              const x = 20 + k * (span + gap);
              const y = 52;
              const n = arbitrate(warpRequest(L, 'col', 2)).length;
              const aligned = Array.from({length: N}, (_, r) =>
                Math.min(...Array.from({length: N}, (_, c) => place(L, r, c).byte)),
              ).every((b, r) => b === r * 128);
              const lines = bankImage(L).length;
              const isXor = L === 'xor';
              return (
                <g key={L} opacity={isXor ? 1 : 0.78}>
                  <T x={x} y={y - 18} s={20} w={700} m c={isXor ? C.green : C.ink}>
                    {LAYOUTS[L].decl}
                  </T>
                  <T x={x + span} y={y - 18} s={17} a="end" m c={C.ink2}>
                    {LAYOUTS[L].index}
                  </T>
                  <BankArray32View
                    layout={L}
                    x={x}
                    y={y}
                    cw={cw}
                    ch={ch}
                    gap={1.4}
                    hlCol={2}
                  />
                  <T
                    x={x}
                    y={y + 33 * ch + 40}
                    s={23}
                    w={700}
                    c={n === 1 ? C.green : C.red}
                  >
                    {`竖读第 2 列：${n} 拍完成`}
                  </T>
                  <T
                    x={x}
                    y={y + 33 * ch + 72}
                    s={17.5}
                    c={aligned ? C.ink2 : C.red}
                    w={aligned ? 500 : 700}
                  >
                    {aligned ? '✓ 每行起点严格 128 B 对齐' : '✗ 行起点偏离 128 B 边界（132 B）'}
                  </T>
                  <T x={x} y={y + 33 * ch + 100} s={17.5} c={C.ink2}>
                    {`占用 ${lines} 条字线${lines > 32 ? '（多耗 128 B）' : '（零额外空间）'}`}
                  </T>
                </g>
              );
            })}
          </svg>

          <div
            style={{
              marginTop: 14,
              paddingTop: 16,
              borderTop: `1px solid ${C.hair}`,
              display: 'flex',
              justifyContent: 'center',
              gap: 18,
              fontFamily: MONO,
              fontSize: 15,
            }}
          >
            {['NVIDIA CUTLASS CuTe', 'OpenAI Triton', 'FlashAttention-2 / 3'].map(
              (fw) => (
                <span
                  key={fw}
                  style={{
                    padding: '7px 16px',
                    borderRadius: 999,
                    background: C.greenSoft,
                    color: C.green,
                    fontWeight: 700,
                  }}
                >
                  {fw}
                </span>
              ),
            )}
          </div>
        </CeramicCard>
      </StageBeat>
    </>
  );
};
