import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
const root=(process.env.TECHVIDEO_GPU_ARCHIVE||'../Raw/AI_Infra/GPU_Architecture')+'/',ref='videos/_shared/unit2/refs/';
export function materials(i){
 const pictures={},code={};
 const image=(key,path)=>pictures[key]={picture:'data:image/png;base64,'+fs.readFileSync(path).toString('base64')};
 function page(key,path,n){
 const data=execFileSync('pdftoppm',['-f',String(n),'-singlefile','-scale-to','1750','-jpeg',root+path],{maxBuffer:6000000});
 pictures[key]={picture:'data:image/jpeg;base64,'+data.toString('base64')}
 }
 if(i===1||i===5){
 for(const key of ['ad102-full-gpu','sm'])image(key,'videos/unit1-02/model/refs/nvidia-ada-'+key+(key==='sm'?'-architecture':'')+'.png')
 }
 if(i===1)page('fermi','01_nvidia_whitepapers/NVIDIA_Fermi_GF100_Whitepaper.pdf',18);
 if(i===2)page('eth','04_university_lectures/ETH_Mutlu_Fall2025_Lec29a_SIMD.pdf',89);
 if(i===4){for(const n of [32,33])page('v'+n,'01_nvidia_whitepapers/NVIDIA_Volta_GV100_Whitepaper.pdf',n)}
 for(const f of fs.readdirSync(ref))code[f]=fs.readFileSync(ref+f,'utf8').trim().split(/\r?\n/);
 for(const f of ['cta_dispatch','warp_sched','scoreboard','scoreboard_table','split_join','ipdom_stack','opc_gpr_bank','opc_unit'])code[f]=fs.readFileSync(root+'05_open_rtl/vortex/hw/rtl/core/VX_'+f+'.sv','utf8').split(/\r?\n/);
 return {pictures,code}
}
