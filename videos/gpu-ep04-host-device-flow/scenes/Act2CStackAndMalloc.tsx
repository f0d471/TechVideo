import React from 'react';
import {HeroHeading, StageBeat} from '../../../src/core/motion';
import {useTimeline} from '../../../src/core/timeline';
import {CStackDoublePointerAndDualHeapView} from '../model/objects';
import {StackStep} from '../model/sim';

export const Act2CStackAndMalloc: React.FC = () => {
  const {f, at} = useTimeline();

  let step: StackStep = 'before_alloc';
  if (f >= at('by_ptr_writeback')) step = 'by_ptr_success';
  else if (f >= at('by_value_bug')) step = 'by_value_bug';

  return (
    <StageBeat from="seg2_stack_and_malloc" to="seg3_cpu5_mmio">
      <HeroHeading
        kicker="02 / C STACK & DOUBLE POINTER · 栈帧与二级指针"
        title="cudaMalloc 传 (void**)&d_A：返回值留给错误码"
        subtitle="按值传 d_A 只改形参副本；传栈地址 &d_A 才能将 0x7000_0000 原地写回 main 变量"
      />
      <CStackDoublePointerAndDualHeapView width={1808} height={740} step={step} />
    </StageBeat>
  );
};
