import React from 'react';
import {CeramicCard, HeroHeading, StageBeat} from '../../../src/core/motion';
import {useTheme} from '../../../src/core/theme';
import {useTimeline} from '../../../src/core/timeline';

export const Act1Paradox: React.FC = () => {
  const theme = useTheme();
  const {f, at, springAt, progress} = useTimeline();

  const swapFocus = progress(900, 22);
  const colCrash = springAt('col_crash', -6, 'smooth');
  const colStep = colCrash > 0.4 ? Math.floor(((f - at('col_crash')) / 9) % 8) : 0;

  return (
    <>
      {/* Beat 1A: Single Hero — Two Nearly-Identical Lines of Code Stacked Vertically for Instant Comparison */}
      <StageBeat from="act1_start" to="row_fast">
        <HeroHeading
          kicker="THE PARADOX"
          title="几乎一模一样的两行共享内存读取"
          subtitle="同一块片上 SRAM · 完全相同的数据量，仅对调横纵坐标"
          marginBottom={44}
        />

        <CeramicCard
          style={{
            width: 1080,
            padding: '44px 58px',
            display: 'flex',
            flexDirection: 'column',
            gap: 28,
          }}
        >
          {/* Row Access Expression */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '22px 30px',
              borderRadius: 20,
              backgroundColor: swapFocus > 0.1 ? theme.accentPrimarySoft : '#F8FAFC',
              border: `1.5px solid ${swapFocus > 0.1 ? 'rgba(0, 102, 255, 0.25)' : 'rgba(15, 23, 42, 0.06)'}`,
            }}
          >
            <div style={{fontFamily: theme.fonts.mono, fontSize: 36, fontWeight: 600, color: theme.ink}}>
              <span style={{color: theme.inkMuted, fontWeight: 500}}>float a = </span>
              tile[
              <span style={{color: theme.inkSecondary}}>ty</span>
              ][
              <span
                style={{
                  color: theme.accentPrimary,
                  fontWeight: 700,
                  padding: '2px 10px',
                  borderRadius: 10,
                  backgroundColor: swapFocus > 0.1 ? 'rgba(0, 102, 255, 0.12)' : 'transparent',
                }}
              >
                tx
              </span>
              ];
            </div>
            <div style={{fontSize: 21, fontWeight: 600, color: theme.accentPrimary}}>按行连续读取</div>
          </div>

          {/* Column Access Expression */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '22px 30px',
              borderRadius: 20,
              backgroundColor: swapFocus > 0.1 ? theme.accentWarnSoft : '#F8FAFC',
              border: `1.5px solid ${swapFocus > 0.1 ? 'rgba(225, 29, 72, 0.28)' : 'rgba(15, 23, 42, 0.06)'}`,
            }}
          >
            <div style={{fontFamily: theme.fonts.mono, fontSize: 36, fontWeight: 600, color: theme.ink}}>
              <span style={{color: theme.inkMuted, fontWeight: 500}}>float b = </span>
              tile[
              <span
                style={{
                  color: swapFocus > 0.1 ? theme.accentWarn : theme.ink,
                  fontWeight: 700,
                  padding: '2px 10px',
                  borderRadius: 10,
                  backgroundColor: swapFocus > 0.1 ? 'rgba(225, 29, 72, 0.12)' : 'transparent',
                }}
              >
                tx
              </span>
              ][
              <span style={{color: theme.inkSecondary}}>ty</span>
              ];
            </div>
            <div style={{fontSize: 21, fontWeight: 600, color: swapFocus > 0.1 ? theme.accentWarn : theme.inkSecondary}}>
              {swapFocus > 0.1 ? '横纵坐标对调' : '按列转置读取'}
            </div>
          </div>
        </CeramicCard>
      </StageBeat>

      {/* Beat 1B: Stark Editorial Split on Pure White — 1 Cycle vs 32 Cycles */}
      <StageBeat from="row_fast" to="zoom_banks">
        <div
          style={{
            width: 1380,
            display: 'grid',
            gridTemplateColumns: '1fr 1px 1fr',
            alignItems: 'center',
          }}
        >
          {/* Left: 1-Cycle Row Parallel */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              paddingRight: 64,
            }}
          >
            <div
              style={{
                padding: '8px 22px',
                borderRadius: 999,
                backgroundColor: theme.accentPrimarySoft,
                color: theme.accentPrimary,
                fontFamily: theme.fonts.mono,
                fontSize: 24,
                fontWeight: 700,
              }}
            >
              tile[ty][tx]
            </div>

            {/* Clean Open-Air 8x8 Tile Array */}
            <div
              style={{
                marginTop: 34,
                display: 'grid',
                gridTemplateColumns: 'repeat(8, 38px)',
                gap: 8,
              }}
            >
              {Array.from({length: 64}, (_, idx) => {
                const r = Math.floor(idx / 8);
                const lit = r === 2;
                return (
                  <div
                    key={idx}
                    style={{
                      width: 38,
                      height: 28,
                      borderRadius: 7,
                      backgroundColor: lit ? theme.accentPrimary : '#E2E8F0',
                      boxShadow: lit ? '0 6px 18px rgba(0, 102, 255, 0.28)' : 'none',
                    }}
                  />
                );
              })}
            </div>

            <div
              style={{
                marginTop: 38,
                fontFamily: theme.fonts.display,
                fontSize: 112,
                fontWeight: 700,
                letterSpacing: '-0.045em',
                lineHeight: 1,
                color: theme.ink,
              }}
            >
              1 <span style={{fontSize: 40, fontWeight: 600, color: theme.inkSecondary}}>周期</span>
            </div>
            <div style={{marginTop: 14, fontSize: 24, fontWeight: 600, color: theme.accentPrimary}}>
              100% 满带宽并行
            </div>
          </div>

          {/* Delicate Daylight Hairline */}
          <div style={{height: 500, backgroundColor: 'rgba(15, 23, 42, 0.09)'}} />

          {/* Right: 32-Cycle Column Bottleneck (Softly dimmed until `col_crash` pulls focus!) */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              paddingLeft: 64,
              opacity: 0.2 + 0.8 * colCrash,
              transform: `scale(${0.96 + 0.04 * colCrash})`,
            }}
          >
            <div
              style={{
                padding: '8px 22px',
                borderRadius: 999,
                backgroundColor: theme.accentWarnSoft,
                color: theme.accentWarn,
                fontFamily: theme.fonts.mono,
                fontSize: 24,
                fontWeight: 700,
              }}
            >
              tile[tx][ty]
            </div>

            <div
              style={{
                marginTop: 34,
                display: 'grid',
                gridTemplateColumns: 'repeat(8, 38px)',
                gap: 8,
              }}
            >
              {Array.from({length: 64}, (_, idx) => {
                const r = Math.floor(idx / 8);
                const c = idx % 8;
                const activeCell = c === 0 && r === colStep;
                const queuedCol = c === 0 && r !== colStep;
                return (
                  <div
                    key={idx}
                    style={{
                      width: 38,
                      height: 28,
                      borderRadius: 7,
                      backgroundColor: activeCell
                        ? theme.accentWarn
                        : queuedCol
                          ? 'rgba(225, 29, 72, 0.24)'
                          : '#E2E8F0',
                      boxShadow: activeCell ? '0 6px 18px rgba(225, 29, 72, 0.3)' : 'none',
                    }}
                  />
                );
              })}
            </div>

            <div
              style={{
                marginTop: 38,
                fontFamily: theme.fonts.display,
                fontSize: 112,
                fontWeight: 700,
                letterSpacing: '-0.045em',
                lineHeight: 1,
                color: theme.accentWarn,
              }}
            >
              32 <span style={{fontSize: 40, fontWeight: 600, color: theme.accentWarn}}>周期</span>
            </div>
            <div style={{marginTop: 14, fontSize: 24, fontWeight: 600, color: theme.accentWarn}}>
              有效带宽仅剩 3.1%
            </div>
          </div>
        </div>
      </StageBeat>
    </>
  );
};
