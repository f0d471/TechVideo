import {requireFirstUnit,episodes,records as batch,out as targetDir,edition} from './catalog.mjs';
requireFirstUnit();
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
const folder=targetDir;
const films=episodes.map(ep=>{
 const m=edition(ep);
 const scripts=JSON.parse(fs.readFileSync('videos/'+m.id+'/script.json')).segments;
 const byID=new Map(scripts.map(s=>[s.id,s.text]));
 const filename=path.basename(JSON.parse(fs.readFileSync(batch+'/'+ep+'/probe.json')).file);
 const snap=execFileSync('ffmpeg',['-v','error','-ss','2','-i',path.join(folder,filename),'-frames:v','1','-vf','scale=720:-2','-q:v','3','-f','image2pipe','-c:v','mjpeg','-']);
 return {filename,title:filename.slice(filename.indexOf("-")+1,-4),poster:'data:image/jpeg;base64,'+snap.toString('base64'),len:m.totalFrames/60,parts:m.segments.map((s,i)=>({name:(s.id.startsWith("read_")?"原件 · ":"")+s.title,start:s.startFrame/60,words:byID.get(s.id)||''}))};
});
let template=fs.readFileSync('tools/unit1-player.html','utf8');
template=template.replace('实验与制作资料</summary>', '实验与制作资料</summary><p><a href="新增课程与实验核对.md">30 节推导与自测</a>　<a href="实验证据/scan.cu">三方案源码</a>　<a href="实验证据/samples.txt">198 次实测</a>　<a href="实验证据/images.txt">三套设备映像</a>　<a href="实验证据/kernel.cu">双流程序</a></p>').replace('第四集用同一块 RTX 4060 Laptop GPU 比较两种传输方案。','第四集先比较两种方案，再加入只保留固定输入的对照，三组重新交替计时。').replace('这次实验两个中位数','第一轮实验两个中位数');
fs.writeFileSync(folder+'/index.html',template.replace('第一单元　计算机体系结构','第一单元　从程序到体系结构').replace('实验与制作资料</summary>','实验与制作资料</summary><p><a href="逐镜研读.md">逐镜研读与自测</a>　<a href="逐句字幕.srt">字幕时间码</a></p>').replace('/*FILMS*/',()=>JSON.stringify(films).replaceAll('<','\\u003c')));
