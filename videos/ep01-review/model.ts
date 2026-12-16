export const pixels=Array.from({length:10},(_,i)=>10+i);
export const prefix=pixels.map((_,i)=>pixels.slice(0,i+1).reduce((a,b)=>a+b,0));
export const tree=[pixels];
while(tree.at(-1)!.length>1){
 const a=tree.at(-1)!;
 tree.push(a.filter((_,i)=>!(i%2)).map((_,i)=>a[2*i]+(a[2*i+1]??0)));
}
export const completion=(count:number,width:number,cost:number,chain=false)=>Math.ceil(count/(chain?1:width))*cost;
export const price=(f:number,size:number)=>[(1-f)/Math.sqrt(size),f/(16/size*Math.sqrt(size))];
export const transfer=(n:number,local=false)=>[2,local?0:2*n,n];
export const sections=['数据依赖与并行性','延迟与吞吐率','CPU 与 GPU 的硬件结构','存储器与计算单元','GPU 的适用范围'];
