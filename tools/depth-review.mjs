import {edition,out,records as cache,requireFirstUnit} from './catalog.mjs';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
requireFirstUnit();
const src='videos/_shared/unit1/depth/';
const notes=fs.readFileSync('videos/_shared/unit1/study.txt','utf8').trim().split('\n').map(x=>x.split('|'));
const clock=f=>new Date(f*1000/60).toISOString().slice(11,19);
let offset=0,count=0,sub=0;
const location=new Map();
for(let ep=1;ep<=4;ep++){
 const m=edition(ep);
 for(const s of m.segments){
 assert.equal(s.startFrame,m.cues[s.id]);
 count++;sub+=s.captions?.length||0;
 if(notes.some(row=>row[0]===s.id)){
 const end=s.startFrame+s.durationFrames;
 const inner=Object.values(m.cues).filter(f=>f>s.startFrame&&f<end).sort((a,b)=>a-b);
 const times=[s.startFrame,...new Set(inner)];
 assert.equal(times.length,1+Object.keys(JSON.parse(fs.readFileSync('videos/'+m.id+'/script.json')).segments.find(v=>v.id===s.id).cues??{}).length);
 location.set(s.id,{ep,start:s.startFrame+offset,local:s.startFrame,title:s.title,times});
 }
 }
 offset+=m.totalFrames;
}
assert.equal(location.size,notes.length);
const dest=out+'/实验证据';fs.mkdirSync(dest,{recursive:true});
for(const f of fs.readdirSync(src).filter(x=>/\.(cu|txt|c|sh|log)$/.test(x)))fs.copyFileSync(src+f,dest+'/'+f);
let md='# 第一单元 · 体系结构研读版\n\n'+clock(offset)+' · '+count+' 章 · '+sub+' 条字幕。时码以连续片为准。以下 30 处为本轮新录或重录章节。原有论文与源码精读见 [逐镜研读](逐镜研读.md)。\n\n';
for(const [id,source,question,answer] of notes){
 const {start,ep,title}=location.get(id);
 md+='## '+clock(start)+'　'+ep+' / '+title+'\n\n'+source+'\n\n**'+question+'**\n\n'+answer+'\n\n';
}
fs.writeFileSync(out+'/新增课程与实验核对.md',md);
console.log({offset,count,sub,notes:notes.length});
if(process.argv.includes('--frames')){
 const dir=out+'/新增镜头';fs.mkdirSync(dir,{recursive:true});
 let i=0;
 for(const [id] of notes){
 const {ep,times}=location.get(id);
 const src=JSON.parse(fs.readFileSync(cache+'/'+ep+'/probe.json')).file;
 const idx=id==='read_control'?3:id==='linker'?3:id==='isa_decode'?6:Math.min(2,times.length-1);
 const time=times[idx]/60+4;
 execFileSync('ffmpeg',['-loglevel','error','-ss',String(time),'-i',src,'-frames:v','1','-q:v','2','-y',dir+'/'+String(++i).padStart(2,'0')+'.jpg']);
 }
 execFileSync('ffmpeg',['-loglevel','error','-start_number','1','-i',dir+'/%02d.jpg','-vf','scale=480:270,tile=5x6','-frames:v','1','-q:v','2','-y',out+'/新增镜头.jpg']);
}
