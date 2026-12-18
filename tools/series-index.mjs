import fs from 'node:fs';
import assert from 'node:assert/strict';
import {hash} from './shots.mjs';
const read=f=>JSON.parse(fs.readFileSync(f));
const out='out/Review/';
const items=[];
for(const [i,poster,title,description] of [
 [1,0,'为什么需要 GPU','比较维米尔画作的逐点提亮与累加。'],
 [2,0,'GPU 的架构演进','从画廊里的四个顶点到统一着色与矩阵运算。'],
 [3,0,'从 C++ 到 CUDA','拆开指令字节，追踪两种目标的编译和执行。'],
 [4,0,'异构存储与任务执行','沿着第十个结果检查复制范围与完成时机。']
]){
 const ep='EP0'+i,root=out+ep+'/',r=read(root+'review.json').summary,p=read(root+'probe.json');
 assert.equal(r.hash,p.sha);
 assert.equal(hash(fs.readFileSync(p.file)),r.hash);
 const dir=out+ep+'/frames/';
 const focus=poster;
 assert(Number.isFinite(focus));
 const frames=fs.readdirSync(dir).filter(f=>/^\d+\.jpg$/.test(f)).map(f=>Number.parseInt(f)).sort((a,b)=>Math.abs(a-focus)-Math.abs(b-focus));
 assert(frames.length);
 if(i>1){
  const html=fs.readFileSync(root+'index.html','utf8');
  assert(!/@(?:EP|TITLE|VIDEO)@/.test(html));
  assert(html.includes('src="'+p.file.slice(root.length)+'"'));
  assert(fs.existsSync(root+ep+'.srt'));
 }
 const img=ep+'/frames/'+frames[0]+'.jpg';
 const duration=Math.round(Number(p.streams[0].duration));
 items.push({ep,img,title,description,duration,chapters:r.chapters,file:p.file.slice(out.length),sha:r.hash});
}
const clock=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
const rows=items.map(({ep,img,title,description,duration,chapters,file})=>`<article><a href="${ep}/index.html"><img src="${img}" alt="${title}"><div><b>${ep}　·　${clock(duration)}　·　${chapters} 章</b><h2>${title}</h2><p>${description}</p></div></a><footer><a href="${ep}/index.html">分章播放与实验　↗</a><a href="${file}">MP4</a><a href="${ep}/frames/index.html">分镜</a></footer></article>`).join('');
fs.writeFileSync(out+'index.html',`<!doctype html><html lang="zh"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>GPU 体系结构 · 第一单元</title>
<style>body{max-width:1410px;margin:auto;padding:4vw;background:#f4f1ea;color:#152938;font:17px/1.65 system-ui,"Microsoft YaHei",sans-serif}header{letter-spacing:3px;border-bottom:1px solid #15293855;padding-bottom:13px;color:#175882}h1{font-size:clamp(30px,3.7vw,63px);letter-spacing:-.03em;margin:24px 0 38px}main{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:3vw}article{background:#fffcf5;box-shadow:0 6px 22px #1529380d}img{width:100%;display:block;aspect-ratio:16/9}div,footer{padding:22px 6%}h2{font-size:clamp(21px,2.1vw,36px);margin:6px 0}p{color:#526472;margin:0}a{color:inherit;text-decoration:none}a:hover{color:#b65532}b{font:600 16px monospace;color:#14705e}footer{border-top:1px solid #15293822;display:flex;gap:18px;color:#175882}footer a:first-child{margin-right:auto}@media(max-width:790px){main{grid-template-columns:1fr;gap:30px}footer{font-size:14px}}</style>
<header>TECHVIDEO　/　GPU 体系结构　　第一单元</header><h1>从图像计算到 CPU 与 GPU 的协作</h1><main>${rows}</main></html>`);
fs.writeFileSync(out+'unit01-review.json',JSON.stringify(items,null,2));
console.log(items.map(t=>[t.ep,t.duration,t.chapters,t.sha.slice(0,10)]));
