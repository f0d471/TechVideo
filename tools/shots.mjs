import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync as run,spawn} from 'node:child_process';
import {encoding,bt709,hasNvenc} from './encoding.mjs';
import env from './env.cjs';
export const hash=data=>createHash('sha256').update(data).digest('hex');
function execAsync(cmd,args){
 return new Promise((resolve,reject)=>{
  const child=spawn(cmd,args,{stdio:['ignore','pipe','pipe'],windowsHide:true});
  const out=[],err=[];
  child.stdout.on('data',d=>out.push(d));
  child.stderr.on('data',d=>err.push(d));
  child.on('error',reject);
  child.on('close',code=>{
   if(code===0)resolve(Buffer.concat(out).toString('utf8'));
   else reject(Error(cmd+' exited '+code+': '+Buffer.concat(err).toString('utf8')));
  });
 });
}
export function layout(m,list,seed,shot){
 if(!list.length||list.some((v,i)=>!Number.isInteger(v)||v<0||v>=m.totalFrames||(i&&v<=list[i-1])))throw Error('Invalid schedule');
 const segments=m.segments.filter(s=>!shot||s.id===shot);
 if(!segments.length)throw Error('Unknown shot '+shot);
 return segments.map(s=>{
  const a=s.startFrame,b=a+s.durationFrames;
  const frames=list.filter(f=>f>=a&&f<b);
  if(frames[0]!==a)throw Error('Missing cut '+s.id);
  const local=(m.id==='unit1-01'||/^ep\d{2}-review$/.test(m.id))?0:a;
  const cues=Object.entries(m.cues).filter(([,f])=>f>=a&&f<b).map(([k,f])=>[k,f-a]);
  const captions=s.captions?.map(c=>[c.text,c.startFrame-a,c.endFrame-a]);
  const id=hash(JSON.stringify([seed,m.id,s.id,s.title,local,s.durationFrames,cues,captions,frames.map(f=>f-a)]));
  return {id,segment:s.id,a,b,frames};
 });
}
const good=(file,digest)=>!!digest&&fs.existsSync(file)&&hash(fs.readFileSync(file))===digest;
export function schedule(m,list,seed,shot){
 const groups=layout(m,list,seed,shot),missing=[],byFrame=new Map();
 for(const g of groups){
  g.root=path.resolve('.cache/shots',m.id,g.id);
  fs.mkdirSync(g.root,{recursive:true});
  for(const f of g.frames){
   const file=path.join(g.root,(f-g.a)+'.jpg');
   byFrame.set(f,file);
   if(!fs.existsSync(file+'.sha')||!good(file,fs.readFileSync(file+'.sha','utf8')))missing.push(f);
  }
 }
 return {groups,missing,byFrame};
}
export function writeImage(file,jpg){
 fs.writeFileSync(file,jpg);
 fs.writeFileSync(file+'.sha',hash(jpg));
}
// ffconcat parses durations as integer microseconds. Quantize absolute boundaries once.
export function durationText(start,end){
 const us=f=>Math.round(f*1e6/60);
 return ((us(end)-us(start))/1e6).toFixed(6);
}
export async function encode(plan,folder,selected){
 const profile=process.env.TV_ENCODER||(hasNvenc()?'delivery':'cpu');
 const {filter,opts}=encoding(profile);
 const codec=hash(JSON.stringify([opts,filter,bt709,run('ffmpeg',['-version']).toString(),'segment-pts25-to60-v1']));
 const zero=plan.groups[0].a;
 const jobs=Math.max(1,Math.min(4,Number(process.env.TV_ENCODE_JOBS||(profile==='cpu'?2:3))));
 let reused=0;
 const clips=new Array(plan.groups.length);
 const pending=[];
 for(const [idx,g] of plan.groups.entries()){
  const n=g.b-g.a;
  const pictureHash=hash(g.frames.map(f=>fs.readFileSync(plan.byFrame.get(f)+'.sha','utf8')).join(''));
  const file=g.root+'/'+hash(codec+pictureHash)+'.mp4';
  const concat=g.frames.map((f,i)=>"file '"+(f-g.a)+".jpg'\nduration "+((g.frames[i+1]??g.b)-f)/25).join('\n')+"\nfile '"+(g.frames.at(-1)-g.a)+".jpg'\n";
  fs.writeFileSync(g.root+'/timing.ffconcat',concat);
  clips[idx]="file '"+file.replaceAll('\\','/').replaceAll("'","'\\''")+"'\nduration "+durationText(g.a-zero,g.b-zero);
  if(fs.existsSync(file+'.sha')&&good(file,fs.readFileSync(file+'.sha','utf8'))){
   reused++;
   console.log(g.segment,n,profile,'reused');
  }else{
   pending.push({g,n,file});
  }
 }
 let cursor=0;
 async function worker(){
  while(cursor<pending.length){
   const {g,n,file}=pending[cursor++];
   await execAsync('ffmpeg',['-nostdin','-v','error','-y','-f','concat','-safe','1','-i',g.root+'/timing.ffconcat','-vf','settb=1/1500,setpts=round(PTS*25/60),'+filter,'-frames:v',String(n),'-c:v',...opts,...bt709,file]);
   const probed=Number((await execAsync(env.ffprobe,['-v','error','-select_streams','v','-show_entries','stream=nb_frames','-of','csv=p=0',file])).trim());
   if(probed!==n)throw Error('Frame mismatch '+g.segment+' ('+probed+'!='+n+')');
   fs.writeFileSync(file+'.sha',hash(fs.readFileSync(file)));
   console.log(g.segment,n,profile);
  }
 }
 await Promise.all(Array.from({length:Math.min(jobs,pending.length)},worker));
 const list=folder+'/shots.ffconcat';
 fs.writeFileSync(list,clips.join('\n')+'\n');
 const output=folder+'/'+(selected?'preview':'picture')+'.mp4';
 run('ffmpeg',['-nostdin','-v','error','-y','-f','concat','-safe','0','-i',list,'-c:v','copy','-video_track_timescale','90000',output],{stdio:'inherit'});
 return {profile,reused,output,jobs};
}
