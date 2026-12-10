// 本集核心对象的唯一标准视觉组件（ModelSheet.tsx 与正片 Video.tsx / scenes/*.tsx 共用）。
// 严格遵循瑞士国际主义工程制图规范：0px 凌厉直角（rx={0}）、1px 细实线边框、碳黑与高对比工程色。
// 反 PPT 铁律：严禁退化为多段中文说明文字卡片；图内节点只保留寄存器、端口、地址、指令与实测数据。
import React from 'react';
import {SystemState} from './sim';

export const HeroObjectView: React.FC<{state: SystemState}> = ({state}) => (
  <svg width={960} height={320} viewBox="0 0 960 320">
    <defs>
      <marker id="tpl-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
        <path d="M0,0 L8,4 L0,8 Z" fill="#0C0E12" />
      </marker>
    </defs>
    <rect
      x={20}
      y={20}
      width={920}
      height={280}
      rx={0}
      fill="#FAF9F6"
      stroke="rgba(12, 14, 18, 0.22)"
      strokeWidth={1.2}
    />
    <line x1={20} y1={21} x2={940} y2={21} stroke="#0C0E12" strokeWidth={2.5} />
    <text
      x={48}
      y={62}
      textAnchor="start"
      fill="#0C0E12"
      fontFamily='"Inter", "Noto Sans SC", sans-serif'
      fontSize={22}
      fontWeight={700}
    >
      __TITLE__
    </text>
    <text
      x={912}
      y={62}
      textAnchor="end"
      fill="#1847B8"
      fontFamily='"JetBrains Mono", "Noto Sans SC", monospace'
      fontSize={14}
      fontWeight={700}
    >
      {`CYCLE ${state.step} // ADDR=${state.busAddr} WE=${state.busWriteEnable ? 1 : 0}`}
    </text>
    <line x1={48} y1={80} x2={912} y2={80} stroke="rgba(12, 14, 18, 0.14)" strokeWidth={1} />

    {state.stages.map((st, idx) => {
      const bx = 68 + idx * 300;
      const by = 120;
      const bw = 224;
      const bh = 128;
      return (
        <g key={st.id}>
          <rect
            x={bx}
            y={by}
            width={bw}
            height={bh}
            rx={0}
            fill={st.active ? '#FFFFFF' : '#F3F1EC'}
            stroke={st.active ? '#1847B8' : 'rgba(12, 14, 18, 0.28)'}
            strokeWidth={st.active ? 2 : 1}
          />
          <rect x={bx} y={by} width={bw} height={28} rx={0} fill={st.active ? '#1847B8' : '#0C0E12'} />
          <text
            x={bx + 14}
            y={by + 19}
            fill="#FAF9F6"
            fontFamily='"JetBrains Mono", monospace'
            fontSize={13}
            fontWeight={700}
          >
            {`${st.id} // ${st.reg}`}
          </text>
          <text
            x={bx + bw / 2}
            y={by + 88}
            textAnchor="middle"
            fill="#0C0E12"
            fontFamily='"JetBrains Mono", monospace'
            fontSize={24}
            fontWeight={700}
          >
            {st.val}
          </text>
          {idx < state.stages.length - 1 ? (
            <>
              <line
                x1={bx + bw}
                y1={by + bh / 2}
                x2={bx + 300 - 4}
                y2={by + bh / 2}
                stroke="#0C0E12"
                strokeWidth={2}
                markerEnd="url(#tpl-arrow)"
              />
              <rect x={bx + bw + 26} y={by + 44} width={20} height={40} rx={0} fill="#F3F1EC" stroke="#0C0E12" strokeWidth={1.2} />
            </>
          ) : null}
        </g>
      );
    })}
  </svg>
);
