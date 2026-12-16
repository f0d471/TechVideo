import {spawnSync} from 'node:child_process';
export function hasNvenc(){
 return spawnSync('ffmpeg',['-v','error','-f','lavfi','-i','color=s=640x360','-frames:v','1','-c:v','h264_nvenc','-f','null','-'],{timeout:15000}).status===0;
}
export function encoding(profile){
 if(!['reference','cpu','gpu','delivery'].includes(profile))throw Error('Unknown TV_ENCODER '+profile);
 const scale='scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p';
 const filter=profile==='reference'?'fps=60,'+scale:scale+',fps=60';
 const opts=['reference','cpu'].includes(profile)?'libx264 -threads 6 -crf 15 -preset superfast':
 'h264_nvenc -preset p4 -rc vbr -cq '+(profile==='delivery'?14:18)+' -b:v 0 -g 480 -bf 2';
 return {filter,opts:opts.split(' ')};
}
export const bt709=['-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-video_track_timescale','90000'];
