// A point transform has N independently writable outputs. A prefix step reads its predecessor.
export function brightness(values:readonly number[],delta=10){
 if(!values.length||!Number.isInteger(delta)||values.some(v=>!Number.isInteger(v)||v<0||v>255))throw RangeError('Expected grayscale samples');
 const prefix=[0];
 for(const v of values)prefix.push(prefix.at(-1)!+v);
 return {output:values.map(v=>Math.max(0,Math.min(255,v+delta))),prefix,mean:prefix.at(-1)!/values.length};
}
export function accumulate(sum:number,index:number,value:number,enable:boolean){
 return enable?{sum:sum+value,index:index+1}:{sum,index};
}
