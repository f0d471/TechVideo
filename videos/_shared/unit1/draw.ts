import scenes1 from '../../unit1-01/scenes.json';
import scenes2 from '../../unit1-02/scenes.json';
import scenes3 from '../../unit1-03/scenes.json';
import scenes4 from '../../unit1-04/scenes.json';
const layouts:Record<string,string>[]=[{},scenes1,scenes2,scenes3,scenes4];
import {state,smooth,seq,type Scene} from './model';
import {deepView} from './depth/draw';
import {courseView} from './course';
import {c,init,ground,finish,title,rect,center,ink,ivory,blue,grad} from './ink';
import {opening,units} from './objects';
import {parallel} from './parallel';
import {graphics} from './graphics';
import {instruction} from './instruction';
import {memory} from './memory';
import type {VideoManifest} from '../../../src/core/timeline';
export const background='unit1-03/model/refs/grey-studio-window-shadow.webp';
export function draw(ctx:CanvasRenderingContext2D,bg:HTMLImageElement,m:VideoManifest,f:number){
 const s=state(m,f);
 init(ctx,bg);c.save();ground();
 if(!s.k)opening(s);
 else{
   const push=smooth((f-s.start)/44);
   c.save();c.translate(0,20*(1-push));c.globalAlpha=.48+.52*push;
   title(s.title,s.ep,units[s.ep]);
   if(layouts[s.ep][s.id]==='detail'&&s.id!=='isa_decode')deepView(s);
   else if(!layouts[s.ep][s.id]||!courseView(s))[opening,parallel,graphics,instruction,memory][s.ep](s);
   c.restore();
 }
 finish();
 if(s.cap){
   const str=s.cap.text;
   c.font='500 38px "Inter","Noto Sans SC"';
   const w=Math.min(1740,Math.ceil(c.measureText(str).width)+70);
   rect(960-w/2,975,w,75,'#102330f5');rect(960-w/2,975,6,75,'#dda956');
   center(str,960,1011,38,ivory,w-44);
 }
 c.restore()
}
// Ink animation exposes on threes. Between movements only the subtitle and hard cue boundaries change.
export function frames(m:VideoManifest){
 const out=new Set<number>();
 for(const seg of m.segments){
   const a=seg.startFrame,b=a+seg.durationFrames;
   const s=state(m,a);
   for(const [i,start] of s.marks.entries()){
    const len=(s.marks[i+1]??b)-start;
    let span=i?Math.min(88,len*.6):Math.min(220,b-a);
    if(seg.id==='seg1_cpp_to_nvcc'&&i===5)span=len;
    if(['chain','schedule','race','copy'].includes(seg.id))span=Math.max(span,len*.9);
    for(let j=0;j<=span&&j<len;j+=3)out.add(start+j);
    out.add(Math.min(start+Math.ceil(span),b-1));
   }
   for(const cap of seg.captions??[]){out.add(cap.startFrame);out.add(cap.endFrame)}
 }
 return [...out].filter(x=>x>=0&&x<m.totalFrames).sort((a,b)=>a-b)
}
