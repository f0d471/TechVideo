import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {hasNvenc} from './encoding.mjs';
import env from './env.cjs';
import {hash} from './shots.mjs';
const mode=process.argv[2]||'all';
const want=k=>mode==='all'||mode===k;
const pkg=JSON.parse(fs.readFileSync('package.json'));
const run=(file,args)=>spawnSync(file,args,{encoding:'utf8',timeout:15000,windowsHide:true});
if(want('doctor')){
 const versions={};
 for(const cmd of ['ffmpeg','ffprobe','pdftoppm','nvidia-smi']){
  const bin=cmd==='ffprobe'?env.ffprobe:cmd;
  const r=run(bin,cmd==='nvidia-smi'?['--query-gpu=name,memory.total,driver_version','--format=csv,noheader']:[cmd==='pdftoppm'?'-v':'-version']);
  versions[cmd]=r.status===0?(r.stdout||r.stderr).split('\n')[0]:'unavailable';
 }
 console.log({node:process.version,cpu:os.cpus()[0].model,logical:os.availableParallelism(),ramGiB:os.totalmem()/2**30,freeGiB:os.freemem()/2**30,chrome:env.chrome,blender:env.blender,...versions,nvenc:hasNvenc(),alignment:process.env.TV_ASR_DEVICE||'CPU default; CUDA requires real inference'});
 if(!env.chrome||!fs.existsSync(env.chrome)||['ffmpeg','ffprobe','pdftoppm'].some(k=>versions[k]==='unavailable'))process.exitCode=1;
}
function inventory(root){
 const files=[];
 function walk(d){
  for(const item of fs.readdirSync(d,{withFileTypes:true})){
   if(item.isSymbolicLink())continue;
   const f=d+'/'+item.name;
   if(item.isDirectory())walk(f);else if(item.isFile())files.push(f);
  }
 }
 if(fs.existsSync(root))walk(root);
 return files;
}
if(want('cache')){
 const entries=fs.existsSync('.cache')?fs.readdirSync('.cache',{withFileTypes:true}):[];
 for(const e of entries.filter(e=>e.isDirectory()&&!e.isSymbolicLink())){
  const files=inventory('.cache/'+e.name);
  console.log(e.name,files.length,'files',Math.round(files.reduce((a,f)=>a+fs.statSync(f).size,0)/2**20),'MiB');
 }
}
if(want('assets')||want('code')||want('docs')){
 const files=['AGENTS.md','README.md','package.json',...['tools','videos','docs','src'].flatMap(inventory)];
 const text=files.filter(f=>/\.(tsx?|m?js|cjs|md|html|py|json)$/.test(f)&&!f.includes('/media/')&&!f.includes('/build/')).map(f=>[f,fs.readFileSync(f,'utf8')]);
 const joined=text.map(([,v])=>v).join('\n');
 const candidates={};
 if(want('assets')){
  const groups=new Map(),unlinked=[];
  for(const f of files.filter(f=>/\.(png|webp|jpe?g|woff2?|svg)$/.test(f))){
   const key=hash(fs.readFileSync(f));
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push(f);
   if(!joined.includes(path.basename(f)))unlinked.push(f);
  }
  candidates.duplicates=[...groups.values()].filter(g=>g.length>1);
  candidates.dynamicOrOrphanAssets=unlinked;
 }
 if(want('code')){
  const source=text.filter(([f])=>/\.(tsx?|m?js|cjs)$/.test(f));
  const prodSource=source.filter(([f])=>!f.includes('.test.')&&!f.includes('_template'));
  candidates.unreferencedModules=prodSource.filter(([f])=>/^(src|videos)\//.test(f)).filter(([f])=>{
   const name=path.basename(f).replace(/\.[^.]+$/,'');
   return !prodSource.some(([p,t])=>p!==f&&t.includes('/'+name));
  }).map(([f])=>f);
  candidates.dependencies=Object.keys(pkg.dependencies).filter(d=>!source.some(([,body])=>body.includes(d)));
 }
 if(want('docs')){
  for(const [f,t] of text.filter(([f])=>f.endsWith('.md')&&!f.startsWith('videos/'))){
   for(const [,script] of t.matchAll(/npm(?:\.cmd)? run ([a-z][a-z0-9:-]*)/gi)){
    if(!pkg.scripts[script]){console.error('Unknown script',f,script);process.exitCode=1}
   }
   for(const [,file] of t.matchAll(/node (tools\/[\w-]+\.mjs)/g))if(!fs.existsSync(file)){console.error('Missing CLI',f,file);process.exitCode=1}
  }
 }
 fs.mkdirSync('.cache',{recursive:true});
 fs.writeFileSync('.cache/health-'+mode+'.json',JSON.stringify(candidates,null,2));
 for(const [key,items] of Object.entries(candidates))console.log('Review only',key,items.length);
}
