import {state,smooth} from '../unit1/model';
import {init,c,ground,finish,rect,title,center,ivory,ink,blue,gold} from './kit';
import {dispatch} from './dispatch';
import {warpView} from './warp';
import {issue} from './issue';
import {branch} from './branch';
import {operand} from './operand';
import type {VideoManifest} from '../../../src/core/timeline';
export {prepare2} from './kit';
export function unit2(ctx:CanvasRenderingContext2D,bg:HTMLImageElement,m:VideoManifest,f:number){
 const s=state(m,f),u=smooth(s.age/Math.min(185,s.span*.55)),r=Math.min(1,s.age/s.span);
 init(ctx,bg);c.save();ground();
 title(s.title,s.ep,['工作分配','向量与线程束','调度与依赖','控制流','操作数与执行'][s.ep-5]);
 c.save();c.globalAlpha=.62+.38*smooth((f-s.start)/28);c.translate(0,12*(1-smooth((f-s.start)/33)));
 [dispatch,warpView,issue,branch,operand][s.ep-5]({...s,u,r});c.restore();
 finish();
 if(s.cap){const v=s.cap.text;c.font='500 38px Inter,"Noto Sans SC"';const w=Math.min(1740,c.measureText(v).width+70);
 rect(960-w/2,975,w,75,'#102330f5');rect(960-w/2,975,6,75,gold);center(v,960,1011,38,ivory,w-44)}
 c.restore()
}
export function frames2(m:VideoManifest){
 const a=new Set<number>();
 for(const s of m.segments){
 const z=state(m,s.startFrame);
 z.marks.forEach((v,i)=>{const d=(z.marks[i+1]??z.end)-v;
 for(let j=0;j<d;j+=j<185?5:36)a.add(v+j);
 });
 for(const p of s.captions??[]){a.add(p.startFrame);a.add(p.endFrame)}
 }
 return [...a].filter(x=>x<m.totalFrames).sort((x,y)=>x-y)
}
