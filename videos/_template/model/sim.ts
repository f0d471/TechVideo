// 本集的可执行对象模型（仅用可擦除 TS 语法，Node 24 可直接通过 node --test 运行）。
// 片中出现的每一个坐标、状态、拍数和数值都必须由这里计算得出。

export type SystemState = {
  step: number;
  label: string;
};

export const initialState = (): SystemState => ({
  step: 0,
  label: 'initial',
});
