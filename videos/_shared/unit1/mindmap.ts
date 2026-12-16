// Shared two-level editorial Mind Map engine (overview + focused branch zoom).
import {c,rect,line,text,center,dot,headerWithStage,ink,blue,green,gold,gray,ivory} from './ink';
import {smooth,type Scene} from './model';

export type MindNode={
 id:string;
 num:string;
 title:string;
 sourceTag:string;
 intuitionHint:string;
 contraHint:string;
};

export type MindBranch={
 num:string;
 title:string;
 color:string;
 tint:string;
 nodes:MindNode[];
};

export type MindMapSpec={
 ep:number;
 rootLines:[string,string];
 subtitle:string;
 branches:MindBranch[];
};

function flatNodes(spec:MindMapSpec){
 const out:{branchIdx:number;localIdx:number;globalIdx:number;branch:MindBranch;node:MindNode}[]=[];
 let g=0;
 spec.branches.forEach((branch,bi)=>{
  branch.nodes.forEach((node,li)=>{
   out.push({branchIdx:bi,localIdx:li,globalIdx:g++,branch,node});
  });
 });
 return out;
}

function drawDraftingGrid(){
 c.save();
 c.fillStyle='#15293814';
 for(let x=60;x<1880;x+=44){
  for(let y=116;y<956;y+=44){
   c.fillRect(x,y,2,2);
  }
 }
 c.restore();
}

function bezierPoint(p0:[number,number],p1:[number,number],p2:[number,number],p3:[number,number],t:number):[number,number]{
 const u=1-t;
 const tt=t*t,uu=u*u,uuu=uu*u,ttt=tt*t;
 return [
  uuu*p0[0]+3*uu*t*p1[0]+3*u*tt*p2[0]+ttt*p3[0],
  uuu*p0[1]+3*uu*t*p1[1]+3*u*tt*p2[1]+ttt*p3[1],
 ];
}

function strokeCubic(
 x0:number,y0:number,x1:number,y1:number,
 col:string,w:number,dash:number[]=[],pulseT=-1,pulseCol=gold,
){
 const mx=(x0+x1)/2;
 c.save();
 c.beginPath();
 c.moveTo(x0,y0);
 c.bezierCurveTo(mx,y0,mx,y1,x1,y1);
 c.strokeStyle=col;
 c.lineWidth=w;
 c.setLineDash(dash);
 c.stroke();
 c.setLineDash([]);
 if(pulseT>=0&&pulseT<=1){
  const [px,py]=bezierPoint([x0,y0],[mx,y0],[mx,y1],[x1,y1],pulseT);
  dot(px,py,8,pulseCol);
  dot(px,py,3.5,ivory);
 }
 c.restore();
}

function checkMark(cx:number,cy:number,col=ivory){
 c.save();
 c.beginPath();
 c.moveTo(cx-7,cy);
 c.lineTo(cx-2,cy+5.5);
 c.lineTo(cx+7.5,cy-5.5);
 c.strokeStyle=col;
 c.lineWidth=3;
 c.lineCap='square';
 c.stroke();
 c.restore();
}

/**
 * Full overview of all branches and leaf nodes (16 nodes cleanly laid out on 1920x1080).
 * highlightBranch >= 0 spotlights an entire branch (great for opening tour).
 * activeIdx >= 0 spotlights a single node with animated traveling pulse.
 * doneCount marks nodes 0..doneCount-1 as completed with pine-green checkmarks.
 */
export function drawMindMapOverview(
 s:Scene,
 spec:MindMapSpec,
 opts:{highlightBranch?:number;activeIdx?:number;doneCount?:number;heading?:string}={},
){
 const {highlightBranch=-1,activeIdx=-1,doneCount=0,heading=''}=opts;
 const items=flatNodes(spec);
 const total=items.length;
 const pulse=((s.f-s.start)%90)/90;

 drawDraftingGrid();
 headerWithStage(heading,spec.ep,'map',`全集思维导图 · ${spec.branches.length} 条主干 · ${total} 个知识节点`);

 // Vertical layout for all leaf nodes
 const topY=heading?204:128;
 const botY=942;
 const step=(botY-topY)/total;
 const leafH=Math.min(44,Math.floor(step-7));
 const leafX=876,leafW=966;

 // Compute leaf Y centers & branch midpoint Y centers
 const leafYs=items.map((_,i)=>topY+(i+.5)*step);
 const branchMids=spec.branches.map((_,bi)=>{
  const ys=items.filter(x=>x.branchIdx===bi).map(x=>leafYs[x.globalIdx]);
  return (ys[0]+ys[ys.length-1])/2;
 });

 // Root card (left column)
 const rootX=76,rootW=278,rootH=146;
 const rootMidY=(topY+botY)/2;
 const rootY=rootMidY-rootH/2;

 // Branch column geometry
 const brX=442,brW=336,brH=64;

 // Draw Root -> Branch ribbons first (underneath cards)
 spec.branches.forEach((br,bi)=>{
  const by=branchMids[bi];
  const brHasActive=activeIdx>=0&&items[activeIdx]?.branchIdx===bi;
  const brSpot=highlightBranch===bi||brHasActive;
  const brDone=items.filter(x=>x.branchIdx===bi).every(x=>x.globalIdx<doneCount);
  const col=brSpot?br.color:brDone?green:'#6f7d8466';
  const lw=brSpot?4.2:brDone?3:2;
  strokeCubic(rootX+rootW,rootMidY,brX,by,col,lw,brSpot||brDone?[]:[5,5],brSpot?pulse:-1,gold);
 });

 // Draw Branch -> Leaf curves
 items.forEach((it)=>{
  const by=branchMids[it.branchIdx];
  const ly=leafYs[it.globalIdx];
  const isAct=it.globalIdx===activeIdx;
  const isBrSpot=highlightBranch===it.branchIdx;
  const isDone=it.globalIdx<doneCount;
  const col=isAct||isBrSpot?it.branch.color:isDone?green:'#6f7d8455';
  const lw=isAct?3.8:isBrSpot?2.8:isDone?2.4:1.6;
  const dash=isAct||isBrSpot||isDone?[]:[4,5];
  strokeCubic(brX+brW,by,leafX,ly,col,lw,dash,isAct?pulse:-1,gold);
 });

 // Draw Root Card
 c.save();
 c.shadowColor='#15293836';c.shadowOffsetY=10;c.shadowBlur=22;
 rect(rootX,rootY,rootW,rootH,ink);
 c.restore();
 rect(rootX,rootY,9,rootH,gold);
 text(spec.rootLines[0],rootX+28,rootY+46,30,ivory,'left',rootW-42,700);
 text(spec.rootLines[1],rootX+28,rootY+86,34,gold,'left',rootW-42,700);
 text(doneCount>0?`已完成 ${doneCount} / ${total}`:spec.subtitle,rootX+28,rootY+124,17,'#a9bec9','left',rootW-42,500);

 // Draw 5 Branch Cards
 spec.branches.forEach((br,bi)=>{
  const by=branchMids[bi]-brH/2;
  const brHasActive=activeIdx>=0&&items[activeIdx]?.branchIdx===bi;
  const brSpot=highlightBranch===bi||brHasActive;
  const brDone=items.filter(x=>x.branchIdx===bi).every(x=>x.globalIdx<doneCount);
  const dim=(highlightBranch>=0||activeIdx>=0)&&!brSpot&&!brDone;

  c.save();
  c.globalAlpha=dim?0.58:1;
  if(brSpot){
   c.save();c.shadowColor='#15293830';c.shadowOffsetY=8;c.shadowBlur=18;
   rect(brX,by,brW,brH,'#fffdf8');c.restore();
  }else{
   rect(brX,by,brW,brH,brDone?'#edf5f2':'#f9f6ee');
  }
  rect(brX,by,8,brH,brDone&&!brSpot?green:br.color);
  c.strokeStyle=brSpot?br.color:brDone?green:'#1529382a';
  c.lineWidth=brSpot?2.8:1.4;
  c.strokeRect(brX,by,brW,brH);

  // Branch index pill
  rect(brX+18,by+15,36,34,brDone&&!brSpot?green:br.color);
  if(brDone&&!brSpot)checkMark(brX+36,by+32,ivory);
  else center(br.num,brX+36,by+32,19,ivory,30);

  text(br.title,brX+68,by+32,22,brSpot?ink:'#233642','left',brW-82,700);
  c.restore();
 });

 // Draw 16 Leaf Cards
 items.forEach((it)=>{
  const ly=leafYs[it.globalIdx]-leafH/2;
  const isAct=it.globalIdx===activeIdx;
  const isBrSpot=highlightBranch===it.branchIdx;
  const isDone=it.globalIdx<doneCount;
  const dim=(highlightBranch>=0&&!isBrSpot)||(activeIdx>=0&&!isAct&&!isDone);

  c.save();
  c.globalAlpha=dim?0.5:1;
  const fill=isAct?'#fffdf2':isBrSpot?it.branch.tint:isDone?'#eef6f3':'#f7f4ec';
  if(isAct){
   c.save();c.shadowColor='#15293836';c.shadowOffsetY=6;c.shadowBlur=16;
   rect(leafX,ly,leafW,leafH,fill);c.restore();
  }else{
   rect(leafX,ly,leafW,leafH,fill);
  }
  rect(leafX,ly,isAct?8:5,leafH,isDone&&!isAct?green:it.branch.color);
  c.strokeStyle=isAct?it.branch.color:isDone?'#14705e55':'#15293822';
  c.lineWidth=isAct?3:1.2;
  c.strokeRect(leafX,ly,leafW,leafH);

  // Number or checkmark badge
  const bx=leafX+16,bw=38,bh=leafH-10,by=ly+5;
  rect(bx,by,bw,bh,isDone&&!isAct?green:isAct?it.branch.color:'#15293818');
  if(isDone&&!isAct)checkMark(bx+bw/2,by+bh/2,ivory);
  else center(it.node.num,bx+bw/2,by+bh/2,17,isAct?ivory:ink,bw-4);

  // Node title
  text(it.node.title,bx+bw+16,ly+leafH/2,isAct?23:21,ink,'left',530,isAct||isBrSpot?700:500);

  // Source tag on right
  text(it.node.sourceTag,leafX+leafW-16,ly+leafH/2,16,isAct?it.branch.color:gray,'right',350,isAct?700:500);
  c.restore();
 });
}

/**
 * Focused branch zoom transition shown right before diving into a specific node.
 * Left rail keeps all 5 branches + 16-block progress bar; right hero stage enlarges active branch & active node.
 */
export function drawMindMapFocus(
 s:Scene,
 spec:MindMapSpec,
 activeIdx:number,
){
 const items=flatNodes(spec);
 const cur=items[activeIdx];
 if(!cur)return;
 const br=cur.branch;
 const total=items.length;
 const pulse=((s.f-s.start)%72)/72;
 const enter=smooth(s.age/26);

 drawDraftingGrid();
 headerWithStage(`节点 ${cur.node.num} · ${cur.node.title}`,spec.ep,'map',`思维导图定位 · 主干${br.num}：${br.title}`);

 // === Left Progress Spine (all 5 branches) ===
 const railX=94,railW=408,railTop=228;
 let cursorY=railTop;
 spec.branches.forEach((b,bi)=>{
  const isCur=bi===cur.branchIdx;
  const bItems=items.filter(x=>x.branchIdx===bi);
  const doneInB=bItems.filter(x=>x.globalIdx<activeIdx).length;
  const bDone=doneInB===bItems.length;
  const bh=isCur?116:90;

  c.save();
  rect(railX,cursorY,railW,bh,isCur?'#fffdf6':bDone?'#edf5f2':'#f4f0e5');
  rect(railX,cursorY,isCur?9:5,bh,bDone?green:b.color);
  c.strokeStyle=isCur?b.color:bDone?'#14705e66':'#15293822';
  c.lineWidth=isCur?3:1.2;
  c.strokeRect(railX,cursorY,railW,bh);

  rect(railX+20,cursorY+18,34,32,bDone?green:isCur?b.color:'#15293820');
  if(bDone)checkMark(railX+37,cursorY+34,ivory);
  else center(b.num,railX+37,cursorY+34,18,isCur?ivory:ink,28);

  text(b.title,railX+68,cursorY+34,isCur?23:20,isCur?ink:bDone?ink:gray,'left',railW-84,isCur?700:500);

  // Mini node dots inside each branch rail card
  const dotY=cursorY+(isCur?78:66);
  bItems.forEach((ni,k)=>{
   const dx=railX+26+k*46;
   const nDone=ni.globalIdx<activeIdx;
   const nAct=ni.globalIdx===activeIdx;
   rect(dx,dotY-10,36,20,nDone?green:nAct?b.color:'#15293818');
   center(ni.node.num,dx+18,dotY,13,nDone||nAct?ivory:gray,32);
  });
  if(isCur)text('当前主干',railX+railW-16,cursorY+78,16,b.color,'right',100,700);
  c.restore();

  cursorY+=bh+16;
 });

 // Overall 16-segment progress bar under left spine
 const progY=834;
 text(`全集进度   ${activeIdx+1} / ${total}`,railX,progY,20,ink,'left',260,700);
 text(`${Math.round(((activeIdx+1)/total)*100)}%`,railX+railW,progY,20,br.color,'right',80,700);
 const segGap=4,segW=(railW-segGap*(total-1))/total;
 for(let i=0;i<total;i++){
  const sx=railX+i*(segW+segGap);
  rect(sx,progY+22,segW,14,i<activeIdx?green:i===activeIdx?gold:'#d9d4c7');
 }

 // === Right Enlarged Active Branch Tree ===
 const stageX=578,stageW=1246;
 // Branch header banner
 c.save();
 c.shadowColor='#15293828';c.shadowOffsetY=8;c.shadowBlur=18;
 rect(stageX,228,stageW,78,ink);
 c.restore();
 rect(stageX,228,10,78,br.color);
 text(`主干${br.num}   ·   ${br.title}`,stageX+32,267,31,ivory,'left',840,700);
 text(`本主干共 ${br.nodes.length} 个知识点`,stageX+stageW-28,267,21,'#a9bec9','right',320,500);

 // Trunk anchor point underneath banner left
 const trunkX=stageX+52,trunkTopY=306;
 const listTop=340,listBot=874;
 const count=br.nodes.length;
 const rowPitch=(listBot-listTop)/count;
 const cardX=stageX+134,cardW=stageW-134;

 // Draw trunk and cubic branches to each node of this branch
 br.nodes.forEach((node,li)=>{
  const gIdx=items.find(x=>x.node.id===node.id)!.globalIdx;
  const isAct=gIdx===activeIdx;
  const isDone=gIdx<activeIdx;
  const ny=listTop+(li+.5)*rowPitch;
  const col=isAct?br.color:isDone?green:'#6f7d8466';
  const lw=isAct?4.5:isDone?3:2;
  // Vertical spine drop + smooth curve into card left edge
  const bendY=Math.max(trunkTopY+14,ny-36);
  line(trunkX,trunkTopY,trunkX,ny,col,lw,isAct||isDone?[]:[5,5]);
  strokeCubic(trunkX,bendY,cardX,ny,col,lw,isAct||isDone?[]:[5,5],isAct?pulse:-1,gold);
  if(isAct){
   dot(cardX,ny,6,br.color);
  }
 });

 // Draw enlarged node cards
 br.nodes.forEach((node,li)=>{
  const gIdx=items.find(x=>x.node.id===node.id)!.globalIdx;
  const isAct=gIdx===activeIdx;
  const isDone=gIdx<activeIdx;
  const ny=listTop+(li+.5)*rowPitch;
  const ch=Math.min(isAct?150:96,rowPitch-16);
  const cy=ny-ch/2;
  const shift=isAct?14*(1-enter):0;

  c.save();
  c.translate(shift,0);
  c.globalAlpha=isAct?1:isDone?0.88:0.64;

  if(isAct){
   c.save();c.shadowColor='#1529383a';c.shadowOffsetY=12;c.shadowBlur=26;
   rect(cardX,cy,cardW,ch,'#fffdf4');c.restore();
  }else{
   rect(cardX,cy,cardW,ch,isDone?'#eef6f3':'#f6f2e8');
  }
  rect(cardX,cy,isAct?10:6,ch,isDone?green:br.color);
  c.strokeStyle=isAct?br.color:isDone?'#14705e60':'#15293824';
  c.lineWidth=isAct?3.5:1.4;
  c.strokeRect(cardX,cy,cardW,ch);

  // Number / check box
  const nbW=isAct?62:48,nbH=isAct?52:42;
  const nbX=cardX+24,nbY=isAct?cy+22:ny-nbH/2;
  rect(nbX,nbY,nbW,nbH,isDone?green:isAct?br.color:'#15293818');
  if(isDone)checkMark(nbX+nbW/2,nbY+nbH/2,ivory);
  else center(node.num,nbX+nbW/2,nbY+nbH/2,isAct?26:21,isAct?ivory:ink,nbW-8);

  if(isAct){
   text(node.title,nbX+nbW+22,nbY+nbH/2,33,ink,'left',cardW-130,700);
   // 3-step breakdown strip inside active card
   const stripY=cy+ch-44;
   line(cardX+24,stripY-18,cardX+cardW-24,stripY-18,'#1529381c',1.2);
   // Pill 1: 原资料
   rect(cardX+24,stripY-10,78,28,blue);
   center('原资料',cardX+63,stripY+4,16,ivory,70);
   text(node.sourceTag,cardX+114,stripY+4,19,ink,'left',420,700);
   // Pill 2: 直觉推演
   const p2x=cardX+556;
   rect(p2x,stripY-10,92,28,green);
   center('直觉推演',p2x+46,stripY+4,16,ivory,84);
   text(node.intuitionHint,p2x+104,stripY+4,18,gray,'left',430,500);
  }else{
   text(node.title,nbX+nbW+18,ny,24,isDone?ink:'#4b5960','left',620,isDone?700:500);
   text(node.sourceTag,cardX+cardW-22,ny,18,isDone?green:gray,'right',340,500);
  }
  c.restore();
 });

 // Bottom footer bar showing next contradiction cue
 rect(94,898,10,48,br.color);
 text(`本节点结构：① 原资料精读（${cur.node.sourceTag}）  →  ② 第一性原理直觉拆解  →  ③ 抛出核心矛盾`,124,922,25,ink,'left',1680,500);
}
