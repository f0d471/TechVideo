import React from 'react';
import {CeramicCard, StageBeat} from '../../../src/core/motion';
import {C, MONO, SANS, SvgDefs} from '../model/objects';

export const ColdOpenTitle: React.FC = () => (
  <StageBeat from="cold_open" to="seg1_cpp_to_nvcc" layout="centered">
    <div style={{width: 1808, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 40}}>
      <div style={{width: 640}}>
        <div
          style={{
            display: 'inline-block',
            padding: '5px 12px',
            borderRadius: 0,
            background: C.ink,
            color: '#FAF9F6',
            fontFamily: MONO,
            fontSize: 13.5,
            fontWeight: 700,
            letterSpacing: '0.08em',
            marginBottom: 18,
          }}
        >
          EPISODE 03 · UNIT 01 // FROM C++ TO CUDA KERNEL
        </div>
        <div
          style={{
            fontFamily: SANS,
            fontSize: 43,
            fontWeight: 800,
            lineHeight: 1.18,
            letterSpacing: '-0.025em',
            color: C.ink,
          }}
        >
          从 C++ 到第一段 CUDA 程序：
          <br />
          编译分流、核函数与线程坐标
        </div>
        <div style={{marginTop: 22, fontSize: 19.5, lineHeight: 1.62, color: C.inkSec}}>
          从五行标准 C++ 程序出发，由指令译码分流、hello.cu 同步实验、特殊寄存器读取与越界屏蔽，逐层写出第一段向量加法。
        </div>
      </div>

      <CeramicCard accentColor={C.cobalt} style={{width: 1128, padding: 14}}>
        <svg width={1098} height={460} viewBox="0 0 1098 460">
          <SvgDefs />
          <rect x={0} y={0} width={1098} height={460} rx={0} fill={C.surface} />
          <text x={24} y={32} fill={C.cobalt} fontFamily={MONO} fontSize={14} fontWeight={700}>
            DUAL-ISA COMPILATION // C++ SOURCE -&gt; NVCC SPLIT -&gt; HARDWARE REGISTERS
          </text>

          {/* Left: hello.cu */}
          <rect x={24} y={56} width={270} height={376} rx={0} fill={C.faint} stroke={C.hairStrong} strokeWidth={1.4} />
          <rect x={24} y={56} width={270} height={32} rx={0} fill={C.ink} />
          <text x={40} y={77} fill="#FAF9F6" fontFamily={MONO} fontSize={13.5} fontWeight={700}>vecAdd.cu (C++ + CUDA)</text>
          <text x={40} y={120} fill={C.alu} fontFamily={MONO} fontSize={14.5} fontWeight={700}>__global__ vecAdd()</text>
          <text x={40} y={152} fill={C.ink} fontFamily={MONO} fontSize={14}>i = blockIdx.x*B</text>
          <text x={40} y={176} fill={C.ink} fontFamily={MONO} fontSize={14}>  + threadIdx.x;</text>
          <text x={40} y={208} fill={C.red} fontFamily={MONO} fontSize={14} fontWeight={700}>if (i &lt; n)</text>
          <text x={40} y={232} fill={C.ink} fontFamily={MONO} fontSize={14}>  C[i]=A[i]+B[i];</text>
          <line x1={40} y1={264} x2={278} y2={264} stroke={C.hair} />
          <text x={40} y={296} fill={C.cobalt} fontFamily={MONO} fontSize={14} fontWeight={700}>main() Host 代码</text>
          <text x={40} y={328} fill={C.amber} fontFamily={MONO} fontSize={14}>vecAdd&lt;&lt;&lt;G,B&gt;&gt;&gt;();</text>
          <text x={40} y={358} fill={C.red} fontFamily={MONO} fontSize={14}>cudaDeviceSync();</text>

          {/* Middle: nvcc splitter */}
          <line x1={294} y1={244} x2={342} y2={244} stroke={C.ink} strokeWidth={2} markerEnd="url(#ep03-arr-ink)" />
          <rect x={350} y={176} width={150} height={136} rx={0} fill={C.paper} stroke={C.ink} strokeWidth={1.8} />
          <rect x={350} y={176} width={150} height={30} rx={0} fill={C.ink} />
          <text x={425} y={196} textAnchor="middle" fill="#FAF9F6" fontFamily={MONO} fontSize={13.5} fontWeight={700}>NVCC</text>
          <text x={425} y={240} textAnchor="middle" fill={C.cobalt} fontFamily={MONO} fontSize={14} fontWeight={700}>Host -&gt; x86</text>
          <text x={425} y={276} textAnchor="middle" fill={C.alu} fontFamily={MONO} fontSize={14} fontWeight={700}>Device -&gt; SASS</text>

          {/* Top-right branch: Host */}
          <line x1={500} y1={210} x2={560} y2={132} stroke={C.cobalt} strokeWidth={2} markerEnd="url(#ep03-arr-cobalt)" />
          <rect x={568} y={56} width={506} height={172} rx={0} fill="#FFFFFF" stroke={C.cobalt} strokeWidth={1.8} />
          <rect x={568} y={56} width={506} height={32} rx={0} fill={C.cobalt} />
          <text x={584} y={77} fill="#FAF9F6" fontFamily={MONO} fontSize={13.5} fontWeight={700}>CPU ID 译码器 // x86_64 串行发射与同步</text>
          <text x={588} y={120} fill={C.ink} fontFamily={MONO} fontSize={15} fontWeight={700}>IF -&gt; ID (x86) -&gt; EX -&gt; MEM -&gt; WB</text>
          <text x={588} y={156} fill={C.inkSec} fontFamily={SANS} fontSize={16}>发出核函数启动请求并执行 cudaDeviceSynchronize() 等待</text>
          <text x={588} y={194} fill={C.amber} fontFamily={MONO} fontSize={14} fontWeight={700}>stdout 冲洗 / 后续 Ep 04 显存搬运衔接</text>

          {/* Bottom-right branch: Device */}
          <line x1={500} y1={278} x2={560} y2={340} stroke={C.alu} strokeWidth={2} markerEnd="url(#ep03-arr-alu)" />
          <rect x={568} y={252} width={506} height={180} rx={0} fill="#FFFFFF" stroke={C.alu} strokeWidth={1.8} />
          <rect x={568} y={252} width={506} height={32} rx={0} fill={C.alu} />
          <text x={584} y={273} fill="#FAF9F6" fontFamily={MONO} fontSize={13.5} fontWeight={700}>GPU SM 译码器 // Ada SASS 硬件指令</text>
          <text x={588} y={316} fill={C.alu} fontFamily={MONO} fontSize={15} fontWeight={700}>S2R R0, SR_TID.X   (硬件只读线程编号)</text>
          <text x={588} y={348} fill={C.cobalt} fontFamily={MONO} fontSize={15} fontWeight={700}>IMAD R0, R3, B, R0  (全局唯一坐标)</text>
          <text x={588} y={380} fill={C.red} fontFamily={MONO} fontSize={15} fontWeight={700}>ISETP P0 + @!P0 STG (1-bit 写使能屏蔽越界)</text>
        </svg>
      </CeramicCard>
    </div>
  </StageBeat>
);
