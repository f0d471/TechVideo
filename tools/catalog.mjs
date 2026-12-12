import fs from 'node:fs';
export const unit=Number(process.env.TV_UNIT||1);
if (![1,2].includes(unit)) throw Error('TV_UNIT must be 1 or 2');
export const second=unit===2;
export const episodes=second?[1,2,3,4,5]:[1,2,3,4];
export const label='Unit0'+unit;
export const out='out/'+label;
export const cache='.cache/'+label;
export const records='releases/'+label;
export function requireFirstUnit(){if(second)throw Error('Expected Unit01')}
export function episodeId(slot){
 if (!episodes.includes(+slot))throw Error('Invalid episode slot '+slot);
 return 'unit'+unit+'-0'+(+slot+(second?4:0));
}
export function edition(slot){
 const id=episodeId(slot),dir='videos/'+id+'/build/';
 const m=JSON.parse(fs.readFileSync(dir+'manifest.json'));
 if(m.id!==id||JSON.parse(fs.readFileSync(dir+'audio_qa.json')).warningCount!==0)throw Error('QA failed '+id);
 for(const s of m.segments)s.endFrame=s.startFrame+s.durationFrames;
 return m;
}
export function evidence(slot){
 return JSON.parse(fs.readFileSync('videos/_shared/media/'+episodeId(slot)+'.json'));
}
