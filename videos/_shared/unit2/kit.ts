import {c,rect,screen,text,center,line,ink,gray,blue,green,clay,gold,ivory,bench,tile,arrow,label,dot} from '../unit1/ink';
import {seq} from './sim';
import type {Scene} from '../unit1/model';
export * from '../unit1/ink';
export * from './sim';
export type Frame=Scene&{u:number,r:number};
export const colors=[blue,clay,green,ink,'#776642'];
export let code:Record<string,string[]>={};
const figures:Record<string,HTMLImageElement>={};
export async function prepare2(data:{pictures:Record<string,{picture:string}>,code:typeof code}){
 code=data.code;
 await Promise.all(Object.entries(data.pictures).map(async([id,{picture}])=>{const img=new Image();img.src=picture;await img.decode();figures[id]=img}))
}
export function photo(id:string,x:number,y:number,w:number,h:number,region=[0,0,1,1]){
 const img=figures[id],W=img.width,H=img.height,[a,b,d,e]=region;const scale=Math.min(w/(W*d),h/(H*e));
 const dw=W*d*scale,dh=H*e*scale;
 c.save();c.shadowColor='#15293828';c.shadowBlur=32;c.shadowOffsetY=14;
 c.drawImage(img,W*a,H*b,W*d,H*e,x+(w-dw)/2,y+(h-dh)/2,dw,dh);c.restore()
}
export function paper(title:string,rows:string[],hot:number|number[],w=1030,x=94,y=269,h=557){
 screen(x,y,w,h);text(title,x+36,y+46,26,'#9eccd9','left',w-68);line(x+35,y+84,x+w-35,y+84,'#83959980');
 const dh=(h-122)/rows.length;
 rows.forEach((s,i)=>{const Y=y+102+(i+.5)*dh,on=[hot].flat().includes(i);
 if(on){rect(x+8,Y-dh*.48,w-8,dh*.96,'#ffffff11');rect(x+8,Y-dh*.48,5,dh*.96,gold)}
 text(s,x+38,Y,Math.min(40,dh*.55),on?gold:ivory,'left',w-76)})
}
export function lines(file:string,ids:number[]){return ids.map(i=>i+'   '+code[file][i-1].trim().replace(/\s+/g,' '))}
export function asm(name:string,list:string[]){
 return list.map(k=>{const row=code[name+'.sass'].find(l=>l.includes('/*'+k+'*/'));if(!row)throw Error(name+k);return k+'   '+row.split('*/')[1].split(';')[0].trim().replace(/\s+/g,' ')})
}
export function note(rows:string[],n:number,x=1190,w=618){
 const dy=Math.min(139,512/rows.length);rows.forEach((a,i)=>{const y=550+(i-(rows.length-1)*.5)*dy;
 if(i===n)rect(x,y-24,7,48,clay);
 text(a,x+28,y,i===n?43:35,i===n?ink:gray,'left',w-31)})
}
export function lattice(x:number,y:number,cols:number,rows:number,dx:number,dy:number,cell:(i:number)=>[string|number,string,boolean],font=30){
 for(const j of seq(cols*rows)){const [s,col,on]=cell(j);tile(x+j%cols*dx,y+Math.floor(j/cols)*dy,dx-6,dy-9,s,col,on,font)}
}
export function chip(u:number,x=593,y=572){bench(x,y,111,-.32+.12*u,.72+.05*u,28).chip(true)}
export function signal(names:string[],on:number,y=516,x=164,w=1580){
 const d=w/(names.length-1+0.6);
 names.forEach((v,i)=>{const a=x+d*(i+.3);if(i)arrow(a-d*.59,y,a-d*.41,y,gray);
 tile(a,y,d*.77,103,v,colors[i%4],i===on,36)})
}
export function bits(n:number,x:number,y:number,w:number,k=32,lit=32){
 for(const i of seq(k)){const b=Math.floor(n/2**i)%2;tile(x+w*(k-1-i+.5)/k,y,w/k-4,65,b,blue,!!b&&i<lit,Math.min(37,w/k*.7))}
}
export function unit(s:Frame,rows:string[],value:string,foot:string){
 note(rows,s.q);center(value,602,781,46,ink,963);label(foot,'教学示意　/　按标注单位读取')
}
