// 本集核心对象的唯一标准视觉组件（ModelSheet.tsx 与正片 Video.tsx / scenes/*.tsx 共用）。
// 严格遵循瑞士国际主义工程制图规范：0px 凌厉直角（rx={0}）、1px 细实线边框、碳黑与高对比工程色。
import React from 'react';
import {SystemState} from './sim';

export const HeroObjectView: React.FC<{state: SystemState}> = ({state}) => (
  <svg width={880} height={320} viewBox="0 0 880 320">
    <rect
      x={40}
      y={40}
      width={800}
      height={240}
      rx={0}
      fill="#FAF9F6"
      stroke="rgba(12, 14, 18, 0.22)"
      strokeWidth={1.2}
    />
    <line x1={40} y1={41} x2={840} y2={41} stroke="#0C0E12" strokeWidth={2.5} />
    <text
      x={80}
      y={144}
      textAnchor="start"
      fill="#0C0E12"
      fontFamily='"Inter", "Noto Sans SC", sans-serif'
      fontSize={28}
      fontWeight={700}
    >
      __TITLE__
    </text>
    <text
      x={80}
      y={192}
      textAnchor="start"
      fill="#1847B8"
      fontFamily='"JetBrains Mono", "Noto Sans SC", monospace'
      fontSize={18}
      fontWeight={600}
    >
      {`STEP ${state.step} // ${state.label}`}
    </text>
  </svg>
);
