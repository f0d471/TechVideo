// Compare stamps and decoded samples from the delivered movie with the reviewed frame cache.
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {edition,cache,episodeId} from './catalog.mjs';
import {encoding} from './encoding.mjs';
const i=Number(process.argv[2]||1),m=edition(i),root=cache+'/'+i;
const read=p=>JSON.parse(fs.readFileSync(p));
const film=read(root+'/probe.json').file;
const {shots}=read(root+'/film/performance.json');
const keys=read(root+'/film/schedule.json');
const rows=[];
for(const [j,g] of shots.entries()){
 const seg=m.segments[j];
 if(seg.id!==g.segment||seg.startFrame!==g.a||seg.durationFrames!==g.b-g.a)throw Error(g.segment);
 for(const f of new Set([g.a,Math.floor((g.a+g.b)/2),g.b-1])){
  const k=keys.findLast(k=>k<=f);
  const source='.cache/shots/'+episodeId(i)+'/'+g.id+'/'+(k-g.a)+'.jpg';
  const filter='[0:v]'+encoding('cpu').filter.replace(',fps=60','')+',setpts=PTS-STARTPTS[ref];[1:v]trim=end_frame=1,setpts=PTS-STARTPTS[test];[test][ref]ssim=shortest=0';
  const args=['-hide_banner','-nostats','-i',source,'-ss',(Math.max(0,f-.25)/60).toFixed(7),'-i',film,'-filter_complex',filter,'-frames:v','1','-an','-f','null','-'];
  const {stderr,status}= spawnSync('ffmpeg',args,{encoding:'utf8'});
  const score=Number(stderr.match(/All:([\d.]+)/)?.[1]);
  if(status||!Number.isFinite(score))throw Error(stderr);
  rows.push({segment:g.segment,frame:f,source:k,ssim:score});
 }
}
fs.writeFileSync(root+'/quality.json',JSON.stringify(rows,null,2));
console.log({samples:rows.length,mean:rows.reduce((s,r)=>s+r.ssim,0)/rows.length,worst:rows.sort((a,b)=>a.ssim-b.ssim)[0]});
if(rows.some(r=>r.ssim<.96))throw Error('Review low similarity samples in '+root+'/quality.json');
