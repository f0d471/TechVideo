// Pin current production inputs without copying private audio or the PDF library.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {books,lessons} from '../videos/_shared/unit1/reading.mjs';
const raw=process.env.TECHVIDEO_GPU_ARCHIVE||'../Raw/AI_Infra/GPU_Architecture';
const sum=b=>createHash('sha256').update(b).digest('hex');
export function inventory(unit,{legacy=false}={}){
 const list=new Set(['tools/provenance.mjs','tools/catalog.mjs','tools/release.mjs','tools/unit.mjs','tools/build_audio.py','tools/lexicon.json','package-lock.json','tools/render.mjs','tools/sound.mjs','tools/prepare.mjs','tools/join.mjs','videos/_shared/unit1/export.ts','videos/_shared/unit1/ink.ts','videos/_shared/unit1/model.ts','videos/_shared/unit1/draw.ts','videos/unit1-03/model/refs/grey-studio-window-shadow.webp']);
 for(const d of ['videos/_shared/unit'+unit,...fs.globSync('videos/unit'+unit+'-*')]){
  for(const file of fs.globSync(d+'/**/*',{withFileTypes:false})){
   if(!fs.statSync(file).isFile()||file.includes('__pycache__')||/cache\.json$|\.mp3$|\.srt$/.test(file))continue;
   list.add(file.replaceAll('\\','/'));
  }
 }
 for(const f of fs.globSync('videos/unit1-02/model/refs/*.png'))list.add(f.replaceAll('\\','/'));
 if(!legacy)for(const f of ['videos/_shared/caption.ts','config/editorial/language.json','tools/editorial.mjs','tools/lineage.mjs','tools/shots.mjs','tools/encoding.mjs','src/core/workload.ts'])list.add(f);
 const archive=new Set();
 if(unit===1){
  list.add('tools/sources.mjs');
  for(const k of ['cuda','hill','eth'])archive.add(books[k]);
  for(const p of lessons.flatMap(l=>l.proof)){
   if(p.book)archive.add(books[p.book]);
   if(p.file?.startsWith('vortex/'))archive.add('05_open_rtl/'+p.file);
  }
 }else{
  list.add('tools/unit2-sources.mjs');
  for(const f of ['01_nvidia_whitepapers/NVIDIA_Fermi_GF100_Whitepaper.pdf','04_university_lectures/ETH_Mutlu_Fall2025_Lec29a_SIMD.pdf','01_nvidia_whitepapers/NVIDIA_Volta_GV100_Whitepaper.pdf'])archive.add(f);
  for(const f of ['cta_dispatch','warp_sched','scoreboard','scoreboard_table','split_join','ipdom_stack','opc_gpr_bank','opc_unit'])archive.add('05_open_rtl/vortex/hw/rtl/core/VX_'+f+'.sv');
 }
 const hashes={};
 for(const key of [...list,...[...archive].map(k=>'archive/'+k)].sort()){
  const file=key.replace(/^archive\//,raw+'/');
  const buf=fs.readFileSync(file);
  hashes[key]=sum(/\.(?:ts|tsx|mjs|json|md|sh|cu|sv|c|txt)$/.test(key)?buf.toString('utf8').replaceAll('\r\n','\n'):buf);
 }
 return hashes;
}
export function record(unit){
 fs.writeFileSync('releases/Unit0'+unit+'/inputs.json',JSON.stringify(inventory(unit),null,2)+'\n');
}
