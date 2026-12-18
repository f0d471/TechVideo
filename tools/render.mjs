import {compareReview} from './review-reuse.mjs';
import {layout,schedule,writeImage,hash,encode} from './shots.mjs';
const started=performance.now();
import os from 'node:os';
import {second,cache as batch,edition,evidence,entry} from './catalog.mjs';
// Local batch export of the same frame function used by the Remotion compositions.
import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import http from 'node:http';
import {buildSync} from 'esbuild';
import env from './env.cjs';
import {randomUUID} from 'node:crypto';
const [ep,mode='proof']=process.argv.slice(2);
if(!['film','proof','plates'].includes(mode))throw Error('Expected film, proof or plates');
const m=edition(ep);
const folder=path.resolve(batch+'/'+ep),root=path.join(folder,process.env.TV_SHOT?'preview':mode==='proof'&&process.env.TV_CANVAS==='gpu'?'proof-gpu':mode);
fs.mkdirSync(root,{recursive:true});
const archive=evidence(ep);
const selected=process.env.TV_SHOT;
if(selected&&!m.segments.some(s=>s.id===selected))throw Error('Unknown TV_SHOT');
let plan,comparison;
const code=buildSync({entryPoints:[entry],bundle:true,write:false,platform:'browser'}).outputFiles[0].contents;
const keysFile='releases/Unit0'+(second?2:1)+'/'+ep+'/schedule.json';
const checkpoints=mode==='plates'&&fs.existsSync(keysFile)?JSON.parse(fs.readFileSync(keysFile)):[];
const samples=m.segments.flatMap((s,i)=>{
 const start=s.startFrame,end=start+s.durationFrames;
 return mode==='plates'?[checkpoints.findLast(f=>f>=start&&f<=start+(end-start)*.7)??start+Math.floor((end-start)*.7)]:[...new Set([start,...Object.values(m.cues).filter(v=>v>start&&v<end)])].map((v,j,all)=>Math.min(v+144,(all[j+1]??end)-1))
});
const css=['noto-sans-sc/500','noto-sans-sc/700','jetbrains-mono/700','inter/500','inter/700'].map(id=>fs.readFileSync('node_modules/@fontsource/'+id+'.css','utf8').replaceAll('./files/','/fonts/'+id.split('/')[0]+'/files/')).join('\n');
let n=0,keys=[],chrome;
const accelerated=process.env.TV_CANVAS==='gpu';
const seed=hash(JSON.stringify([hash(code),hash(fs.readFileSync('videos/_shared/media/'+m.id+'.json')),hash(fs.readFileSync('videos/unit1-03/model/refs/grey-studio-window-shadow.webp')),css,fs.statSync(env.chrome).mtimeMs,hash(fs.readFileSync('package-lock.json')),accelerated]));
const session=randomUUID();
const server=http.createServer(async(req,res)=>{
 const u=req.url;
 const reply=(data,type='text/plain')=>{res.setHeader('content-type',type);res.end(data)};
 if(req.headers.host!=='127.0.0.1:'+server.address().port){res.writeHead(403);res.end();return}
 if(u==='/'+session)return reply('<meta charset="utf-8"><style>'+css+'</style><script src="/render.js"></script>','text/html');
 if(req.headers['sec-fetch-site']!=='same-origin'){res.writeHead(403);res.end();return}
 if(u==='/render.js')return reply(code,'text/javascript');
 if(u==='/spec')return reply(JSON.stringify({m,mode,samples,archive,accelerated}),'application/json');
 if(/^\/fonts\/[a-z-]+\/files\/[\w.-]+\.woff2?$/.test(u))return reply(fs.readFileSync('node_modules/@fontsource/'+u.slice(7)),'font/woff2');
 if(u==='/videos/unit1-03/model/refs/grey-studio-window-shadow.webp')return reply(fs.readFileSync(u.slice(1)),'image/webp');
 const parts=[];for await(const p of req)parts.push(p);const body=Buffer.concat(parts);
 if(u==='/schedule'){keys=JSON.parse(body);
  if(mode==='film'){
   if(process.env.TV_RECHECK==='1'&&!selected){
    plan={groups:layout(m,keys,seed,selected)};
    comparison=compareReview(m,plan,root);
   }else plan=schedule(m,keys,seed,selected);
   fs.writeFileSync(root+'/schedule.json',JSON.stringify(plan.groups.flatMap(g=>g.frames)));
   keys=comparison?plan.groups.flatMap(g=>g.frames):plan.missing;
  }else fs.writeFileSync(root+'/schedule.json',body);
  console.log(m.id,mode,keys.length,'to draw');return reply(JSON.stringify(keys),'application/json');}
 else if(/^\/frame\/\d+$/.test(u)&&Number(u.slice(7))===keys[n-1])return reply('ok');
 else if(/^\/frame\/\d+$/.test(u)&&Number(u.slice(7))===keys[n]){
  const jpg=body;
  if(jpg.readUInt16BE(0)!==0xffd8||jpg.readUInt16BE(jpg.length-2)!==0xffd9)throw Error('JPEG not complete');
  if(comparison)comparison.check(keys[n],jpg);
  else if(plan)writeImage(plan.byFrame.get(keys[n]),jpg);
  else fs.writeFileSync(root+'/'+keys[n]+'.jpg',jpg);
  n++;
  if(n%500===0)console.log(n,'/',keys.length);
 }else if(u==='/end'||u==='/error'){
   reply('done');server.close();chrome.kill();
   if(body.length||n!==keys.length){console.error(body.toString());process.exitCode=1;return}
   const compared=comparison?.finish();
   const drawMs=performance.now()-started;
   const result=plan?await encode(plan,selected?root:folder,selected):{};
   const report={...result,compared,seed,drawMs,totalMs:performance.now()-started,drawn:n,shots:plan?.groups.map(({segment,id,a,b})=>({segment,id,a,b}))};
   fs.writeFileSync(root+'/performance.json',JSON.stringify(report,null,2));
   if(!plan){
    const active=new Set(keys.map(k=>k+'.jpg'));
    for(const f of fs.readdirSync(root))if(/^\d+\.jpg$/.test(f)&&!active.has(f))fs.unlinkSync(path.join(root,f));
    const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
    const cards=keys.map(k=>{
     const s=m.segments.findLast(s=>s.startFrame<=k);
     return '<figure><a href="'+k+'.jpg"><img loading="lazy" src="'+k+'.jpg"></a><figcaption>'+esc(s.title)+' · '+k+'f · '+(k/60).toFixed(2)+'s<br>'+esc(s.id)+'</figcaption></figure>';
    });
    fs.writeFileSync(root+'/index.html','<!doctype html><meta charset="utf-8"><title>'+m.id+'</title><style>body{margin:4%;font:17px system-ui;color:#152938;background:#f2efe7}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,460px),1fr));gap:24px}figure{margin:0}img{width:100%}figcaption{line-height:1.7}</style><h1>'+m.id+' · 分镜与组件图鉴</h1><main>'+cards.join('')+'</main>');
   }
   console.log('finished',n,drawMs,report.totalMs);return
 }else res.statusCode=404;
 reply('ok')
});
server.listen(0,'127.0.0.1',()=>{
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'tv-render-'+session+'-'));
 chrome=spawn(env.chrome,['--headless=new','--no-first-run','--no-default-browser-check','--disable-background-networking',...(accelerated?['--enable-gpu']:['--disable-gpu']),'--user-data-dir='+profile,'http://127.0.0.1:'+server.address().port+'/'+session],{stdio:'ignore',windowsHide:true});
 chrome.once('close',()=>{
   if(server.listening){server.close();process.exitCode=1}
   fs.rm(profile,{recursive:true,force:true,maxRetries:6,retryDelay:200},err=>{
     if(err)console.warn('Temporary Chrome profile still in use',profile,err.message);
   });
 });
});
