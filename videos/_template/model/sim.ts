// 本集的可执行对象模型（仅用可擦除 TS 语法，Node 24 可直接通过 node --test 运行）。
// 片中出现的每一个坐标、状态、拍数和数值都必须由这里计算得出。

export type PipelineStage = {
  id: string;
  reg: string;
  active: boolean;
  val: string;
};

export type SystemState = {
  step: number;
  label: string;
  busAddr: string;
  busWriteEnable: boolean;
  stages: PipelineStage[];
};

export const initialState = (): SystemState => ({
  step: 0,
  label: 'IF -> ID -> BUS',
  busAddr: '0x0000_0000',
  busWriteEnable: true,
  stages: [
    {id: 'S0', reg: 'PC', active: true, val: '0x0040'},
    {id: 'S1', reg: 'IR/DECODE', active: true, val: 'ST R1'},
    {id: 'BUS', reg: 'ADDR/DATA', active: true, val: 'DDR'},
  ],
});
