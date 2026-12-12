export const seq=(n:number)=>Array.from({length:n},(_,i)=>i);
export const warp=(x:number,y:number,w=20)=>{const i=y*w+x;return {i,bundle:Math.floor(i/32),lane:i%32}};
export const reductions=()=>{
 let a=seq(32).map(i=>10+i);const stages=[a];
 for(const d of [16,8,4,2,1]){a=seq(d).map(i=>a[i]+a[i+d]);stages.push(a)}
 return stages
};
export function mask(mode:number,w:number){
 return seq(32).reduce((m,i)=>{const j=w*32+i;return m+((mode===0?j<32:mode===1?j%2===0:j<10)?2**i:0)},0)
}
export function collect(a:number,b:number,done:number,ready:boolean){
 const x=ready&&!(done&1),y=ready&&!(done&2)&&(!x||a%4!==b%4);
 const grant=Number(x)+2*Number(y),finish=(done|grant)===3;
 return {grant,finish,next:finish?0:done|grant}
}
export const two=(v:number)=>v.toString(2).padStart(2,'0');
export function schedule(costs:number[],n:number){
 const end=seq(n).map(()=>0);
 return costs.map((d,j)=>{const start=Math.min(...end),core=end.indexOf(start);end[core]+=d;return {start,core,d,j}})
}
