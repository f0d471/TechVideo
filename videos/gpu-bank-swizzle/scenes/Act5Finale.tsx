import React from 'react';
import {CeramicCard, HeroHeading, StageBeat} from '../../../src/core/motion';
import {useTheme} from '../../../src/core/theme';
import {useTimeline} from '../../../src/core/timeline';

export const Act5Finale: React.FC = () => {
  const theme = useTheme();
  const {springAt} = useTimeline();

  // Beat 5A springs
  const writeLit = springAt('code_write', -6, 'smooth');
  const readLit = springAt('code_read', -6, 'smooth');

  // Beat 5B springs
  const winnerFocus = springAt('summary_swizzle', -6, 'smooth');

  return (
    <>
      {/* Beat 5A: Single Hero — Clean Light-Mode Porcelain CUDA Implementation */}
      <StageBeat from="act5_finale" to="summary_table">
        <HeroHeading
          kicker="CUDA IMPLEMENTATION"
          title="落到代码：对称的两处异或下标"
          subtitle="全程仅增加一条单周期 ALU 异或指令，零额外显存占用"
          marginBottom={42}
        />

        <CeramicCard
          style={{
            width: 1260,
            padding: '44px 58px',
            fontFamily: theme.fonts.mono,
            fontSize: 27,
            lineHeight: 1.95,
            color: theme.ink,
          }}
        >
          <div style={{color: theme.inkMuted, fontSize: 22}}>
            __shared__ float tile[32][32]; // 128B 对齐 · 0B 浪费
          </div>

          <div style={{marginTop: 18}}>
            <span style={{color: theme.inkSecondary}}>tile[ty][</span>
            <span
              style={{
                padding: '4px 14px',
                borderRadius: 11,
                backgroundColor: writeLit > 0.2 ? theme.accentPrimary : '#F1F5F9',
                color: writeLit > 0.2 ? '#FFFFFF' : theme.ink,
                fontWeight: 700,
                boxShadow: writeLit > 0.2 ? '0 8px 20px rgba(0, 102, 255, 0.28)' : 'none',
              }}
            >
              tx ^ ty
            </span>
            <span style={{color: theme.inkSecondary}}>]</span> = A[row * N + col];
          </div>

          <div style={{color: theme.inkMuted, fontSize: 23, margin: '8px 0'}}>__syncthreads();</div>

          <div>
            B[col * M + row] = <span style={{color: theme.inkSecondary}}>tile[tx][</span>
            <span
              style={{
                padding: '4px 14px',
                borderRadius: 11,
                backgroundColor: readLit > 0.2 ? theme.accentTertiary : '#F1F5F9',
                color: readLit > 0.2 ? '#FFFFFF' : theme.ink,
                fontWeight: 700,
                boxShadow: readLit > 0.2 ? '0 8px 20px rgba(5, 150, 105, 0.26)' : 'none',
              }}
            >
              ty ^ tx
            </span>
            <span style={{color: theme.inkSecondary}}>]</span>;
          </div>
        </CeramicCard>
      </StageBeat>

      {/* Beat 5B: Single Hero — Spacious 3-Column Keynote Comparison Sheet */}
      <StageBeat from="summary_table" to="closing_brand">
        <HeroHeading
          kicker="ARCHITECTURE COMPARISON"
          kickerColor={theme.accentTertiary}
          title="三种片上共享内存布局方案终极对比"
          marginBottom={40}
        />

        <div
          style={{
            width: 1380,
            display: 'grid',
            gridTemplateColumns: '0.85fr 1fr 1fr 1.18fr',
            gap: 20,
            alignItems: 'stretch',
          }}
        >
          {/* Dimension Labels Column */}
          <div style={{display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '84px 12px 28px'}}>
            {['按列转置延迟', '额外 SRAM 开销', '128B 向量化对齐'].map((dim) => (
              <div key={dim} style={{fontSize: 22, fontWeight: 600, color: theme.inkSecondary, height: 68, display: 'flex', alignItems: 'center'}}>
                {dim}
              </div>
            ))}
          </div>

          {/* Option 1: Naive [32][32] */}
          <CeramicCard
            style={{
              padding: '28px 30px',
              opacity: winnerFocus > 0.3 ? 0.58 : 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{fontSize: 23, fontWeight: 700, color: theme.ink, marginBottom: 24}}>
              朴素数组 [32][32]
            </div>
            <div style={{height: 68, display: 'flex', alignItems: 'center', fontFamily: theme.fonts.mono, fontSize: 22, fontWeight: 700, color: theme.accentWarn}}>
              32 周期 · 撞车
            </div>
            <div style={{height: 68, display: 'flex', alignItems: 'center', fontFamily: theme.fonts.mono, fontSize: 22, color: theme.ink}}>
              0 Bytes
            </div>
            <div style={{height: 68, display: 'flex', alignItems: 'center', fontFamily: theme.fonts.mono, fontSize: 22, color: theme.ink}}>
              128B 对齐
            </div>
          </CeramicCard>

          {/* Option 2: +1 Padding [32][33] */}
          <CeramicCard
            style={{
              padding: '28px 30px',
              opacity: winnerFocus > 0.3 ? 0.58 : 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{fontSize: 23, fontWeight: 700, color: theme.ink, marginBottom: 24}}>
              +1 填充 [32][33]
            </div>
            <div style={{height: 68, display: 'flex', alignItems: 'center', fontFamily: theme.fonts.mono, fontSize: 22, color: theme.ink}}>
              1 周期 · 无冲突
            </div>
            <div style={{height: 68, display: 'flex', alignItems: 'center', fontFamily: theme.fonts.mono, fontSize: 22, fontWeight: 700, color: '#D97706'}}>
              +128 B / 分块
            </div>
            <div style={{height: 68, display: 'flex', alignItems: 'center', fontFamily: theme.fonts.mono, fontSize: 22, fontWeight: 700, color: theme.accentWarn}}>
              132B 错位报错
            </div>
          </CeramicCard>

          {/* Option 3: Winner — XOR Swizzling */}
          <CeramicCard
            style={{
              padding: '28px 34px',
              backgroundColor: winnerFocus > 0.2 ? '#FFFFFF' : '#FFFFFF',
              border: `2.5px solid ${winnerFocus > 0.2 ? theme.accentTertiary : theme.border}`,
              boxShadow:
                winnerFocus > 0.2
                  ? '0 28px 70px rgba(5, 150, 105, 0.16), 0 6px 20px rgba(5, 150, 105, 0.08)'
                  : theme.shadowCard,
              transform: `scale(${1 + 0.025 * winnerFocus})`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{fontSize: 24, fontWeight: 700, color: theme.accentTertiary, marginBottom: 24}}>
              XOR Swizzling
            </div>
            <div style={{height: 68, display: 'flex', alignItems: 'center', fontFamily: theme.fonts.mono, fontSize: 23, fontWeight: 700, color: theme.accentTertiary}}>
              1 周期 · 100% 带宽
            </div>
            <div style={{height: 68, display: 'flex', alignItems: 'center', fontFamily: theme.fonts.mono, fontSize: 23, fontWeight: 700, color: theme.ink}}>
              0 Bytes 零开销
            </div>
            <div style={{height: 68, display: 'flex', alignItems: 'center', fontFamily: theme.fonts.mono, fontSize: 23, fontWeight: 700, color: theme.accentTertiary}}>
              128B 完美对齐
            </div>
          </CeramicCard>
        </div>
      </StageBeat>

      {/* Beat 5C: Serene Daylight Keynote Closing Lockup */}
      <StageBeat from="closing_brand" fadeOutFrames={1}>
        <CeramicCard
          style={{
            padding: '26px 52px',
            fontFamily: theme.fonts.mono,
            fontSize: 54,
            fontWeight: 700,
            color: theme.ink,
            display: 'flex',
            alignItems: 'center',
            gap: 18,
          }}
        >
          <span>col</span>
          <span
            style={{
              padding: '2px 18px',
              borderRadius: 14,
              backgroundColor: theme.accentPrimarySoft,
              color: theme.accentPrimary,
            }}
          >
            ^
          </span>
          <span>row</span>
        </CeramicCard>

        <div
          style={{
            marginTop: 40,
            fontFamily: theme.fonts.display,
            fontSize: 46,
            fontWeight: 700,
            letterSpacing: '-0.03em',
            color: theme.ink,
          }}
        >
          零空间浪费 · 128B 完美对齐 · 100% 满带宽
        </div>

        <div style={{marginTop: 28, display: 'flex', gap: 18}}>
          {['NVIDIA CUTLASS', 'OpenAI Triton', 'FlashAttention'].map((lib) => (
            <div
              key={lib}
              style={{
                padding: '10px 26px',
                borderRadius: 999,
                backgroundColor: '#FFFFFF',
                border: `1px solid ${theme.border}`,
                boxShadow: theme.shadowTile,
                fontFamily: theme.fonts.display,
                fontSize: 22,
                fontWeight: 600,
                color: theme.accentPrimary,
              }}
            >
              {lib}
            </div>
          ))}
        </div>
      </StageBeat>
    </>
  );
};
