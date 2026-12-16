import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync as run} from 'node:child_process';
import {encoding,bt709,hasNvenc} from './encoding.mjs';
const root='.cache/benchmark',src=process.argv[2]||'.cache/Unit01/1/proof';
fs.mkdirSync(root,{recursive:true});
const files=JSON.parse(fs.readFileSync(src+'/schedule.json')).map(n=>n+'.jpg');
if(files.length<61)throw Error('Generate EP01 proof first');
const names=Array.from({length:61},(_,i)=>files[Math.floor(i*(files.length-1)/60)]);
const input=Buffer.concat(names.map(n=>fs.readFileSync(src+'/'+n)));
const base=['-f','mjpeg','-framerate','3','-i','pipe:0'];
const stats={names,sha:createHash('sha256').update(input).digest('hex'),ffmpeg:run('ffmpeg',['-version'],{encoding:'utf8'}).split('\n')[0],runs:[]};
for(const profile of ['reference','cpu',...(hasNvenc()?['gpu','delivery']:[])]){
 const {filter,opts}=encoding(profile),file=root+'/'+profile+'.mp4';
 const cmd=['-nostdin','-v','error','-y',...base,'-vf',filter,'-frames:v','1200','-c:v',...opts,...bt709,file];
 const t=performance.now();
 run('ffmpeg',cmd,{input});
 const seconds=(performance.now()-t)/1000;
 const probe=JSON.parse(run('ffprobe',['-v','error','-show_entries','stream=nb_frames,width,height,r_frame_rate,color_space','-of','json',file])).streams[0];
 if(+probe.nb_frames!==1200||probe.width!==1920||probe.height!==1080||probe.r_frame_rate!=='60/1'||probe.color_space!=='bt709')throw Error(file);
 // Score one real decoded frame per hold against each original JPEG in the same colour space.
 const log=profile+'.txt';
 run('ffmpeg',['-v','error',...base,'-i',file,'-filter_complex','[0:v]'+encoding('cpu').filter.replace(',fps=60','')+',trim=end_frame=60,setpts=N/(3*TB)[ref];[1:v]select=not(mod(n\\,20)),setpts=N/(3*TB)[test];[test][ref]ssim=stats_file='+root+'/'+log+':shortest=1','-f','null','-'],{input});
 const scores=[...fs.readFileSync(root+'/'+log,'utf8').matchAll(/All:([\d.]+)/g)].map(m=>Number(m[1]));
 if(scores.length!==60)throw Error('Unexpected SSIM sample count '+scores.length);
 const row={profile,seconds,bytes:fs.statSync(file).size,ssim:scores.reduce((a,b)=>a+b,0)/60,min:Math.min(...scores),probe};
 console.log(row);stats.runs.push(row);
 fs.writeFileSync(root+'/result.json',JSON.stringify(stats,null,2));
}
