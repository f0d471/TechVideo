import {type Frame,c,ink,ivory,green,blue,clay,gold,gray,screen,rect,text,center,tile,line,label,arrow,poly,dot,bench,grad,seq,paper,asm,lines,note,colors,code,chip,photo,lattice,bits,signal,warp,reductions,mask,collect,two,schedule} from './kit';
export function issue(s:Frame){
const {id,q,u,r,t}=s;
const data=code['observed.txt'].filter(x=>x.startsWith('budget')).map(v=>v.split(' ').slice(1).map(Number));
if(id==='gap'){
 const start=335,gap=q===0?4:7;for(const j of seq(10)){const x=start+j*144;center(j,x,304,29);line(x,346,x,818,'#44556644')}
 ;['读请求','写回 R2','加法','其他束'].forEach((v,i)=>{const y=402+i*112;text(v,100,y,33);line(start,y,1675,y,gray,2);if(i===3){if(q>=2)for(let j=1;j<gap;j++)tile(start+j*144,y,114,70,'W'+j,green,j<gap*u,32)}else tile(start+[0,gap,gap+1][i]*144,y,133,76,['LD','R2','ADD'][i],[blue,clay,green][i],true,31)});
 arrow(start+66,455,start+66+(gap*144-128)*u,455,clay);
 label('单出口示意　/　横轴为周期','读取提交 → 返回 → 使用');return}
if(['resident','small','shared'].includes(id)){
 let n=id==='small'?[32,32,48,64][q]:256;const kb=id==='shared'?[0,r<.55?32:48,16,16][q]:0;
 const [,,blocks,w]=data.find(a=>a[0]===n&&a[1]===kb*1024)!;
 if(id==='shared'){
 for(const [j,k] of [0,16,32,48].entries()){
 const count=data.find(a=>a[0]===256&&a[1]===1024*k)![2];const y=307+j*127;
 text(k+' KiB',112,y+34,30);for(const i of seq(6))tile(347+i*126,y+33,113,73,i<count?i+1:'',k===kb?blue:gray,i<count&&(k!==kb||i<count*u),28);text(count+' 块',1050,y+34,28)
 }
 }else{
 const b=bench(602,502,56,-.28,.93,32);
 for(const i of seq(48)){const x=(i%8-3.5)*1.45,z=(Math.floor(i/8)-2.5)*1.35;const live=i<w*u;
 b.slab(x,0,z,1.35,1.24,live?.51:.13,live?(n===48&&i%2?clay:blue):'#c8c9c2');
 if(n===48&&i%2&&live)b.slab(x+.33,.51,z,.63,1.23,.016,'#c8c9c2')}
 }
 center(w+' / 48 束　·　'+(100*w/48).toFixed(1)+'%',600,821,41,ink);
 const rows=id==='shared'?['每块申请 '+kb+' KiB','每块另有 1 KiB 保留','100 ÷ 17 ≈ 5.88','可驻留 '+blocks+' 块']:id==='small'?['块上限  24','每块  '+n+' 人',blocks+' 块 × '+Math.ceil(n/32)+' 束',blocks*n+' 条有效线程']:['1 536 ÷ 32 = 48 束','256 × 12 = 3 072','6 × 3 072 = 18 432','6 块 × 8 束 = 48 束'];
 note(rows,q);label('CUDA 驻留上限查询　/　sum',n===48?'橙色半格  =  16 个有效位置':'每格一束　·　未测动态活跃比例');return}
if(id==='hide'){
 const count=q===0?1:q===1||q===3?4:2,d=q===3?7:4;
 for(const j of seq(12)){const x=380+j*121;center(j,x,313,29,gray);for(const i of seq(4)){
 const sel=j%d===i&&j<12*u&&(i<count||q===2);
 tile(x,428+i*108,109,85,sel?'发射':'',colors[i],sel,31);
 if(!j)text(q===2?'束 '+Math.floor(i/2)+'  ·  链 '+(i%2):'线程束 '+i,117,428+i*108,30)}}
 label('教学排程　/　每拍一条','同链最小发射间隔  '+d+' 拍');return}
if(id==='book'){
 const show=[79,110,133,138,219,220];
 paper('Vortex　/　VX_scoreboard_table.sv',lines('scoreboard_table',show),[2,3,4,0][q],1080);
 center('inuse_regs',1499,325,35,gray);
 const free=q===3&&r>.58;
 for(const i of seq(8)){center('R'+i,1225+i*82,442,25);tile(1225+i*82,541,73,87,i===5&&!free?1:0,clay,i===5&&!free,38)}
 center(free?'写回完成，释放 R5':'R5　等待写回',1509,709,39,free?green:clay);
 label('目的标记　/　取无宽加载扩展的分支','逻辑推演　·　假设没有同时重新占用');return}
if(id==='grant'){
 paper('VX_scoreboard.sv　/　仲裁与交接节选',['172   arb_valid_in[w] =','      staging_if[w].valid && operands_ready[w]','      && fu_locked[w] && ~yield_r[w]','224   arb_ready_in[i] =','      ready_out_w && arb_onehot[i]','232   issue_fire = valid_out_w && ready_out_w'],q<2?[0,1,2]:q===2?[3,4]:5);
 if(q===3){for(let i=0;i<3;i++){text(['有效','接收','交接'][i],1170,399+i*138,34);for(let j=0;j<3;j++)tile(1374+j*168,399+i*138,144,83,i===0||j===2?1:0,i===2?green:blue,i===0||j===2)}}
 else note(['请求   0101','选中   0100','接收   0','交接   0000'],q,1206);
 label('每一位对应一个候选位置','有效 ∧ 接收　/　同时满足才计数');return}
if(id==='queue'){
 const left=[1,1,2,2,3,3,4];for(let j=0;j<7;j++){const x=222+239*j;
 center('第 '+(j+1)+' 拍',x,336,30);
 for(let i=0;i<4;i++)tile(x,739-i*89,185,77,'',i===3?clay:blue,i<left[j]&&j<7*u);
 center(j%2?'进 1 出 1':'进 1',x,830,30,gray)}
 label('队列深度 4　/　假定支持同时进出',q>=2?'VX_scoreboard_table.sv　271　·　goingfull':'七拍进七份，出三份');return}
if(id==='diagnose'){
 const rows=[[1,1,0,1,1,0,1,1],[1,1,1,0,1,1,1,1],[1,1,0,0,1,0,1,1]];
 rows.forEach((a,i)=>{const y=398+i*129;text(['有工作','下游接收','真正交接'][i],105,y,33);
 a.forEach((v,j)=>{const x=456+166*j;if(!i)center(j+1,x,288,29,gray);tile(x,y,148,91,v,v?i===2?green:blue:clay,j<8*u,43)})});
 if(q>=2)for(const j of seq(32))rect(370+j*42,767,37,45,j<2?blue:'#bcbfb9');
 label('八拍　/　五次交接',q<2?'缺工作 2 拍，缺接收 1 拍':'其中一条仅 2 / 32 位置参与');return}
throw Error(id)
}
