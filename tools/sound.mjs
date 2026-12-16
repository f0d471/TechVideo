import {createHash} from 'node:crypto';
async function digest(files){
 const h=createHash('sha256');
 for(const f of files){
  h.update(JSON.stringify([f,fs.statSync(f).size]));
  for await(const b of fs.createReadStream(f))h.update(b);
 }
 return h.digest('hex');
}
import {second,cache as batch,edition} from './catalog.mjs';
import fs from 'node:fs';
import {execFileSync as run} from 'node:child_process';
const ep=+process.argv[2];
const id=edition(ep).id,root=batch+'/'+ep;
const m=edition(ep);
fs.mkdirSync(root,{recursive:true});
const only=process.argv.includes('--pcm-only');
const receipt=root+'/mix.json';
const outputs=['mix.pcm','chapters.txt',...(only?[]:['mix.m4a'])].map(f=>root+'/'+f);
const key=await digest(['tools/sound.mjs','videos/'+id+'/build/manifest.json',...m.segments.filter(s=>s.audio).map(s=>'videos/'+s.audio)]);
if(fs.existsSync(receipt)&&outputs.every(f=>fs.existsSync(f))){
 const old=JSON.parse(fs.readFileSync(receipt));
 if(key===old.key&&await digest(outputs)===(only?old.pcm:old.full)){
  console.log('Reused verified soundtrack',id);
  process.exit(0);
 }
}
const n=m.totalFrames*800;
const soundtrack=Buffer.alloc(n*4);
let seed=1933+ep, air=0;
function noise(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1}
function wav(file){
 const b=fs.readFileSync(file);
 if(b.toString('ascii',8,12)!=='WAVE'||b.readUInt16LE(22)!==1||b.readUInt32LE(24)!==48000||b.readUInt16LE(34)!==16)throw Error(file);
 const off=b.indexOf('data',36);return new Int16Array(b.buffer,b.byteOffset+off+8,b.readUInt32LE(off+4)/2)
}
const bed=new Float32Array(Math.ceil(n/4)),side=bed.slice();
const sine=Math.sin,tau=2*Math.PI;
function strike(frame,hz,seconds,level,pan,wood=false){
 const pos=Math.round(frame*200);
 for(let j=0;j<seconds*12000&&pos+j<bed.length;j++){
  const t=j/12000,angle=tau*t*hz;
  const env=Math.min(1,t/(wood?.002:.025))*Math.exp(-5*t/seconds)*Math.min(1,(seconds-t)*4);
  const s=env*level*(wood?.4*noise()+sine(angle)+.33*sine(angle*1.49):sine(angle)+.29*sine(angle*2.006)+.18*sine(angle*3.001)+.1*sine(angle*4.03));
  bed[pos+j]+=s;side[pos+j]+=pan*s
 }
}
const scale=[146.832,220,293.665,369.994,440,554.365];
for(const [i,f] of [1,19,38,59,99].entries())strike(f,scale[[0,1,2,4,3][i]],4,360,i%2?.25:-.25);
let chapters=';FFMETADATA1\n';
for(const [i,s] of m.segments.entries()){
 const start=s.startFrame,end=start+s.durationFrames;
 chapters+='[CHAPTER]\nTIMEBASE=1/60\nSTART='+start+'\nEND='+end+'\ntitle='+s.title.replace(/[=#;\\]/g,'\\$&')+'\n';
 if(!s.audio)continue;
 const src=wav('videos/'+s.audio);
 if(Math.abs(src.length-s.audioDurationFrames*800)>800)throw Error('duration mismatch '+s.id);
 const first=800*(start+s.audioOffsetFrames);
 for(let j=0;j<src.length;j++){
  const p=4*(first+j);soundtrack.writeInt16LE(src[j],p);soundtrack.writeInt16LE(src[j],p+2)
 }
 const accents=Object.values(m.cues).filter(v=>v>start+30&&v<end);
 if(i%3===1||s.id==='copy'||s.id==='unified'){
  strike(start,scale[(ep+i)%3],3.65,174,-.26);
  strike(start+16,scale[3+(ep+i)%3],3.4,104,.28)
 }
 if(i%2===0&&s.id!=='wait'&&accents.length)strike(accents[0]+6,320,0.21,390,.12,true);
 if(['copy','second','isa_decode','schedule','paint','measure','tree'].includes(s.id))
   for(const [j,f] of accents.entries())strike(f+9,430+56*j,.19,510,.1*j-.3,true)
}
for(const [j,k] of [4,3,1,2,0].entries())strike(m.totalFrames-244+j*35,scale[k],3.1,194,j%2?.3:-.3);
for(let i=0;i<n;i++){
 if(!(i%4))air=.975*air+noise()*2.5;
 const j=i>>>2,d=Math.min(1,(n-i)/30000,i/3000);
 const center=(bed[j]+air)*d,lr=side[j]*d;
 const v=soundtrack.readInt16LE(4*i)+center;
 soundtrack.writeInt16LE(Math.min(32767,Math.max(-32768,v-lr)),4*i);
 soundtrack.writeInt16LE(Math.min(32767,Math.max(-32768,v+lr)),4*i+2)
}
fs.writeFileSync(root+'/chapters.txt',chapters);
fs.writeFileSync(root+'/mix.pcm',soundtrack);
const limit=ep===2?0.705:0.76; // Headroom for measured AAC intersample peaks.
const trim=ep===2?'volume=0.3dB,':'';
if(!process.argv.includes('--pcm-only'))run('ffmpeg',['-nostdin','-v','error','-y','-f','s16le','-ar','48000','-ac','2','-i',root+'/mix.pcm','-af','volume=11.5dB,alimiter=limit='+limit+':attack=4:release=18:level=false:latency=true,'+trim+'apad,atrim=end_sample='+n+',asetpts=N/SR/TB','-ar','48000','-c:a','aac','-b:a','256k',root+'/mix.m4a'],{stdio:'inherit'});
console.log(id,'audio',n,'samples per channel');

fs.writeFileSync(receipt,JSON.stringify({key,pcm:await digest(outputs.slice(0,2)),full:only?null:await digest(outputs)}));
