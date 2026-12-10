import React from 'react';
import {HeroHeading, StageBeat} from '../../../src/core/motion';
import {useTimeline} from '../../../src/core/timeline';
import {HelloKernelCodeView, HelloSyncSingleCaseView} from '../model/objects';

export const Act2HelloSyncTrap: React.FC = () => {
  const {fps, progress, at} = useTimeline();

  const trapSpan = Math.max(fps * 3, at('fix_sync') - at('trap_no_sync'));
  const trapTick = 2 + progress('trap_no_sync', trapSpan * 0.85) * 6;

  const fixSpan = Math.max(fps * 3, at('seg3_for_to_threadidx') - at('fix_sync'));
  const fixTick = 2 + progress('fix_sync', fixSpan * 0.8) * 6.2;

  return (
    <>
      {/* Beat 2A: Single-Focus Minimal Hello GPU Kernel Code */}
      <StageBeat from="seg2_hello_sync_trap" to="trap_no_sync">
        <HeroHeading
          kicker="02 / FIRST KERNEL · 第一段最小核函数"
          title="hello_gpu<<<1, 4>>>()：启动 1 组共 4 条线程"
          subtitle="用 __global__ 标记核函数，在函数体内打印当前线程编号 threadIdx.x"
        />
        <HelloKernelCodeView width={1808} height={740} highlightLaunch={true} />
      </StageBeat>

      {/* Beat 2B: Single-Focus Trap Case (Full-Stage No-Sync Timeline + Empty Terminal) */}
      <StageBeat from="trap_no_sync" to="fix_sync">
        <HeroHeading
          kicker="02 / ASYNC LAUNCH TRAP · 新手第一坑"
          title="直接运行陷阱：屏幕空白，一行字都没打印出来"
          subtitle="CPU 发出启动指令后立刻返回并执行 return 0，提前销毁了输出缓冲区"
        />
        <HelloSyncSingleCaseView width={1808} height={740} mode="no_sync" cursorTick={trapTick} />
      </StageBeat>

      {/* Beat 2C: Single-Focus Fixed Case (In-Place Evolution with cudaDeviceSynchronize) */}
      <StageBeat from="fix_sync" to="seg3_for_to_threadidx">
        <HeroHeading
          kicker="02 / SYNC BARRIER · 补上同步等待"
          title="加上 cudaDeviceSynchronize()：等显卡写完再退出"
          subtitle="主机线程阻塞等待至第 7 拍，冲刷设备输出缓冲后再安全返回，屏幕打出 4 行结果"
        />
        <HelloSyncSingleCaseView width={1808} height={740} mode="with_sync" cursorTick={fixTick} />
      </StageBeat>
    </>
  );
};
