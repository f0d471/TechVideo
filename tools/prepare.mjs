import fs from 'node:fs';
import {originals} from './sources.mjs';
import {cuts} from '../videos/_shared/unit1/closeups.mjs';
import {materials} from './unit2-sources.mjs';
const dir='videos/_shared/media/';
fs.mkdirSync(dir,{recursive:true});
const data=originals('out/Unit01');
for(let ep=1;ep<=9;ep++){
 const archive=ep>4?materials(ep-4):{};
 if(ep<=4) for(const [k,l] of data.entries()) if(l.ep===ep){
  archive['read_'+l.cue]={...l,k,rows:cuts[k],proof:l.proof.map((p,j)=>cuts[k].some(r=>r[0]===j)?p:null)};
 }
 if(ep===4)archive.images={proof:[{picture:'data:image/png;base64,'+fs.readFileSync('videos/unit1-02/model/refs/nvidia-ada-ad102-full-gpu.png','base64')}]};
 const id='unit'+(ep<=4?1:2)+'-0'+ep;
 fs.writeFileSync(dir+id+'.json',JSON.stringify(archive));
 console.log(id,Object.keys(archive).length);
}
