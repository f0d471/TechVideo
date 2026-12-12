// Every lesson uses the same vectors. Evidence for the two transfers is in unit1-04/model/refs.
import type {VideoManifest} from '../../../src/core/timeline';
export const seq=(n:number)=>Array.from({length:n},(_,i)=>i);
export const clamp=(t:number)=>Math.max(0,Math.min(1,t));
export const smooth=(n:number)=>{const t=clamp(n);return t*t*(3-2*t)};
export const sumTree=(xs:number[])=>{
 const rows=[xs];
 while(xs.length>1){xs=seq(Math.ceil(xs.length/2)).map(i=>xs[2*i]+(xs[2*i+1]??0)); rows.push(xs)}
 return rows;
};
export function slots(n:number,width:number){return seq(Math.ceil(n/width)*width).map(i=>({core:i%width,time:Math.floor(i/width),valid:i<n}))}
export const sampleWeights=(x:number,y:number)=>{
 // Top, lower left and lower right vertices in a normalized triangle.
 const a=1-y,c=x-.5*a;
 return [a,1-a-c,c];
};
export function exposure(round:number,done:boolean,copied:boolean) {
 const row=(n:number)=>seq(12).map(i=>i<n?30+i*3:0xffffffff);
 return {host:copied?row(round):round===10?row(8):null,device:row(done?round:0)}
}
export const cost=(steps:number,resident:boolean)=>3*16*(resident?1:steps);
export function med(x:number[]){return [...x].sort((a,b)=>a-b)[Math.floor(x.length/2)]}
export function state(m:VideoManifest,f:number){
 const k=m.segments.filter(x=>x.startFrame<=f).length-1;
 const seg=m.segments[k], start=seg.startFrame, end=start+seg.durationFrames;
 const marks=[...new Set([start,...Object.values(m.cues).filter(n=>n>start&&n<end)])].sort((a,b)=>a-b);
 const q=marks.filter(x=>x<=f).length-1, age=f-marks[q];
 const span=(marks[q+1]??end)-marks[q];
 const t=smooth(age/Math.min(88,span*.6));
 const p=smooth((f-start)/Math.min(seg.durationFrames,220));
 const cap=seg.captions?.find(c=>c.startFrame<=f&&f<c.endFrame);
 return {k,seg,start,end,marks,q,t,p,age,f,cap,span,id:seg.id,title:seg.title??'',ep:Number(m.id.slice(-1))};
}
export type Scene=ReturnType<typeof state>;
export function spoken(s:Scene,part:string){
 const cap=s.seg.captions?.find(x=>x.text.includes(part));
 if(!cap)throw Error('Missing phrase '+part+' in '+s.id);
 return s.f>=cap.startFrame
}
