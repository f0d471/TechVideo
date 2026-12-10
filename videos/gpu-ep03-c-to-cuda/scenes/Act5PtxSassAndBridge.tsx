import React from 'react';
import {HeroHeading, StageBeat} from '../../../src/core/motion';
import {useTimeline} from '../../../src/core/timeline';
import {IllegalAddressCliffhangerView, PtxSassWireInspectionView} from '../model/objects';

export const Act5PtxSassAndBridge: React.FC = () => {
  const {f, at} = useTimeline();

  let activeRow = -1;
  if (f >= at('sass_pred_stg')) activeRow = 3;
  else if (f >= at('sass_isetp')) activeRow = 2;
  else if (f >= at('sass_imad')) activeRow = 1;
  else if (f >= at('sass_s2r')) activeRow = 0;

  return (
    <>
      {/* Beat 5: Single-Row-Focused Real cuobjdump PTX & Ada SASS Inspection */}
      <StageBeat from="seg5_ptx_and_sass" to="seg6_malloc_crash_bridge">
        <HeroHeading
          kicker="05 / EMPIRICAL ASSEMBLY · 反汇编实证"
          title="cuobjdump 实证：PTX 与 Ada sm_89 SASS 机器码"
          subtitle="逐行对照：S2R 读特殊寄存器、IMAD 算坐标、ISETP 设谓词、@!P0 控制写使能"
        />
        <PtxSassWireInspectionView width={1808} height={740} activeRow={activeRow} />
      </StageBeat>

      {/* Beat 6: Clean Malloc Pointer Crash (700) & Physical Memory Wall */}
      <StageBeat from="seg6_malloc_crash_bridge">
        <HeroHeading
          kicker="06 / MEMORY BOUNDARY · malloc 实测报错"
          title="报错 700：malloc 主机指针传入核函数触发越界"
          subtitle="编译通过但运行报错：主板 DDR 与独立显存物理隔离，下一集从五级流水打通搬运通路"
        />
        <IllegalAddressCliffhangerView width={1808} height={740} showError={f >= at('error_700')} />
      </StageBeat>
    </>
  );
};
