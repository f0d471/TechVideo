import React from 'react';
import {HeroHeading, StageBeat} from '../../../src/core/motion';
import {useTimeline} from '../../../src/core/timeline';
import {RenderingPipelineDemoView} from '../model/objects';
import {ShaderVisualMode} from '../model/sim';

export const Act1Evolution: React.FC = () => {
  const {f, fps, at} = useTimeline();

  const segStart = at('seg1_3d_and_programmable');
  const elapsedSec = Math.max(0, (f - segStart) / fps);
  // Smooth continuous 3D rotation of the faceted icosahedron
  const angleY = 0.42 + elapsedSec * 0.48;

  let activeStep: -1 | 0 | 1 | 2 = -1;
  let shaderMode: ShaderVisualMode = 'fixed';
  let vertexWaveAmp = 0;
  let hardwareStage: 'none' | 'fixed' | 'split' = 'none';
  let title = '三维画面如何在显卡中生成：顶点、光栅化与像素着色';
  let subtitle = '每个三维物体都由三角形拼接而成，硬件依次完成角点定位、像素覆盖判断与逐像素着色';

  if (f >= at('hw_split')) {
    activeStep = -1;
    shaderMode = 'programmable';
    vertexWaveAmp = 0.14;
    hardwareStage = 'split';
    title = '2005 年分离式架构：顶点核与像素核物理隔离、按固定比例制造';
    subtitle = '例如 8 个专用顶点核心与 24 个专用像素核心各自独立运行，无法互相分担工作';
  } else if (f >= at('shader_prog')) {
    activeStep = -1;
    shaderMode = 'programmable';
    const progSec = Math.max(0, (f - at('shader_prog')) / fps);
    vertexWaveAmp = Math.min(0.14, progSec * 0.08);
    hardwareStage = 'split';
    title = '2001 年可编程着色器：自由编写形变与复杂光照程序';
    subtitle = '顶点着色器控制三维形变，像素着色器计算金属高光、边缘光与复杂材质';
  } else if (f >= at('hw_fixed')) {
    activeStep = -1;
    shaderMode = 'fixed';
    hardwareStage = 'fixed';
    title = '1999 GeForce 256：固定硬件流水线不可编程';
    subtitle = '硬件吞吐量远超当时的 CPU，软件只能开关预设参数，无法自定义计算逻辑';
  } else if (f >= at('step_pixel')) {
    activeStep = 2;
    shaderMode = 'fixed';
    hardwareStage = 'none';
    title = '步骤三 · 像素着色：依据光源与材质计算每个像素的颜色与明暗';
    subtitle = '对光栅化筛出的每个有效像素格独立计算光照，输出最终显示画面';
  } else if (f >= at('step_raster')) {
    activeStep = 1;
    shaderMode = 'fixed';
    hardwareStage = 'none';
    title = '步骤二 · 光栅化：把连续三角形映射到离散的屏幕像素网格';
    subtitle = '逐格测试像素中心是否落在三角形内部，确定需要着色的像素集合';
  } else if (f >= at('step_vertex')) {
    activeStep = 0;
    shaderMode = 'fixed';
    hardwareStage = 'none';
    title = '步骤一 · 顶点处理：算出三维三角形每个角点在屏幕上的位置';
    subtitle = '随着物体旋转与视角变化，硬件对所有三维顶点执行坐标变换与透视投影';
  }

  return (
    <StageBeat from="seg1_3d_and_programmable" to="seg2_load_imbalance">
      <HeroHeading
        kicker="01 / 3D GRAPHICS PIPELINE · 从固定电路到可编程着色器"
        title={title}
        subtitle={subtitle}
      />
      <RenderingPipelineDemoView
        width={1760}
        angleY={angleY}
        shaderMode={shaderMode}
        vertexWaveAmp={vertexWaveAmp}
        wavePhase={elapsedSec * 2.4}
        activeStep={activeStep}
        hardwareStage={hardwareStage}
      />
    </StageBeat>
  );
};
