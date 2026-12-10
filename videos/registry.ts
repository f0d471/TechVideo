import {ModelSheetDef, VideoDef} from '../src/core/VideoShell';
import gpuBankSwizzle from './gpu-bank-swizzle/Video';
import gpuBankSwizzleModel from './gpu-bank-swizzle/model/ModelSheet';
import gpuEp01WhatIsGpu from './gpu-ep01-what-is-gpu/Video';
import gpuEp01WhatIsGpuModel from './gpu-ep01-what-is-gpu/model/ModelSheet';
import gpuEp02GpuEvolutionMap from './gpu-ep02-gpu-evolution-map/Video';
import gpuEp02GpuEvolutionMapModel from './gpu-ep02-gpu-evolution-map/model/ModelSheet';
import gpuEp03CToCuda from './gpu-ep03-c-to-cuda/Video';
import gpuEp03CToCudaModel from './gpu-ep03-c-to-cuda/model/ModelSheet';
import gpuEp04HostDeviceFlow from './gpu-ep04-host-device-flow/Video';
import gpuEp04HostDeviceFlowModel from './gpu-ep04-host-device-flow/model/ModelSheet';

// tv.mjs new 会在两行数组末尾追加条目，请保持每个数组写在一行内。
export const modelSheets: ModelSheetDef[] = [gpuBankSwizzleModel, gpuEp01WhatIsGpuModel, gpuEp02GpuEvolutionMapModel, gpuEp03CToCudaModel, gpuEp04HostDeviceFlowModel];
export const videos: VideoDef[] = [gpuBankSwizzle, gpuEp01WhatIsGpu, gpuEp02GpuEvolutionMap, gpuEp03CToCuda, gpuEp04HostDeviceFlow];
