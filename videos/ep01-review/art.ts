import {c,rect,line,text,center,ink,blue,clay,gray,green,ivory,sourceFrame} from '../_shared/unit1/ink';
import type {Scene} from '../_shared/unit1/model';
import {drawCaption} from '../_shared/caption';
export * from '../_shared/unit1/ink';
export type S=Scene;
export type Images=Record<string,HTMLImageElement>;
export const navy='#132e3d';
export function heading(s:S){
 text(s.title,106,124,57,ink,'left',1710);
}
export function cell(x:number,y:number,w:number,h:number,msg:string|number,col=blue,size=37,fg=ivory){
 rect(x-w/2,y-h/2+5,w,h,'#1529381c');
 rect(x-w/2,y-h/2,w,h,col);
 center(msg,x,y,size,fg,w-14);
}
export function doc(img:HTMLImageElement,ref:string,a:string,b:string,d:string,box?:[number,number,number,number]){
 sourceFrame(img,110,246,999,568,[0,0,1,1],box?[box]:[]);
 text(ref,1170,320,24,gray,'left',640);
 line(1170,365,1806,365,clay,3);
 text(a,1170,460,42,blue,'left',645);
 text(b,1170,561,35,ink,'left',645);
 text(d,1170,639,35,ink,'left',645);
}
export function caption(s:S){
 drawCaption(c,s.cap?.text);
}
export function bars(y:number,title:string,parts:number[],colors:string[],scale:number,unit:string,t:number){
 const x=478;
 text(title,106,y,36,ink,'left',345);
 let offset=x;
 for(const [i,v] of parts.entries()){
  if(!v)continue;
  const n=scale*v;
  rect(offset,y-39,n*t,78,colors[i]);
  if(t>.86&&n>46)center(Number(v.toFixed(4)),offset+n/2,y,30,ivory,n-8);
  offset+=n;
 }
 if(t>.86)text(Number(parts.reduce((a,b)=>a+b,0).toFixed(4))+' '+unit,offset+22,y,32,ink,'left',176);
}
export function key(items:string[],colors=[clay,blue,green]){
 items.forEach((a,i)=>{rect(477+i*370,276,24,24,colors[i]);text(a,519+i*370,288,26,ink,'left',307)});
}

export function spokenBy(s:S,phrase:string,fallback:number){
 const start=s.marks[s.q],end=start+s.span;
 const cap=s.seg.captions?.find(c=>c.startFrame>=start-5&&c.startFrame<end&&c.text.includes(phrase));
 return s.f>=(cap?.startFrame??start+s.span*fallback);
}
