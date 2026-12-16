// Local review builds never write to the release catalog or EP01.
import fs from 'node:fs';
import {execFileSync as run} from 'node:child_process';
import assert from 'node:assert/strict';
import {hash} from './shots.mjs';
const [i,action='proof']=process.argv.slice(2);
assert(/^[234]$/.test(i)&&['boards','proof','film','sound','release','check-shots','verify','prepare'].includes(action));
const id='ep0'+i+'-review',ep='EP0'+i,dir='videos/'+id,old='unit1-0'+i,studio='videos/_shared/review',out='out/Review/'+ep;
const engine='.cache/engine-'+id,cache='.cache/'+(action==='boards'?ep+'-boards':id),root=cache+'/'+i;
const read=f=>fs.readFileSync(f,'utf8'),json=f=>JSON.parse(read(f)),save=(f,v)=>fs.writeFileSync(f,JSON.stringify(v));
const script=json(dir+'/script.json'),plan=json(dir+'/editorial.json');
const media='videos/_shared/media/'+id+'.json';
fs.mkdirSync(engine,{recursive:true});
run(process.execPath,['tools/editorial.mjs',id],{stdio:'inherit'});
if(action==='prepare'||!fs.existsSync(media)){
 const archive=json('videos/_shared/media/'+old+'.json');
 for(const key in archive)if(key!=='images'&&!plan[key])delete archive[key];
 if(i==='2')archive.art={proof:[{picture:'data:image/jpeg;base64,'+fs.readFileSync('videos/ep01-review/436535.jpg').toString('base64')}]};
 save(media,archive);
 if(action==='prepare')process.exit();
}
const boards=action==='boards';
let m={id,fps:60,totalFrames:0,cues:{},segments:[]};
if(boards){
 for(const s of script.segments){
  const start=m.totalFrames;
  m.cues[s.id]=start;
  for(const k in s.cues)m.cues[k]=(m.totalFrames+=240);
  m.totalFrames+=240;
  const parts=[0,...Object.values(s.cues).map(v=>s.text.indexOf(v)),s.text.length];
  const captions=parts.slice(1).map((v,j)=>({text:s.text.slice(parts[j],v).slice(0,16),startFrame:start+j*240,endFrame:start+j*240+240}));
  m.segments.push({id:s.id,title:s.title,startFrame:start,durationFrames:m.totalFrames-start,captions:[...captions,...parts.slice(1).map((v,j)=>({text:s.text.slice(parts[j],v),startFrame:start+j*240,endFrame:start+j*240+240}))]});
 }
}else{
 m=json(dir+'/build/manifest.json');
 assert.equal(m.id,id);assert.equal(m.segments.length,script.segments.length);
 const qa=json(dir+'/build/audio_qa.json');
 assert.equal(qa.warningCount,0);
 const plain=s=>s.replace(/[\s\p{P}]/gu,'');
 m.segments.forEach((s,j)=>{
  const a=script.segments[j];assert.equal(a.id,s.id);assert.equal(s.title,a.title);
  assert.equal(plain(s.captions.map(c=>c.text).join('')),plain(a.text));
  assert(s.words.length>0);
  let last=s.startFrame;
  for(const k in a.cues){assert(m.cues[k]>last&&m.cues[k]<s.startFrame+s.durationFrames,k);last=m.cues[k]}
 });
}
for(const s of m.segments)s.endFrame=s.startFrame+s.durationFrames;
const fingerprint=()=>hash([...fs.globSync(studio+'/*.ts'),...fs.globSync('videos/_shared/unit1/**/*.ts'),dir+'/script.json',dir+'/editorial.json',dir+'/build/manifest.json',media,'videos/_shared/caption.ts','tools/render.mjs','tools/encoding.mjs','tools/shots.mjs','tools/review-series.mjs'].sort().map(f=>hash(fs.readFileSync(f))).join(''));
const file=engine+'/'+action;
save(file+'.json',m);
fs.writeFileSync(file+'-catalog.mjs',`import fs from 'node:fs';
export const second=false,cache='${cache}',out='${out}',episodeId=()=>'${id}';
export const edition=()=>JSON.parse(fs.readFileSync('${file}.json'));
export const evidence=()=>JSON.parse(fs.readFileSync('${media}'));`);
for(const name of ['encoding.mjs','shots.mjs','env.cjs'])fs.copyFileSync('tools/'+name,engine+'/'+name);
const tool=['proof','boards','film'].includes(action)?'render':action==='verify'?'check-ep01':action;
let code=read('tools/'+tool+'.mjs').replace('./catalog.mjs','./'+action+'-catalog.mjs');
if(tool==='render')code=code.replace('videos/_shared/unit1/export.ts',studio+'/export.ts');
if(action==='verify')code=code.replaceAll('EP01',ep).replaceAll('ep01-review',id).replace(id+'/1/quality',id+'/'+i+'/quality');
const name=script.title.replace(/[？?]/g,'');
if(action==='release'){
 assert.equal(read(root+'/inputs.sha'),fingerprint());
 run(process.execPath,[process.argv[1],i,'sound'],{stdio:'inherit'});
 code=code.replace(/^const name=.*$/m,'const name='+JSON.stringify(name)+';');

}
fs.writeFileSync(file+'.mjs',code);
const before=action==='film'?fingerprint():'';
run(process.execPath,[file+'.mjs',i,...(tool==='render'?[action==='film'?'film':'proof']:[])],{stdio:'inherit',env:{...process.env,TV_SHOT:'',TV_CANVAS:'cpu'}});
if(action==='film'){assert.equal(fingerprint(),before);fs.writeFileSync(root+'/inputs.sha',before)}
if(action==='release'){
 fs.copyFileSync(dir+'/build/captions.srt',out+'/'+ep+'.srt');
 fs.copyFileSync(root+'/probe.json',out+'/probe.json');
 fs.cpSync(root+'/proof',out+'/frames',{recursive:true});
 const data=m.segments.map((s,j)=>({start:s.startFrame/60,title:s.title,text:script.segments[j].text,why:plan[s.id].why,source:plan[s.id].source}));
 const html=read('tools/series-screening.html').replaceAll('@TITLE@',script.title).replace('@VIDEO@','0'+i+'-'+name+'.mp4').replace('@EP@',i).replace('/*CHAPTERS*/',()=>JSON.stringify(data).replaceAll('<','\\u003c'));
 fs.writeFileSync(out+'/index.html',html);
}
