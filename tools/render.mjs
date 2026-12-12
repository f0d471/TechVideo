import os from 'node:os';
import {second,cache as batch,edition,evidence} from './catalog.mjs';
// Local batch export of the same frame function used by the Remotion compositions.
import fs from 'node:fs';
import path from 'node:path';
import {spawn,execFileSync} from 'node:child_process';
import http from 'node:http';
import {buildSync} from 'esbuild';
import env from './env.cjs';
import {randomUUID} from 'node:crypto';
const [ep,mode='proof']=process.argv.slice(2);
if(!['film','proof','plates'].includes(mode))throw Error('Expected film, proof or plates');
const m=edition(ep);
const folder=path.resolve(batch+'/'+ep),root=path.join(folder,mode);
fs.mkdirSync(root,{recursive:true});
const archive=evidence(ep);
const scratch=mode==='film'?fs.mkdtempSync(path.join(os.tmpdir(),'tv-film-')):root;
function encode(){
 const keys=JSON.parse(fs.readFileSync(root+'/schedule.json'));
 const sources=new Map(keys.map(k=>[k,path.join(scratch,String(k)).replaceAll('\\','/')]));
 const lines=keys.map((v,i)=>"file '"+(sources.get(v)??v)+".jpg'\nduration "+((keys[i+1]??m.totalFrames)-v)/25).join('\n');
 fs.writeFileSync(root+'/timing.ffconcat',lines+"\nfile '"+(sources.get(keys.at(-1))??keys.at(-1))+".jpg'\n");
 execFileSync('ffmpeg',['-v','error','-y','-f','concat','-safe','0','-i',root+'/timing.ffconcat','-vf',second?'settb=1/1500,setpts=round(PTS*25/60),scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p,fps=60':'settb=1/1500,setpts=round(PTS*25/60),fps=60,scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-frames:v',String(m.totalFrames),'-c:v',...(second?['h264_nvenc','-preset','p4','-rc','vbr','-cq','18','-b:v','0','-g','480','-bf','2']:['libx264','-threads','6','-crf','15','-preset','superfast']),'-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-video_track_timescale','90000',folder+'/picture.mp4'],{stdio:'inherit'});
}
const code=buildSync({entryPoints:['videos/_shared/unit1/export.ts'],bundle:true,write:false,platform:'browser'}).outputFiles[0].contents;
const keysFile='releases/Unit0'+(second?2:1)+'/'+ep+'/schedule.json';
const checkpoints=mode==='plates'&&fs.existsSync(keysFile)?JSON.parse(fs.readFileSync(keysFile)):[];
const samples=m.segments.flatMap((s,i)=>{
 const start=s.startFrame,end=start+s.durationFrames;
 return mode==='plates'?[checkpoints.findLast(f=>f>=start&&f<=start+(end-start)*.7)??start+Math.floor((end-start)*.7)]:[...new Set([start,...Object.values(m.cues).filter(v=>v>start&&v<end)])].map((v,j,all)=>Math.min(v+144,(all[j+1]??end)-1))
});
const css=['noto-sans-sc/500','noto-sans-sc/700','jetbrains-mono/700','inter/500','inter/700'].map(id=>fs.readFileSync('node_modules/@fontsource/'+id+'.css','utf8').replaceAll('./files/','/fonts/'+id.split('/')[0]+'/files/')).join('\n');
let n=0,keys=[],chrome;
const session=randomUUID();
const server=http.createServer(async(req,res)=>{
 const u=req.url;
 const reply=(data,type='text/plain')=>{res.setHeader('content-type',type);res.end(data)};
 if(req.headers.host!=='127.0.0.1:'+server.address().port){res.writeHead(403);res.end();return}
 if(u==='/'+session)return reply('<meta charset="utf-8"><style>'+css+'</style><script src="/render.js"></script>','text/html');
 if(req.headers['sec-fetch-site']!=='same-origin'){res.writeHead(403);res.end();return}
 if(u==='/render.js')return reply(code,'text/javascript');
 if(u==='/spec')return reply(JSON.stringify({m,mode,samples,archive}),'application/json');
 if(/^\/fonts\/[a-z-]+\/files\/[\w.-]+\.woff2?$/.test(u))return reply(fs.readFileSync('node_modules/@fontsource/'+u.slice(7)),'font/woff2');
 if(u==='/videos/unit1-03/model/refs/grey-studio-window-shadow.webp')return reply(fs.readFileSync(u.slice(1)),'image/webp');
 const parts=[];for await(const p of req)parts.push(p);const body=Buffer.concat(parts);
 if(u==='/schedule'){keys=JSON.parse(body);console.log(m.id,mode,keys.length);fs.writeFileSync(root+'/schedule.json',body)}
 else if(/^\/frame\/\d+$/.test(u)&&Number(u.slice(7))===keys[n-1])return reply('ok');
 else if(/^\/frame\/\d+$/.test(u)&&Number(u.slice(7))===keys[n]){
  const jpg=Buffer.from(body.toString(),'base64');
  if(jpg.readUInt16BE(0)!==0xffd8||jpg.readUInt16BE(jpg.length-2)!==0xffd9)throw Error('JPEG not complete');
  fs.writeFileSync(scratch+'/'+keys[n++]+'.jpg',jpg);
  if(n%500===0)console.log(n,'/',keys.length);
 }else if(u==='/end'||u==='/error'){
   reply('done');server.close();chrome.kill();
   if(body.length||n!==keys.length){console.error(body.toString());process.exitCode=1;return}
   if(mode==='film')encode();
   if(scratch!==root){for(const f of keys)fs.unlinkSync(path.join(scratch,f+'.jpg'));fs.rmdirSync(scratch)}
   console.log('finished',n);return
 }else res.statusCode=404;
 reply('ok')
});
server.listen(0,'127.0.0.1',()=>{
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'tv-render-'+session+'-'));
 chrome=spawn(env.chrome,['--headless=new','--no-first-run','--no-default-browser-check','--disable-background-networking','--disable-gpu','--user-data-dir='+profile,'http://127.0.0.1:'+server.address().port+'/'+session],{stdio:'ignore',windowsHide:true});
 chrome.once('close',()=>{
   if(server.listening){server.close();process.exitCode=1}
   fs.rm(profile,{recursive:true,force:true,maxRetries:6,retryDelay:200},err=>{
     if(err)console.warn('Temporary Chrome profile still in use',profile,err.message);
   });
 });
});
