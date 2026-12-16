// The review player and the frame renderer use these states independently of timing.
export function mixAt(x:number,y:number){
 const w=[(4-x-y)/4,x/4,y/4];
 return {w,areas:w.map(v=>v*8),inside:w.every(v=>v>=0)};
}
export function decodeAdd(b:number,a:number,d:number){
 if((b!==0xd0&&b!==0xc2)||![a,d].every(n=>Number.isInteger(n)&&n>=0&&n<=0xffffffff))throw RangeError();
 const to=b&7,src=(b>>3)&7,sum=a+d;
 return {mod:b>>>6,src,to,eax:to===0?sum>>>0:a,edx:to===2?sum>>>0:d,cf:sum>0xffffffff,zf:(sum>>>0)===0};
}
export function copyAt(bytes:number){
 if(!Number.isInteger(bytes)||bytes<0||bytes>48)throw RangeError();
 const result=new Uint8Array(4).fill(255);
 for(let j=0;j<4;j++)if(36+j<bytes)result[j]=j===0?57:0;
 return [...result].reverse().map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase();
}
export function atIndex(i:number){return {index:i,active:i<10,a:i+10,b:2*i+20,offset:4*i,value:i<10?30+3*i:0xffffffff}}
export function transferBytes(n:number,k:number,mode:0|1|2){return 4*n*[3*k,2*k+1,3][mode]}
