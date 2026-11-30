import React from 'react';
import {HeroHeading, StageBeat} from '../../../src/core/motion';
import {useTheme} from '../../../src/core/theme';
import {useTimeline} from '../../../src/core/timeline';

const LANES = 8;

export const Act2CrossbarSim: React.FC = () => {
  const theme = useTheme();
  const {f, at, springAt} = useTimeline();

  // Beat 2A springs
  const threadsAppear = springAt('warp_threads', -8, 'smooth');
  const splitAmt = springAt('split_banks', -6, 'snappy');
  const portLock = springAt('one_port_limit', -6, 'smooth');

  // Beat 2B springs
  const sameBankFocus = springAt('col_same_bank', -8, 'smooth');

  // Beat 2C springs
  const colHit = springAt('sim_col_hit', -6, 'smooth');
  const serializing = f >= at('serialize_32');
  const serialWave = serializing ? (Math.floor((f - at('serialize_32')) / 8) % 32) + 1 : 1;

  // Macro geometry for Beat 2C 8-lane crossbar (+ continuation badge)
  const svgW = 1360;
  const svgH = 440;
  const xStart = 96;
  const lanePitch = 142;
  const laneX = (i: number) => xStart + i * lanePitch;

  return (
    <>
      {/* Beat 2A: Slicing Monolithic SRAM into 32 Independent 4-Byte Banks */}
      <StageBeat from="zoom_banks" to="matrix_32">
        <HeroHeading
          kicker="HARDWARE ARCHITECTURE"
          title={
            splitAmt > 0.35
              ? '32 个独立的物理存储体 (Bank 0 — Bank 31)'
              : '为什么一块片上内存能同时喂饱 32 个线程？'
          }
          subtitle={
            portLock > 0.3
              ? '每个 Bank 每周期仅能服务 1 个独立的 4 字节地址'
              : '连续每 4 字节轮流落入下一个存储体'
          }
          marginBottom={48}
        />

        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34}}>
          {/* Top Row: Representative Warp Threads T0..T7 + ... T31 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 18,
              opacity: threadsAppear,
              transform: `translateY(${(1 - threadsAppear) * 14}px)`,
            }}
          >
            {Array.from({length: LANES}, (_, t) => (
              <div
                key={t}
                style={{
                  width: 124,
                  height: 52,
                  borderRadius: 999,
                  backgroundColor: '#FFFFFF',
                  border: `1.5px solid ${theme.borderHighlight}`,
                  boxShadow: theme.shadowTile,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: theme.fonts.mono,
                  fontSize: 20,
                  fontWeight: 700,
                  color: theme.ink,
                }}
              >
                Thread {t}
              </div>
            ))}
            <div
              style={{
                padding: '0 22px',
                height: 52,
                borderRadius: 999,
                backgroundColor: '#EEF2F6',
                display: 'flex',
                alignItems: 'center',
                fontFamily: theme.fonts.mono,
                fontSize: 18,
                fontWeight: 600,
                color: theme.inkSecondary,
              }}
            >
              ··· T31
            </div>
          </div>

          {/* Physical Slicing SRAM Bar -> 8 Macro Ceramic Bank Modules */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 18 * splitAmt,
              padding: splitAmt < 0.2 ? '0 8px' : 0,
            }}
          >
            {Array.from({length: LANES}, (_, b) => {
              const wordDrop = springAt('mod_mapping', b * 4 - 4, 'snappy');
              return (
                <div
                  key={b}
                  style={{
                    width: 124 + (1 - splitAmt) * 16,
                    height: 168,
                    borderRadius: 6 + 18 * splitAmt,
                    backgroundColor: '#FFFFFF',
                    border: `1.5px solid ${
                      portLock > 0.3 ? 'rgba(0, 102, 255, 0.35)' : 'rgba(15, 23, 42, 0.09)'
                    }`,
                    boxShadow: theme.shadowCard,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '16px 12px',
                    position: 'relative',
                  }}
                >
                  {/* 1-Port Hardware Gate Indicator */}
                  <div
                    style={{
                      padding: '4px 12px',
                      borderRadius: 999,
                      backgroundColor: portLock > 0.3 ? theme.accentPrimarySoft : '#F1F5F9',
                      color: portLock > 0.3 ? theme.accentPrimary : theme.inkMuted,
                      fontFamily: theme.fonts.mono,
                      fontSize: 13,
                      fontWeight: 700,
                    }}
                  >
                    {portLock > 0.3 ? '1 PORT · 4B' : 'SRAM'}
                  </div>

                  <div
                    style={{
                      fontFamily: theme.fonts.mono,
                      fontSize: 25,
                      fontWeight: 700,
                      color: theme.ink,
                      opacity: 0.25 + 0.75 * splitAmt,
                    }}
                  >
                    {splitAmt > 0.35 ? `Bank ${b}` : b === 3 ? 'SRAM' : ''}
                  </div>

                  {/* Sequential 4-Byte Word Token */}
                  <div
                    style={{
                      width: '100%',
                      height: 40,
                      borderRadius: 11,
                      backgroundColor: theme.accentPrimarySoft,
                      color: theme.accentPrimary,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: theme.fonts.mono,
                      fontSize: 16,
                      fontWeight: 700,
                      opacity: wordDrop,
                      transform: `translateY(${(1 - wordDrop) * -12}px)`,
                    }}
                  >
                    +{b * 4}B
                  </div>
                </div>
              );
            })}

            <div
              style={{
                padding: '0 22px',
                height: 168,
                borderRadius: 22,
                backgroundColor: '#EEF2F6',
                border: '1.5px dashed rgba(15, 23, 42, 0.14)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: theme.fonts.mono,
                fontSize: 19,
                fontWeight: 700,
                color: theme.inkSecondary,
                opacity: splitAmt,
                marginLeft: 18 * (1 - splitAmt),
              }}
            >
              ··· B31
            </div>
          </div>
        </div>
      </StageBeat>

      {/* Beat 2B: 32x32 Matrix Stacking — Same Column Vertically Lands in the Exact Same Bank */}
      <StageBeat from="matrix_32" to="sim_row_ok">
        <HeroHeading
          kicker="FLOAT TILE[32][32]"
          kickerColor={sameBankFocus > 0.3 ? theme.accentWarn : theme.accentPrimary}
          title={
            sameBankFocus > 0.3
              ? '致命巧合：同一列元素物理上全部叠进同一个 Bank'
              : '每行恰好 32 个元素，跨过整整一轮存储体'
          }
          marginBottom={40}
        />

        <div style={{display: 'flex', flexDirection: 'column', gap: 14}}>
          {/* Bank Column Headers */}
          <div style={{display: 'flex', alignItems: 'center', gap: 14, paddingLeft: 108}}>
            {Array.from({length: LANES}, (_, c) => {
              const isCol0 = c === 0 && sameBankFocus > 0.2;
              const dimmed = c > 0 && sameBankFocus > 0.2;
              return (
                <div
                  key={c}
                  style={{
                    width: 122,
                    height: 54,
                    borderRadius: 14,
                    backgroundColor: isCol0 ? theme.accentWarn : '#FFFFFF',
                    color: isCol0 ? '#FFFFFF' : theme.ink,
                    border: `1.5px solid ${isCol0 ? theme.accentWarn : theme.border}`,
                    boxShadow: isCol0 ? '0 10px 24px rgba(225, 29, 72, 0.26)' : theme.shadowTile,
                    opacity: dimmed ? 0.3 : 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: theme.fonts.mono,
                    fontSize: 21,
                    fontWeight: 700,
                  }}
                >
                  Bank {c}
                </div>
              );
            })}
            <div
              style={{
                width: 96,
                textAlign: 'center',
                fontFamily: theme.fonts.mono,
                fontSize: 18,
                fontWeight: 600,
                color: theme.inkMuted,
                opacity: sameBankFocus > 0.2 ? 0.3 : 0.8,
              }}
            >
              ··· B31
            </div>
          </div>

          {/* 4 Macro Matrix Rows Aligned Directly Under Bank 0..7 */}
          {[0, 1, 2, 3].map((r) => {
            const rowIn = springAt('matrix_32', r * 5, 'smooth');
            return (
              <div
                key={r}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  opacity: rowIn,
                  transform: `translateY(${(1 - rowIn) * 14}px)`,
                }}
              >
                <div
                  style={{
                    width: 94,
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

                {Array.from({length: LANES}, (_, c) => {
                  const isCol0 = c === 0 && sameBankFocus > 0.2;
                  const dimmed = c > 0 && sameBankFocus > 0.2;
                  return (
                    <div
                      key={c}
                      style={{
                        width: 122,
                        height: 68,
                        borderRadius: 16,
                        backgroundColor: isCol0 ? theme.accentWarnSoft : '#FFFFFF',
                        border: `2px solid ${isCol0 ? theme.accentWarn : 'rgba(15, 23, 42, 0.08)'}`,
                        boxShadow: theme.shadowTile,
                        opacity: dimmed ? 0.28 : 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: theme.fonts.mono,
                        fontSize: 21,
                        fontWeight: isCol0 ? 700 : 500,
                        color: isCol0 ? theme.accentWarn : theme.ink,
                      }}
                    >
                      [{r},{c}]
                    </div>
                  );
                })}

                <div
                  style={{
                    width: 96,
                    textAlign: 'center',
                    fontFamily: theme.fonts.mono,
                    fontSize: 18,
                    color: theme.inkMuted,
                    opacity: sameBankFocus > 0.2 ? 0.25 : 0.7,
                  }}
                >
                  ···
                </div>
              </div>
            );
          })}
        </div>
      </StageBeat>

      {/* Beat 2C: Macro Crossbar Routing Duel — 1-Cycle Parallel vs 32-Way Bank 0 Jam */}
      <StageBeat from="sim_row_ok" to="act3_padding">
        <HeroHeading
          kicker={colHit > 0.3 ? '32-WAY BANK CONFLICT' : 'CONFLICT-FREE PARALLEL ACCESS'}
          kickerColor={colHit > 0.3 ? theme.accentWarn : theme.accentPrimary}
          title={
            colHit > 0.3
              ? '按列转置读取：32 个线程同拍全部撞向 Bank 0'
              : '按行读取：32 个线程一对一命中不同 Bank，1 拍通过'
          }
          marginBottom={24}
        />

        <svg width={svgW} height={svgH} style={{overflow: 'visible'}}>
          {/* 1. Thread Nodes T0..T7 */}
          {Array.from({length: LANES}, (_, t) => {
            const cx = laneX(t);
            const activeTurn = colHit > 0.5 && serializing && (serialWave - 1) % LANES === t;
            return (
              <g key={t}>
                <rect
                  x={cx - 52}
                  y={16}
                  width={104}
                  height={56}
                  rx={28}
                  fill={activeTurn ? theme.accentWarn : '#FFFFFF'}
                  stroke={
                    activeTurn
                      ? theme.accentWarn
                      : colHit > 0.3
                        ? 'rgba(225, 29, 72, 0.38)'
                        : theme.accentPrimary
                  }
                  strokeWidth={2}
                />
                <text
                  x={cx}
                  y={51}
                  textAnchor="middle"
                  fontFamily={theme.fonts.mono}
                  fontSize={22}
                  fontWeight={700}
                  fill={activeTurn ? '#FFFFFF' : theme.ink}
                >
                  T{t}
                </text>
              </g>
            );
          })}
          <text
            x={laneX(7) + 118}
            y={51}
            fontFamily={theme.fonts.mono}
            fontSize={20}
            fontWeight={600}
            fill={theme.inkSecondary}
          >
            ··· T31
          </text>

          {/* 2. Smooth Weighted Bezier Interconnect Streams */}
          {Array.from({length: LANES}, (_, t) => {
            const sx = laneX(t);
            const tx = laneX(0) * colHit + laneX(t) * (1 - colHit);
            const d = `M ${sx} 74 C ${sx} 185, ${tx} 195, ${tx} 302`;
            const activeTurn = !serializing || (serialWave - 1) % LANES === t;
            const stroke = colHit > 0.25 ? theme.accentWarn : theme.accentPrimary;
            const width = colHit > 0.25 ? (activeTurn ? 4.5 : 2) : 3.5;
            const op = colHit > 0.25 ? (activeTurn ? 0.98 : 0.22) : 0.88;
            return (
              <path
                key={t}
                d={d}
                fill="none"
                stroke={stroke}
                strokeWidth={width}
                strokeLinecap="round"
                opacity={op}
              />
            );
          })}

          {/* 3. Ceramic SRAM Bank Targets B0..B7 */}
          {Array.from({length: LANES}, (_, b) => {
            const cx = laneX(b);
            const jammed = colHit > 0.25 && b === 0;
            const idle = colHit > 0.25 && b > 0;
            return (
              <g key={b} opacity={idle ? 0.26 : 1}>
                <rect
                  x={cx - 56}
                  y={306}
                  width={112}
                  height={108}
                  rx={22}
                  fill={jammed ? theme.accentWarnSoft : colHit <= 0.25 ? theme.accentPrimarySoft : '#FFFFFF'}
                  stroke={jammed ? theme.accentWarn : colHit <= 0.25 ? theme.accentPrimary : theme.border}
                  strokeWidth={jammed ? 3 : 2}
                />
                <text
                  x={cx}
                  y={354}
                  textAnchor="middle"
                  fontFamily={theme.fonts.mono}
                  fontSize={23}
                  fontWeight={700}
                  fill={jammed ? theme.accentWarn : theme.ink}
                >
                  Bank {b}
                </text>
                <text
                  x={cx}
                  y={388}
                  textAnchor="middle"
                  fontFamily={theme.fonts.mono}
                  fontSize={16}
                  fontWeight={600}
                  fill={jammed ? theme.accentWarn : idle ? theme.inkMuted : theme.accentPrimary}
                >
                  {jammed ? '32× 排队' : idle ? 'IDLE' : '1 拍命中'}
                </text>
              </g>
            );
          })}
          <text
            x={laneX(7) + 118}
            y={366}
            fontFamily={theme.fonts.mono}
            fontSize={20}
            fontWeight={600}
            fill={theme.inkMuted}
            opacity={colHit > 0.25 ? 0.26 : 0.8}
          >
            ··· B31
          </text>
        </svg>

        {/* Clean Single Bottom Status Pill */}
        <div
          style={{
            marginTop: 14,
            padding: '10px 28px',
            borderRadius: 999,
            backgroundColor: colHit > 0.3 ? theme.accentWarn : theme.accentPrimary,
            color: '#FFFFFF',
            fontFamily: theme.fonts.mono,
            fontSize: 21,
            fontWeight: 700,
            boxShadow:
              colHit > 0.3
                ? '0 12px 28px rgba(225, 29, 72, 0.28)'
                : '0 12px 28px rgba(0, 102, 255, 0.24)',
          }}
        >
          {colHit > 0.3
            ? serializing
              ? `硬件强行串行拆分 · 第 ${String(serialWave).padStart(2, '0')} / 32 拍`
              : '32 个请求同时拥堵于单端口 Bank 0'
            : '32 路并行穿透 · 总耗时 1 个时钟周期'}
        </div>
      </StageBeat>
    </>
  );
};
