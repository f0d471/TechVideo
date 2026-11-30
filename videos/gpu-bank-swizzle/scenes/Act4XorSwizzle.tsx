import React from 'react';
import {CeramicCard, HeroHeading, StageBeat} from '../../../src/core/motion';
import {useTheme} from '../../../src/core/theme';
import {useTimeline} from '../../../src/core/timeline';

export const Act4XorSwizzle: React.FC = () => {
  const theme = useTheme();
  const {f, at, springAt} = useTimeline();

  // Beat 4A springs
  const revealIn = springAt('swizzle_reveal', -6, 'smooth');
  const formulaIn = springAt('swizzle_formula', -8, 'snappy');

  // Beat 4B springs
  const rowFocus = f >= at('bijection_row') && f < at('bijection_col');
  const colFocus = f >= at('bijection_col');
  const all32In = springAt('all_32_green', -8, 'smooth');

  const inspectRow = 1;
  const inspectCol = 2;

  return (
    <>
      {/* Beat 4A: Keynote Typography & Formula Reveal */}
      <StageBeat from="act4_swizzle" to="zoom_8x8">
        {/* Three Crisp Requirement Pills */}
        <div style={{display: 'flex', gap: 18, marginBottom: 42}}>
          {['0 Bytes 额外空间', '128 Bytes 严丝合缝对齐', '行与列双向零冲突'].map((label) => (
            <div
              key={label}
              style={{
                padding: '10px 24px',
                borderRadius: 999,
                backgroundColor: '#FFFFFF',
                border: `1px solid ${theme.border}`,
                boxShadow: theme.shadowTile,
                fontSize: 20,
                fontWeight: 600,
                color: theme.inkSecondary,
              }}
            >
              {label}
            </div>
          ))}
        </div>

        {/* Hero Title */}
        <div
          style={{
            opacity: Math.max(0.12, revealIn),
            transform: `translateY(${(1 - revealIn) * 16}px)`,
            textAlign: 'center',
          }}
        >
          <div
            style={{
              fontFamily: theme.fonts.display,
              fontSize: 82,
              fontWeight: 700,
              letterSpacing: '-0.04em',
              color: theme.ink,
              lineHeight: 1.08,
            }}
          >
            XOR Swizzling
          </div>
          <div style={{fontSize: 28, color: theme.inkSecondary, marginTop: 12, fontWeight: 500}}>
            不改变 <span style={{fontFamily: theme.fonts.mono, color: theme.ink}}>tile[32][32]</span> 物理形状，仅在寻址时做一次位异或置换
          </div>
        </div>

        {/* Tactile Porcelain Formula Card */}
        <CeramicCard
          style={{
            marginTop: 46,
            padding: '28px 58px',
            opacity: formulaIn,
            transform: `scale(${0.94 + 0.06 * formulaIn})`,
            display: 'flex',
            alignItems: 'center',
            gap: 20,
            fontFamily: theme.fonts.mono,
            fontSize: 44,
            fontWeight: 700,
            color: theme.ink,
          }}
        >
          <span>phys_col</span>
          <span style={{color: theme.inkMuted}}>=</span>
          <span style={{color: theme.accentPrimary}}>col</span>
          <span
            style={{
              padding: '4px 18px',
              borderRadius: 14,
              backgroundColor: theme.accentPrimarySoft,
              color: theme.accentPrimary,
            }}
          >
            ^
          </span>
          <span style={{color: theme.accentTertiary}}>row</span>
        </CeramicCard>
      </StageBeat>

      {/* Beat 4B: Single Centered 8x8 Ceramic Tile Grid with Selective Rack-Focus Spotlight */}
      <StageBeat from="zoom_8x8" to="act5_finale">
        <HeroHeading
          kicker="phys_col = col ^ row"
          kickerColor={colFocus ? theme.accentTertiary : theme.accentPrimary}
          title={
            colFocus
              ? '纵向读取第 2 列：B0 — B7 同样不重不漏，零冲突通过'
              : rowFocus
                ? '横向读取第 1 行：成对异或交换，依然占满 B0 — B7'
                : '8×8 局部放大：异或双射重排后的物理 Bank 编号'
          }
          marginBottom={28}
        />

        {/* Centered Single-Hero 8x8 Matrix — No Competing Side Columns! */}
        <div style={{display: 'flex', flexDirection: 'column', gap: 10}}>
          {/* Column Headers */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '88px repeat(8, 102px)',
              gap: 10,
              alignItems: 'center',
              textAlign: 'center',
              fontFamily: theme.fonts.mono,
              fontSize: 17,
              fontWeight: 600,
            }}
          >
            <div />
            {Array.from({length: 8}, (_, c) => {
              const activeCol = colFocus && c === inspectCol;
              const dimHeader = colFocus && c !== inspectCol;
              return (
                <div
                  key={c}
                  style={{
                    color: activeCol ? theme.accentTertiary : theme.inkSecondary,
                    fontWeight: activeCol ? 700 : 600,
                    opacity: dimHeader ? 0.3 : 1,
                  }}
                >
                  col {c}
                </div>
              );
            })}
          </div>

          {/* 8 Rows of Tactile Porcelain Bank Tiles */}
          {Array.from({length: 8}, (_, r) => {
            const activeRow = rowFocus && r === inspectRow;
            const dimRowLabel = rowFocus && r !== inspectRow;
            return (
              <div
                key={r}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '88px repeat(8, 102px)',
                  gap: 10,
                  alignItems: 'center',
                }}
              >
                <div
                  style={{
                    fontFamily: theme.fonts.mono,
                    fontSize: 17,
                    fontWeight: activeRow ? 700 : 600,
                    color: activeRow ? theme.accentPrimary : theme.inkSecondary,
                    opacity: dimRowLabel ? 0.3 : 1,
                    textAlign: 'right',
                    paddingRight: 10,
                  }}
                >
                  row {r}
                </div>

                {Array.from({length: 8}, (_, c) => {
                  const bank = c ^ r;
                  const isRowLit = rowFocus && r === inspectRow;
                  const isColLit = colFocus && c === inspectCol;
                  const dimmed = (rowFocus && !isRowLit) || (colFocus && !isColLit);

                  let bg = '#FFFFFF';
                  let border = 'rgba(15, 23, 42, 0.085)';
                  let fg = theme.ink;
                  let shadow = theme.shadowTile;

                  if (isColLit) {
                    bg = theme.accentTertiary;
                    border = theme.accentTertiary;
                    fg = '#FFFFFF';
                    shadow = '0 10px 24px rgba(5, 150, 105, 0.28)';
                  } else if (isRowLit) {
                    bg = theme.accentPrimary;
                    border = theme.accentPrimary;
                    fg = '#FFFFFF';
                    shadow = '0 10px 24px rgba(0, 102, 255, 0.28)';
                  }

                  return (
                    <div
                      key={c}
                      style={{
                        height: 58,
                        borderRadius: 14,
                        backgroundColor: bg,
                        border: `1.5px solid ${border}`,
                        boxShadow: dimmed ? 'none' : shadow,
                        opacity: dimmed ? 0.26 : 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: theme.fonts.mono,
                        fontSize: 22,
                        fontWeight: 700,
                        color: fg,
                      }}
                    >
                      B{bank}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* Crisp Bottom Bijection Confirmation Badge */}
        {all32In > 0.05 ? (
          <div
            style={{
              marginTop: 24,
              padding: '10px 28px',
              borderRadius: 999,
              backgroundColor: theme.accentTertiarySoft,
              border: '1.5px solid rgba(5, 150, 105, 0.3)',
              color: theme.accentTertiary,
              fontFamily: theme.fonts.mono,
              fontSize: 19,
              fontWeight: 700,
              opacity: all32In,
              transform: `translateY(${(1 - all32In) * 10}px)`,
            }}
          >
            推广至 32×32：单周期同时激活全部 32 个物理 Bank · 100% 满带宽
          </div>
        ) : null}
      </StageBeat>
    </>
  );
};
