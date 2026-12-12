import {ModelSheetDef, VideoDef} from '../src/core/VideoShell';
import {unitSheets,unitVideos} from './_shared/unit1/Series';
// tv.mjs new 会在两行数组末尾追加条目，请保持每个数组写在一行内。
export const modelSheets: ModelSheetDef[] = [...unitSheets];
export const videos: VideoDef[] = [...unitVideos];
