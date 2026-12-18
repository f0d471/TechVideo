import {text,center,blue,clay,green,ink,gray,ivory,rect,line,dot,arrow} from '../unit1/ink';
export {text,center,blue,clay,green,ink,gray,ivory,rect,line,dot,arrow};
export type {Scene} from '../unit1/model';
export const ramp=(n:number)=>Math.min(1,Math.max(0,n));
export function track(x:number,y:number,X:number,Y:number,t:number,col=blue){
 arrow(x,y,X,Y,col,4);
 dot(x+(X-x)*ramp(t),y+(Y-y)*ramp(t),10,col);
}
export function slab(x:number,y:number,w:number,label:string,col=ink,size=36){
 rect(x-w/2,y-48,w,96,col);
 center(label,x,y,size,ivory,w-25);
}
export function equation(label:string,sub:string,x=1390){
 text(label,x-300,435,50,blue,'left',695);
 line(x-300,500,x+375,500,clay,3);
 text(sub,x-300,574,34,ink,'left',690);
}
export function graphPaper(x:number,y:number,w:number,h:number,step:number){
 for(let j=0;j<=h;j+=step)line(x,y+j,x+w,y+j,'#19395124',1);
 for(let i=0;i<=w;i+=step)line(x+i,y,x+i,y+h,'#19395124',1);
}

