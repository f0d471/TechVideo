import React from 'react';
import {CeramicCard, HeroHeading, StageBeat} from '../../../src/core/motion';
import {useTheme} from '../../../src/core/theme';
import {useTimeline} from '../../../src/core/timeline';

export const Act3PaddingTrap: React.FC = () => {
  const theme = useTheme();
  const {springAt} = useTimeline();

  // Beat 3A springs
  const padColIn = springAt('pad_intro', 0, 'smooth');
  const shiftAmt = springAt('pad_shift', -6, 'smooth');

  // Beat 3B springs
  const wasteIn = springAt('pad_waste', -6, 'smooth');
  const misalignIn = springAt('pad_misalign', -6, 'smooth');
  const tcFailIn = springAt('pad_tc_fail', -6, 'snappy');

  return (
    <>
      {/* Beat 3A: Textbook +1 Column Padding (`tile[32][33]`) Shifting Rows Diagonally */}
      <StageBeat from="act3_padding" to="pad_trap">
        <HeroHeading
          kicker="TEXTBOOK WORKAROUND"
          title={
            <>
              传统加一列填充：
              <span style={{fontFamily: theme.fonts.mono, color: theme.accentPrimary}}>float tile[32][33]</span>
            </>
          }
          subtitle={
            shiftAmt > 0.35
              ? '每行末尾多垫 1 个元素，同列起始 Bank 依次顺移错开'
              : '未填充前：第 0 列全部拥堵在 Bank 0'
          }
          marginBottom={38}
        />

        <div style={{display: 'flex', flexDirection: 'column', gap: 12}}>
          {/* Column Headers */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '96px repeat(5, 132px) 56px 148px',
              gap: 14,
              alignItems: 'center',
              fontFamily: theme.fonts.mono,
              fontSize: 18,
              fontWeight: 600,
              color: theme.inkSecondary,
              textAlign: 'center',
            }}
          >
            <div />
            {[0, 1, 2, 3, 4].map((c) => (
              <div
                key={c}
                style={{
                  color: c === 0 ? theme.ink : theme.inkMuted,
                  fontWeight: c === 0 ? 700 : 500,
                }}
              >
                Col {c}
              </div>
            ))}
            <div style={{color: theme.inkMuted}}>···</div>
            <div style={{color: '#D97706', opacity: padColIn, fontWeight: 700}}>Col 32 (Pad)</div>
          </div>

          {/* 5 Clean Macro Matrix Rows */}
          {[0, 1, 2, 3, 4].map((r) => (
            <div
              key={r}
              style={{
                display: 'grid',
                gridTemplateColumns: '96px repeat(5, 132px) 56px 148px',
                gap: 14,
                alignItems: 'center',
              }}
            >
              <div
                style={{
                  fontFamily: theme.fonts.mono,
                  fontSize: 19,
                  fontWeight: 600,
                  color: theme.inkSecondary,
                  textAlign: 'right',
                  paddingRight: 8,
                }}
              >
                Row {r}
              </div>

              {[0, 1, 2, 3, 4].map((c) => {
                const bank = shiftAmt > 0.4 ? (r + c) % 32 : c;
                const isCol0 = c === 0;
                const dimmed = !isCol0 && shiftAmt > 0.4;
                return (
                  <div
                    key={c}
                    style={{
                      height: 66,
                      borderRadius: 16,
                      backgroundColor: isCol0
                        ? shiftAmt > 0.4
                          ? theme.accentPrimarySoft
                          : theme.accentWarnSoft
                        : '#FFFFFF',
                      border: `2px solid ${
                        isCol0
                          ? shiftAmt > 0.4
                            ? theme.accentPrimary
                            : theme.accentWarn
                          : 'rgba(15, 23, 42, 0.08)'
                      }`,
                      boxShadow: theme.shadowTile,
                      opacity: dimmed ? 0.34 : 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: theme.fonts.mono,
                      fontSize: 22,
                      fontWeight: isCol0 ? 700 : 500,
                      color: isCol0
                        ? shiftAmt > 0.4
                          ? theme.accentPrimary
                          : theme.accentWarn
                        : theme.ink,
                    }}
                  >
                    Bank {bank}
                  </div>
                );
              })}

              <div style={{textAlign: 'center', fontFamily: theme.fonts.mono, fontSize: 20, color: theme.inkMuted}}>
                ···
              </div>

              {/* +1 Unused Padding Cell */}
              <div
                style={{
                  height: 66,
                  borderRadius: 16,
                  backgroundColor: '#FFFBEB',
                  border: '2px dashed #F59E0B',
                  opacity: padColIn,
                  transform: `translateX(${(1 - padColIn) * 18}px)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: theme.fonts.mono,
                  fontSize: 17,
                  fontWeight: 700,
                  color: '#D97706',
                }}
              >
                +4B 空置
              </div>
            </div>
          ))}
        </div>
      </StageBeat>

      {/* Beat 3B: Single Hero — Linear 128-Byte Hardware Memory Alignment Fracture */}
      <StageBeat from="pad_trap" to="act4_swizzle">
        <HeroHeading
          kicker="ALIGNMENT FAULT"
          kickerColor={theme.accentWarn}
          title="现代算子的死穴：132 字节跨度打碎硬件对齐"
          subtitle="每行多出 4 字节废列，导致下一行起点偏离 16B / 128B 硬件边界"
          marginBottom={54}
        />

        <CeramicCard style={{width: 1380, padding: '48px 56px'}}>
          {/* Top Hardware 128-Byte Boundary Markers */}
          <div
            style={{
              position: 'relative',
              height: 54,
              fontFamily: theme.fonts.mono,
              fontSize: 19,
              fontWeight: 700,
            }}
          >
            <div style={{position: 'absolute', left: 0, color: theme.accentPrimary}}>
              0 B · 对齐起点
            </div>
            <div
              style={{
                position: 'absolute',
                left: '44%',
                transform: 'translateX(-100%)',
                paddingRight: 16,
                color: theme.ink,
              }}
            >
              128 B 硬件对齐边界 ↓
            </div>
            <div
              style={{
                position: 'absolute',
                left: '52.5%',
                paddingLeft: 16,
                color: theme.accentWarn,
                opacity: misalignIn,
              }}
            >
              ↓ 132 B · Row 1 错位起点 (+4B)
            </div>
          </div>

          {/* Giant Tactile Physical Memory Strip */}
          <div style={{position: 'relative', padding: '12px 0'}}>
            {/* Crisp Vertical 128B Hardware Stencil Line */}
            <div
              style={{
                position: 'absolute',
                left: '44%',
                top: -8,
                bottom: -8,
                width: 3,
                backgroundColor: theme.ink,
                zIndex: 3,
                borderRadius: 2,
              }}
            />

            <div
              style={{
                display: 'flex',
                height: 112,
                borderRadius: 22,
                overflow: 'hidden',
                border: '1.5px solid rgba(15, 23, 42, 0.1)',
                backgroundColor: '#F8FAFC',
              }}
            >
              {/* Row 0: 128 Bytes Clean */}
              <div
                style={{
                  width: '44%',
                  backgroundColor: theme.accentPrimarySoft,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <div style={{fontFamily: theme.fonts.mono, fontSize: 24, fontWeight: 700, color: theme.accentPrimary}}>
                  Row 0 有效数据
                </div>
                <div style={{fontFamily: theme.fonts.mono, fontSize: 17, color: theme.inkSecondary, marginTop: 4}}>
                  32 × 4B = 128 Bytes (完美对齐)
                </div>
              </div>

              {/* +4B Padding Wedge */}
              <div
                style={{
                  width: '8.5%',
                  backgroundColor: '#FEF3C7',
                  borderLeft: '2px dashed #F59E0B',
                  borderRight: `3px solid ${theme.accentWarn}`,
                  opacity: Math.max(0.25, wasteIn),
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <div style={{fontFamily: theme.fonts.mono, fontSize: 21, fontWeight: 700, color: '#D97706'}}>
                  +4B
                </div>
                <div style={{fontSize: 14, fontWeight: 600, color: '#B45309'}}>废列</div>
              </div>

              {/* Row 1: Shifted to 132B -> Misaligned! */}
              <div
                style={{
                  flex: 1,
                  backgroundColor: misalignIn > 0.2 ? theme.accentWarnSoft : '#F1F5F9',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <div
                  style={{
                    fontFamily: theme.fonts.mono,
                    fontSize: 24,
                    fontWeight: 700,
                    color: misalignIn > 0.2 ? theme.accentWarn : theme.ink,
                  }}
                >
                  Row 1 起始于 132 B
                </div>
                <div
                  style={{
                    fontFamily: theme.fonts.mono,
                    fontSize: 17,
                    color: misalignIn > 0.2 ? theme.accentWarn : theme.inkSecondary,
                    marginTop: 4,
                  }}
                >
                  偏离 16B / 128B 整数倍边界
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Fault Callout — Crisp Single Line */}
          <div
            style={{
              marginTop: 36,
              display: 'flex',
              justifyContent: 'center',
              opacity: Math.max(0.15, tcFailIn),
              transform: `scale(${0.96 + 0.04 * tcFailIn})`,
            }}
          >
            <div
              style={{
                padding: '14px 32px',
                borderRadius: 999,
                backgroundColor: theme.accentWarnSoft,
                border: `1.5px solid rgba(225, 29, 72, 0.3)`,
                color: theme.accentWarn,
                fontFamily: theme.fonts.mono,
                fontSize: 21,
                fontWeight: 700,
              }}
            >
              float4 向量化指令 (16B)  ·  Tensor Core ldmatrix (128B)  →  直接报错失效
            </div>
          </div>
        </CeramicCard>
      </StageBeat>
    </>
  );
};
