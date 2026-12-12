export function accumulate(xs:number[],valid:boolean[]){
 let sum=0,n=0;
 return xs.map((x,i)=>{const candidate=sum+x;if(valid[i]){sum=candidate;n++}return {x,candidate,sum,n}})
}
export function budget(f:number){return [1-f+f/16,(1-f)/2+f/8,(1-f)/2+f/14,(1-f)/2+f/16]}
export function memorySegments(step:number,start:number){
 return Array.from({length:32},(_,i)=>Math.floor((start+i*step)/8))
}
export const units=(size:number,n=96)=>Math.ceil(n/size)*Math.ceil(size/32);
export const ringOffset=(row:number)=>row*64%65536;
export const depthWeight=(s:number)=>s/3/(1-s+s/3);
export const trace=accumulate([10,10,11,11],[true,false,true,true]);
