// Derived film states. Inputs are deliberately restricted to the worked examples.
export function edgeStep(n:number){
 if(!Number.isInteger(n)||n<0||n>5)throw RangeError();
 const x=2+n,Q=4*3-2*x;
 return {x,Q,D:Q-2};
}
export function addOne(input:0xffffffff|0x7fffffff){
 const value=(input+1)>>>0;
 return {value,cf:Number(input===0xffffffff),zf:Number(value===0),of:Number(input===0x7fffffff)};
}
export function memoryWord(n:number){
 if(!Number.isInteger(n)||n<0||n>48)throw RangeError();
 const data=new DataView(new ArrayBuffer(4));
 data.setUint32(0,0xffffffff,true);
 const source=new DataView(new ArrayBuffer(4));
 source.setUint32(0,57,true);
 for(let i=0;i<4;i++)if(n>36+i)data.setUint8(i,source.getUint8(i));
 return {bytes:Array.from({length:4},(_,i)=>data.getUint8(i).toString(16).toUpperCase().padStart(2,'0')),hex:data.getUint32(0,true).toString(16).toUpperCase().padStart(8,'0')};
}
export const arithmeticRuns=[
 {source:'add.cu',at:'0080',op:'IADD3 R7, R0, R7, RZ',write:'STG.E [R4.64], R7'},
 {source:'observe.cu',at:'00D0',op:'IADD3 R9, R4, R3, RZ',write:'STG.E [R6.64], R9'}
];

