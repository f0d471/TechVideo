import {ModelSheetDef, VideoDef} from '../src/core/VideoShell';
import gpuBankSwizzle from './gpu-bank-swizzle/Video';
import gpuBankSwizzleModel from './gpu-bank-swizzle/model/ModelSheet';
import gpuEp01WhatIsGpu from './gpu-ep01-what-is-gpu/Video';
import gpuEp01WhatIsGpuModel from './gpu-ep01-what-is-gpu/model/ModelSheet';

// tv.mjs new 会在两行数组末尾追加条目，请保持每个数组写在一行内。
export const modelSheets: ModelSheetDef[] = [gpuBankSwizzleModel, gpuEp01WhatIsGpuModel];
export const videos: VideoDef[] = [gpuBankSwizzle, gpuEp01WhatIsGpu];
