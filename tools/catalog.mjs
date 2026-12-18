import fs from 'node:fs';
const custom=process.env.TV_CATALOG?JSON.parse(fs.readFileSync(process.env.TV_CATALOG,'utf8')):null;
export const unit=custom?Number(custom.unit??1):Number(process.env.TV_UNIT||1);
if (!custom&&![1,2].includes(unit)) throw Error('TV_UNIT must be 1 or 2');
export const second=custom?Boolean(custom.second):unit===2;
export const episodes=custom?custom.episodes:(second?[1,2,3,4,5]:[1,2,3,4]);
export const label=custom?(custom.label??'Review'):'Unit0'+unit;
export const out=custom?custom.out:'out/'+label;
export const cache=custom?custom.cache:'.cache/'+label;
export const records=custom?(custom.records??''):'releases/'+label;
export const entry=custom?.entry??'videos/_shared/unit1/export.ts';
export const titleOverride=custom?.title??null;
export function requireFirstUnit(){if(second)throw Error('Expected Unit01')}
export function episodeId(slot){
 if(custom)return custom.id;
 if (!episodes.includes(+slot))throw Error('Invalid episode slot '+slot);
 return 'unit'+unit+'-0'+(+slot+(second?4:0));
}
export function edition(slot){
 if(custom){
  const m=JSON.parse(fs.readFileSync(custom.manifest,'utf8'));
  for(const s of m.segments)s.endFrame=s.startFrame+s.durationFrames;
  return m;
 }
 const id=episodeId(slot),dir='videos/'+id+'/build/';
 const m=JSON.parse(fs.readFileSync(dir+'manifest.json'));
 if(m.id!==id||JSON.parse(fs.readFileSync(dir+'audio_qa.json')).warningCount!==0)throw Error('QA failed '+id);
 for(const s of m.segments)s.endFrame=s.startFrame+s.durationFrames;
 return m;
}
export function evidence(slot){
 if(custom)return JSON.parse(fs.readFileSync(custom.media,'utf8'));
 return JSON.parse(fs.readFileSync('videos/_shared/media/'+episodeId(slot)+'.json'));
}
