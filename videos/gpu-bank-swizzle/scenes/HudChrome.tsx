import React from 'react';
import {StageBeat} from '../../../src/core/motion';
import {useTimeline} from '../../../src/core/timeline';
import {
  BankArray32View,
  MONO,
  OBJ_COLORS as C,
  SANS,
  SvgDefs,
  SvgText as T,
} from '../model/objects';

export const ColdOpenTitle: React.FC = () => {
  const {fps, progress} = useTimeline();
  const reveal = progress('cold_open', fps * 1.4);
  const colHighlight = progress('cold_open', fps * 1.1, fps * 0.9);

  return (
    <StageBeat from={0} to="seg1_question" fadeInFrames={18}>
      <div
        style={{
          width: 1720,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 64,
        }}
      >
        {/* 左侧主标题组 */}
        <div style={{width: 680}}>
          <div
            style={{
              fontFamily: MONO,
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: '0.08em',
              color: C.cobalt,
              marginBottom: 18,
            }}
          >
            GPU 共享内存 · 微架构原理解析
          </div>
          <div
            style={{
              fontFamily: SANS,
              fontSize: 66,
              fontWeight: 700,
              lineHeight: 1.16,
              letterSpacing: '-0.03em',
              color: C.ink,
            }}
          >
            为什么一列数据
            <br />
            会堵死在同一个 Bank？
          </div>
          <div
            style={{
              marginTop: 24,
              fontFamily: SANS,
              fontSize: 23,
              lineHeight: 1.55,
              color: C.ink2,
            }}
          >
            从独立行译码器、共享位线对到地址交叉开关
            <br />
            还原 Bank Conflict 与 XOR 异或编址的真实物理过程
          </div>
          <div
            style={{
              marginTop: 34,
              display: 'flex',
              gap: 12,
              flexWrap: 'wrap',
              fontFamily: MONO,
              fontSize: 14,
            }}
          >
            {[
              ['32 Independent Banks', C.cobaltSoft, C.cobalt],
              ['US 8,108,625 B1 Crossbar', C.faint, C.ink2],
              ['CuTe Swizzle<5,0,5>', C.greenSoft, C.green],
            ].map(([label, bg, fg]) => (
              <span
                key={label}
                style={{
                  padding: '8px 14px',
                  borderRadius: 999,
                  background: bg,
                  color: fg,
                  fontWeight: 600,
                }}
              >
                {label}
              </span>
            ))}
          </div>
        </div>

        {/* 右侧：全片核心硬件对象 ④B（32 个独立 Bank 阵列）首秀 */}
        <div
          style={{
            width: 960,
            height: 670,
            borderRadius: 28,
            background: '#FFFFFF',
            border: '1px solid rgba(15, 23, 42, 0.08)',
            boxShadow:
              '0 28px 70px rgba(15, 23, 42, 0.065), 0 6px 20px rgba(15, 23, 42, 0.035)',
            position: 'relative',
            overflow: 'hidden',
            opacity: 0.35 + 0.65 * reveal,
          }}
        >
          <svg width={960} height={670} viewBox="0 0 960 670">
            <SvgDefs />
            <T x={48} y={46} s={17} w={700} c={C.ink2}>
              32 个独立 SRAM Bank 阵列（每条字线 128 B）
            </T>
            <BankArray32View
              layout="rowMajor"
              x={48}
              y={88}
              cw={27}
              ch={15.8}
              gap={1.6}
              hlRow={2}
              hlBankOutline={colHighlight > 0.2 ? 2 : undefined}
            />
            <T x={48} y={626} s={17} w={700} c={C.cobalt}>
              横读第 2 行：32 个 Bank 并行 · 1 拍
            </T>
            <T
              x={912}
              y={626}
              s={17}
              w={700}
              a="end"
              c={C.red}
              opacity={colHighlight}
            >
              竖读第 2 列：全叠在 Bank 2 · 32 拍
            </T>
          </svg>
        </div>
      </div>
    </StageBeat>
  );
};
