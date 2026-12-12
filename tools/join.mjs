import {second,episodes,cache as batch,out as targetDir} from './catalog.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync,spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const target=path.resolve(targetDir+(second?'/第二单元-从线程块到执行单元.mp4':'/第一单元-从零看懂GPU体系结构.mp4'));
process.chdir(batch);

let pts=0, ffmeta=';FFMETADATA1\n', tracks='', filters=[],args=[];
for(const ep of episodes){
 const probe=JSON.parse(fs.readFileSync(ep+'/probe.json'));
 const n=Number(probe.streams[0].nb_frames);
 tracks+="file '"+ep+"/picture.mp4'\nduration "+(n/60).toFixed(9)+'\n';
 ffmeta+=fs.readFileSync(ep+'/chapters.txt','utf8').split('\n').slice(1).map(s=>s.replace(/^(START|END)=(\d+)$/,(_,k,v)=>k+'='+(pts+Number(v))).replace(/^title=/,(second?'title=0'+(4+ep):'title=0'+ep)+' · ')).join('\n');
 args.push('-f','s16le','-ar','48000','-ac','2','-i',ep+'/mix.pcm');
 filters.push('['+ep+':a]volume=11.5dB,alimiter=limit='+(ep===2?'0.705':'0.76')+':attack=4:release=18:level=false:latency=true,'+(ep===2?'volume=0.3dB,':'')+'apad,atrim=end_sample='+n*800+',asetpts=N/SR/TB[a'+ep+']');
 pts+=n;
}
filters.push(episodes.map(i=>'[a'+i+']').join('')+'concat=n='+episodes.length+':v=0:a=1[audio]');
fs.writeFileSync('unit.ffmetadata',ffmeta);
fs.writeFileSync('unit.ffconcat',tracks);
execFileSync('ffmpeg',['-v','error','-y','-f','concat','-safe','0','-i','unit.ffconcat',...args,'-f','ffmetadata','-i','unit.ffmetadata','-filter_complex',filters.join(';'),'-map','0:v','-map','[audio]','-map_chapters',String(episodes.length+1),'-metadata',second?'title=从零看懂 GPU 体系结构 · 第二单元':'title=从零看懂 GPU 体系结构 · 第一单元','-c:v','copy','-c:a','aac','-b:a','256k','-movflags','+faststart','unit.mp4'],{stdio:'inherit'});
const info=JSON.parse(execFileSync('ffprobe',['-v','error','-show_entries','stream=codec_name,duration,nb_frames,r_frame_rate,width,height,start_time,sample_rate,time_base:chapter=start_time,end_time','-of','json','unit.mp4']));
const [v,a]=info.streams;
const stamps=execFileSync('ffprobe',['-v','error','-select_streams','v:0','-show_entries','packet=pts','-of','csv=p=0','unit.mp4'],{maxBuffer:10e6}).toString().trim().split(/\r?\n/).map(Number).sort((a,b)=>a-b);
if(stamps.length!==pts||v.time_base!=='1/90000'||stamps.some((x,i)=>x!==1500*i)||+v.nb_frames!==pts||v.r_frame_rate!=='60/1'||Math.abs(a.duration-v.duration)>.002||+v.start_time||+a.start_time||info.chapters.length!==ffmeta.split('[CHAPTER]').length-1)throw Error(JSON.stringify({v,a,count:stamps.length,chapters:info.chapters.length,firstMismatch:stamps.findIndex((x,i)=>x!==1500*i)}));
const result=spawnSync('ffmpeg',['-hide_banner','-nostats','-xerror','-i','unit.mp4','-filter_complex','[0:v]blackdetect=d=0.015:pix_th=0.1[v];[0:a]ebur128=peak=true:framelog=verbose[a]','-map','[v]','-map','[a]','-f','null','-'],{encoding:'utf8'});
fs.writeFileSync('unit.log',result.stderr);
if(result.status||result.stderr.includes('black_start:')) throw Error(result.stderr.slice(-1200));
const hash=createHash('sha256');
for await(const chunk of fs.createReadStream('unit.mp4'))hash.update(chunk);
const sha=hash.digest('hex');
fs.writeFileSync('unit.json',JSON.stringify({sha,...info},null,2));
fs.renameSync('unit.mp4',target);
console.log(v,a,sha,result.stderr.slice(-450));
