// Isolate a candidate cut from the release ledger, shared media, and Unit01 caches.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {renderPdfPage} from './sources.mjs';
import {hash} from './shots.mjs';
import assert from 'node:assert/strict';
const id='ep01-review',base='videos/'+id,engine='.cache/review-engine',media='videos/_shared/media/'+id+'.json';
const action=process.argv[2]??'proof';
if(!['prepare','boards','proof','film','sound','release','check-shots'].includes(action))throw Error(action);
const read=f=>JSON.parse(fs.readFileSync(f));
fs.mkdirSync(engine,{recursive:true});
if(action==='prepare'||!fs.existsSync(media)){
 const paper={};
 const file=base+'/436535.jpg';
 assert.equal((await import('node:crypto')).createHash('sha256').update(fs.readFileSync(file)).digest('hex'),'b46d02a42fd3bb13b022cefc5beaa997b1d7a28cd7b53e4413d940aa0dc4014d');
 const convert=args=>execFileSync('ffmpeg',['-loglevel','error','-i',file,...args],{maxBuffer:12e6});
 const raw=convert(['-vf','scale=1920:-1,format=gray','-f','rawvideo','-']);
 assert.equal(raw.length,1920*1528);
 const pos=800*1920+1440;
 assert.deepEqual([...raw.subarray(pos,pos+2)],[42,47]);
 paper.painting='data:image/jpeg;base64,'+fs.readFileSync(file).toString('base64');
 for(const name of ['gray','bright']){
  if(name==='bright')for(let i=0;i<raw.length;i++)raw[i]=Math.min(255,raw[i]+10);
  paper[name]='data:image/png;base64,'+execFileSync('ffmpeg',['-loglevel','error','-f','rawvideo','-pix_fmt','gray','-s','1920x1528','-i','-','-f','image2pipe','-vcodec','png','-'],{input:raw,maxBuffer:6e6}).toString('base64');
 }
 for(const [key,ref,p,crop] of [
  ['cuda','cuda',1],['hill','hill',1],['eth','eth',1],
  ['allocation','cuda',22,[.06,.03,.88,.39]],['cores','hill',3,[.06,.08,.88,.26]],
  ['rotate','eth',14],['offload','eth',23],['control','eth',22],['gpu','eth',6]
 ])paper[key]=renderPdfPage(ref,p,crop,1700);
 fs.mkdirSync('videos/_shared/media',{recursive:true});
 fs.writeFileSync(media,JSON.stringify(paper));
 if(action==='prepare')process.exit(0);
}
const script=read(base+'/script.json');
execFileSync(process.execPath,['tools/editorial.mjs',id],{stdio:'inherit'});
const boards=action==='boards';
let m;
if(boards){
 m={id,fps:60,segments:[],totalFrames:0,cues:{}};
 for(const s of script.segments){
  const start=m.totalFrames;
  m.cues[s.id]=start;
  for(const k of Object.keys(s.cues))m.cues[k]=(m.totalFrames+=240);
  m.totalFrames+=240;
  m.segments.push({id:s.id,title:s.title,startFrame:start,durationFrames:m.totalFrames-start,captions:[]});
 }
}else{
 m=read(base+'/build/manifest.json');
 assert.equal(read(base+'/build/audio_qa.json').warningCount,0);
 assert.equal(m.id,id);
 assert.equal(m.segments.length,script.segments.length);
 const plain=s=>s.replace(/[\s\p{P}]/gu,'');
 for(const [i,s] of m.segments.entries()){
  const a=script.segments[i];
  assert.equal(s.id,a.id);
  assert.equal(plain(s.captions.map(c=>c.text).join('')),plain(a.text));
  let last=s.startFrame;
  for(const k of Object.keys(a.cues)){
   assert(m.cues[k]>last&&m.cues[k]<s.startFrame+s.durationFrames,k);
   last=m.cues[k];
  }
 }
}
for(const s of m.segments)s.endFrame=s.startFrame+s.durationFrames;
const cache=boards?'.cache/ep01-boards':'.cache/ep01-review';
const out='out/Review/EP01';
fs.writeFileSync(engine+'/catalog-'+action+'.mjs',`import fs from 'node:fs';
export const second=false,cache='${cache}',out='${out}',episodeId=()=>'${id}';
export const edition=()=>JSON.parse(fs.readFileSync('${engine}/${action}.json'));
export const evidence=()=>JSON.parse(fs.readFileSync('${media}'));`);
fs.writeFileSync(engine+'/'+action+'.json',JSON.stringify(m));
for(const name of ['encoding.mjs','shots.mjs','env.cjs'])fs.copyFileSync('tools/'+name,engine+'/'+name);
const tool=['proof','boards','film'].includes(action)?'render':action;
let code=fs.readFileSync('tools/'+tool+'.mjs','utf8').replace('./catalog.mjs','./catalog-'+action+'.mjs');
if(tool==='render'){
 assert(code.includes('videos/_shared/unit1/export.ts'));
 code=code.replace('videos/_shared/unit1/export.ts',base+'/export.ts');
}
fs.writeFileSync(engine+'/'+tool+'-'+action+'.mjs',code);
const root=cache+'/1';
const fingerprint=()=>hash([...fs.globSync(base+'/*.ts'),base+'/script.json',base+'/436535.jpg',base+'/build/manifest.json',media,'videos/_shared/caption.ts','videos/_shared/unit1/ink.ts','videos/_shared/unit1/model.ts','tools/render.mjs','tools/encoding.mjs','tools/shots.mjs'].sort().map(f=>hash(fs.readFileSync(f))).join(''));
if(action==='release'){
 assert.equal(fs.readFileSync(root+'/inputs.sha','utf8'),fingerprint());
 execFileSync(process.execPath,['tools/review-ep01.mjs','sound'],{stdio:'inherit'});
}
execFileSync(process.execPath,[engine+'/'+tool+'-'+action+'.mjs','1',...(tool==='render'?[action==='film'?'film':'proof']:[])],{stdio:'inherit',env:{...process.env,TV_SHOT:'',TV_CANVAS:'cpu'}});
if(action==='film')fs.writeFileSync(root+'/inputs.sha',fingerprint());
if(action==='release'){
 fs.copyFileSync(base+'/build/captions.srt',out+'/EP01.srt');
 fs.copyFileSync(root+'/probe.json',out+'/probe.json');
 const current=new Set(fs.readdirSync(root+'/proof'));
 fs.cpSync(root+'/proof',out+'/frames',{recursive:true});
 for(const f of fs.readdirSync(out+'/frames'))if(/^\d+\.jpg$/.test(f)&&!current.has(f))fs.unlinkSync(out+'/frames/'+f);
}

if(action==='release'){
 const why=m.segments.map(s=>read(base+'/editorial.json')[s.id].why);
 assert.equal(why.length,m.segments.length);
 const data=m.segments.map((s,i)=>({start:s.startFrame/60,title:s.title,text:script.segments[i].text,why:why[i]}));
 const page=fs.readFileSync('tools/ep01-screening.html','utf8').replace('/*CHAPTERS*/',()=>JSON.stringify(data).replaceAll('<','\\u003c'));
 fs.writeFileSync(out+'/index.html',page);
}
