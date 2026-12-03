import React from 'react';
import {CeramicCard, HeroHeading, StageBeat} from '../../../src/core/motion';
import {useTimeline} from '../../../src/core/timeline';
import {
  BankArray32View,
  ConflictCrossbarView,
  OBJ_COLORS as C,
  SramBankCircuit,
  SvgDefs,
  SvgText as T,
} from '../model/objects';
import {BANKS, warpRequest} from '../model/sim';

const acrossReq = warpRequest('rowMajor', 'row', 2);
const downReq = warpRequest('rowMajor', 'col', 2);

export const Act2CrossbarSim: React.FC = () => {
  const {f, fps, at, progress} = useTimeline();

  // Beat 3: 对象 ④B 32 个独立 Bank 并排视图
  const showAcross = progress('across_32', fps * 0.5);
  const showStack = progress('stack_bank2', fps * 0.5);

  // Beat 4: 对象 ④A 拆开 Bank 2 内部 SRAM 电路
  const readStart = at('precharge_wl');
  const senseAt = at('sense_amp');
  const shortAt = at('short_circuit');
  const isShortCircuit = f >= shortAt;
  const phaseStep =
    f < readStart
      ? 0
      : f < senseAt
        ? Math.min(3, Math.floor(((f - readStart) / Math.max(1, senseAt - readStart)) * 4))
        : f < senseAt + fps * 0.9
          ? 4
          : 5;

  // Beat 5: 对象 ⑤ 冲突逻辑 + 地址交叉开关
  const isColFunnel = f >= at('col_funnel');
  const reissueStart = at('reissue_32');
  const reissueEnd = at('seg6_padding') - Math.round(fps * 0.6);
  const passIndex =
    f < reissueStart
      ? 0
      : Math.min(
          31,
          Math.floor(
            ((f - reissueStart) / Math.max(1, reissueEnd - reissueStart)) * 32,
          ),
        );

  return (
    <>
      {/* ── Beat 3：对象 ④B 32 个独立 Bank 并排（US 8,108,625 B1 FIG. 5） ── */}
      <StageBeat from="seg3_banks" to="seg4_sram">
        <HeroHeading
          kicker="物理存储拓扑 · 32 个独立 SRAM Bank 并排阵列"
          title="把 32×32 矩阵放进 32 个 Bank：一行横跨全阵列，一列叠进单 Bank"
          marginBottom={20}
        />
        <CeramicCard style={{padding: '24px 36px'}}>
          <svg width={1660} height={735} viewBox="0 0 1660 735">
            <SvgDefs />
            <BankArray32View
              layout="rowMajor"
              x={108}
              y={64}
              cw={45}
              ch={19}
              hlRow={showAcross > 0.1 ? 2 : undefined}
              hlBankOutline={showStack > 0.1 ? 2 : undefined}
              hlCol={showStack > 0.35 ? 2 : undefined}
              showChrome
            />
            <g opacity={0.25 + 0.75 * showAcross}>
              <T x={108} y={708} s={21} w={700} c={C.cobalt}>
                横着读第 2 行：32 个独立 Bank 各自打开字线 2 → 1 拍并行读完
              </T>
            </g>
            <g opacity={showStack}>
              <T x={108 + BANKS * 45} y={708} s={21} w={700} a="end" c={C.red}>
                竖着读第 2 列：32 个元素全叠在 Bank 2 的字线 0…31 上！
              </T>
            </g>
          </svg>
        </CeramicCard>
      </StageBeat>

      {/* ── Beat 4：对象 ④A 单个 SRAM Bank 内部电路（Weste & Harris Ch.12） ── */}
      <StageBeat from="seg4_sram" to="seg5_crossbar">
        <HeroHeading
          kicker="单端口 SRAM 电路 · 拆解 Bank 2 内部结构"
          kickerColor={isShortCircuit ? C.red : C.cobalt}
          title={
            isShortCircuit
              ? '为什么不能同时开两条字线？上下两行会短路在同一对位线上'
              : '拆开 Bank 2 内部：32 行存储单元共用同一组 32 对位线与灵敏放大器'
          }
          marginBottom={18}
        />
        <CeramicCard
          style={{
            padding: '22px 36px',
            borderColor: isShortCircuit ? 'rgba(225, 29, 72, 0.32)' : undefined,
          }}
        >
          <svg width={1680} height={720} viewBox="0 0 1680 720">
            <SramBankCircuit
              x={92}
              y={72}
              pitch={17}
              bankIndex={2}
              activeWordline={2}
              conflictWordlines={isShortCircuit ? [0, 2] : null}
              phaseStep={phaseStep}
              showRowLabels
              showPhasePanel
            />
          </svg>
        </CeramicCard>
      </StageBeat>

      {/* ── Beat 5：对象 ⑤ 地址冲突逻辑 + 交叉开关（US 8,108,625 B1 FIG. 3 / 7） ── */}
      <StageBeat from="seg5_crossbar" to="seg6_padding">
        <HeroHeading
          kicker="地址冲突逻辑与交叉开关 · US 8,108,625 B1"
          kickerColor={isColFunnel ? C.red : C.cobalt}
          title={
            isColFunnel
              ? `竖读第 2 列：32 条请求挤向 Bank 2，冲突逻辑串行拆成 32 拍（第 ${String(passIndex + 1).padStart(2, '0')} / 32 拍）`
              : '横读第 2 行：32 条请求一对一走通 32 个 Bank，第 1 拍全部放行'
          }
          marginBottom={18}
        />
        <CeramicCard
          style={{
            padding: '20px 30px',
            borderColor: isColFunnel ? 'rgba(225, 29, 72, 0.28)' : 'rgba(0, 102, 255, 0.24)',
          }}
        >
          <svg width={1720} height={710} viewBox="0 0 1720 710">
            <ConflictCrossbarView
              requests={isColFunnel ? downReq : acrossReq}
              passIndex={isColFunnel ? passIndex : 0}
              x={54}
              y={42}
              pitch={48}
              tone={isColFunnel ? 'red' : 'cobalt'}
            />
            {isColFunnel ? (
              <T x={52} y={668} s={22} w={700} c={C.red}>
                {`当前第 ${String(passIndex + 1).padStart(2, '0')} / 32 拍：仅放行 lane ${passIndex} 打开 Bank 2 的 WL ${passIndex}，其余 ${31 - passIndex} 条等待重发 · 31 个 Bank 空转`}
              </T>
            ) : (
              <T x={52} y={668} s={22} w={700} c={C.cobalt}>
                第 01 / 01 拍：32 条 lane 同时命中 Bank 0…31 的 WL 2 · 0 重发 · 0 空闲 Bank
              </T>
            )}
          </svg>
        </CeramicCard>
      </StageBeat>
    </>
  );
};
