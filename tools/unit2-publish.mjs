import fs from 'node:fs';
import path from 'node:path';
import {execFileSync as run} from 'node:child_process';
import assert from 'node:assert/strict';
import {episodes,edition,second,out,records as cache} from './catalog.mjs';
if(!second)throw Error('Set TV_UNIT=2');
const src='videos/_shared/unit2/',read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const notes=new Map(fs.readFileSync(src+'study.txt','utf8').trim().split(/\r?\n/).map(x=>{const [id,...row]=x.split('|');return [id,row]}));
const time=f=>new Date(Math.round(f*1000/60)).toISOString().slice(11,23).replace('.',',');
const stamp=f=>time(f).slice(0,8);
const write=(f,x)=>fs.writeFileSync(out+'/'+f,x);
const full='第二单元-从线程块到执行单元.mp4';
const esc=v=>v.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
let frames=0,sub=[],films=[],chapter=0,md='# 第二单元 · 从线程块到执行单元\n\n时间对应连续版。源码取自本轮实验及 Vortex eec98f0783e6ee7eb25775c87fb9792439464f27。\n',html='';
fs.mkdirSync(out+'/镜头',{recursive:true});
fs.cpSync(src+'refs',out+'/实验',{recursive:true});
const refs=[
 ['CUDA 的线程层级','https://docs.nvidia.com/cuda/archive/12.9.1/cuda-c-programming-guide/index.html#thread-hierarchy'],
 ['PTX SM 编号','https://docs.nvidia.com/cuda/parallel-thread-execution/index.html#special-registers-smid'],
 ['Ada 调优指南','https://docs.nvidia.com/cuda/ada-tuning-guide/index.html'],
 ['Fermi 18','01_nvidia_whitepapers/NVIDIA_Fermi_GF100_Whitepaper.pdf#page=18'],
 ['Ada 10–11','01_nvidia_whitepapers/NVIDIA_Ada_AD102_Whitepaper.pdf#page=10'],
 ['Volta 图 21','01_nvidia_whitepapers/NVIDIA_Volta_GV100_Whitepaper.pdf#page=32'],
 ['ETH 向量通路','04_university_lectures/ETH_Mutlu_Fall2025_Lec29a_SIMD.pdf#page=89'],
 ['CUDA §8.2.3','02_nvidia_cuda_docs/CUDA_C_Programming_Guide.pdf#page=162'],
 ...['cta_dispatch','scoreboard','scoreboard_table','ipdom_stack','split_join','opc_gpr_bank','opc_unit'].map(f=>['VX_'+f,'05_open_rtl/vortex/hw/rtl/core/VX_'+f+'.sv'])
];
const href=(name,v)=>'<a href="'+v+'">'+name+'</a> ';
const links=refs.map(([n,v])=>href(n,v.startsWith('http')?v:'../../../Raw/AI_Infra/GPU_Architecture/'+v)).join(' ');
const lab=fs.readdirSync(src+'refs').map(n=>href(n,'实验/'+n)).join(' ');
for(const i of episodes){
 const ep=i+4,m=edition(i),root=cache+'/'+i,probe=read(root+'/probe.json'),script=read('videos/unit2-0'+ep+'/script.json');
 const filename=path.basename(probe.file);assert.equal(+probe.streams[0].nb_frames,m.totalFrames);
 const schedule=new Set(read(root+'/schedule.json'));
 const parts=[];md+='\n## EP0'+ep+'　'+script.title+'\n\n';html+='<h2>'+script.title+'</h2>';
 for(const [j,s] of m.segments.entries()){
 const {id,title,startFrame:start}=s;const [ref,question,answer]=notes.get(id);
 const at=stamp(start+frames);
 assert.equal(script.segments[j].id,id);
 parts.push({name:title,start:start/60,words:script.segments[j].text});
 const marks=[start,...[1,2,3].map(k=>m.cues[id+'_p'+k])];
 for(const f of marks)assert.ok(schedule.has(f));
 for(const c of s.captions){
 assert.ok(schedule.has(c.startFrame));assert.ok(c.startFrame>=start&&c.endFrame<=s.endFrame);
 sub.push((sub.length+1)+'\n'+time(frames+c.startFrame)+' --> '+time(frames+c.endFrame)+'\n'+c.text+'\n');
 }
 const k=({where:0,sm:1,lanes:0,packed:2,reduce:3,paths:2,dispatch:2,stack:2,volta:1,map:1,collect:2,bank:3,probe:1,small:2,sim:2,return:1})[id]??2;
 const jpg='镜头/'+String(++chapter).padStart(2,'0')+'.jpg';
 if(!fs.existsSync(out+'/'+jpg)||process.argv.includes('--refresh'))run('ffmpeg',['-loglevel','error','-y','-ss',String((marks[k]+Math.min(300,Math.floor(((marks[k+1]??s.endFrame)-marks[k])*.65)))/60),'-i',probe.file,'-frames:v','1','-q:v','2',out+'/'+jpg]);
 md+='### '+at+'　'+title+'\n\n'+ref+'\n\n**'+question+'**\n\n'+answer+'\n\n';
 html+='<section><button data-t="'+(frames+start)/60+'">'+at+'　'+esc(title)+'</button><small>'+esc(ref)+'</small><details><summary>'+esc(question)+'</summary>'+esc(answer)+'</details></section>';
 }
 films.push({filename,title:script.title,poster:'镜头/'+String(chapter-8).padStart(2,'0')+'.jpg',len:m.totalFrames/60,parts});
 frames+=m.totalFrames;
}
assert.equal(chapter,45);
write('逐句字幕.srt',sub.join('\n'));write('知识点与自测.md',md);
let template=fs.readFileSync('tools/unit1-player.html','utf8').replaceAll('第一单元','第二单元').replace('repeat(4,1fr)','repeat(5,1fr)').replaceAll("'0'+(i+1)","'0'+(i+5)").replace(/const goals=.*?;/,"const goals=['从 blockIdx 追到真实 SM 采样','从标量到向量与线程束','从驻留上限到有效交接','从条件投票到重汇聚','从读口争用到寄存器写回'];").replace(/<details><summary>实验与制作资料[\s\S]*?<\/details>/,'<details><summary>实验、原件与连续片</summary><p>'+href('连续版',full)+href('原件与自测','study.html')+href('字幕','逐句字幕.srt')+'</p><p>'+lab+'</p></details>');
write('index.html',template.replace('/*FILMS*/',()=>JSON.stringify(films).replaceAll('<','\\u003c')));
write('study.html',`<!doctype html><html lang=zh-CN><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>第二单元 · 原件与自测</title><style>body{margin:3%;background:#f6f2e9;color:#182e3d;font:17px/1.75 "Microsoft YaHei",sans-serif}main{display:grid;grid-template-columns:52% 45%;gap:3%}header{position:sticky;top:2%;align-self:start}video{width:100%}a,button{color:#115c7f}a{display:inline-block;margin:0 7px}section{border-top:1px solid #aaafa9;padding:20px 0}button{background:none;border:0;font:inherit;font-weight:bold;text-align:left;cursor:pointer;padding:0}small{display:block;color:#976047}summary{cursor:pointer}@media(max-width:850px){main{display:block}header{position:static}}</style><main><header><h1>第二单元 · 原件与自测</h1><video src="${full}" controls preload=metadata></video><p>点击章节定位，展开问题核对答案。论文及开源 RTL 链接依赖本机资料库。</p><details><summary>官方文档与开源实现</summary>${links}</details><details><summary>本机实验与仿真记录</summary>${lab}</details></header><div>${html}</div></main><script>document.onclick=e=>{if(e.target.dataset.t){let v=document.querySelector('video');v.currentTime=+e.target.dataset.t;v.play()}}</script></html>`);
run('ffmpeg',['-loglevel','error','-y','-start_number','1','-i',out+'/镜头/%02d.jpg','-vf','scale=432:244,tile=5x9','-frames:v','1','-q:v','2',out+'/实帧索引.jpg']);
console.log({frames,chapter,sub:sub.length,time:time(frames)});
