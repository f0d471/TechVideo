// Shared pure solid-color PPT cover & authentic primary-source cover wall.
import {c,rect,line,text,center,headerWithStage,ink,blue,gold,gray,ivory,screen} from './ink';
import {smooth,type Scene} from './model';

export type CoverSpec={
 ep:number;
 unitLabel:string;
 question:string;
 subtitle:string;
 methodLine:string;
};

export type SourceCardSpec={
 num:string;
 key:string;
 title:string;
 subtitle:string;
 edition:string;
 role:string;
 accent:string;
 codePreview?:string[];
};

export function solidCover(s:Scene,spec:CoverSpec){
 const p=smooth(s.f/52);
 // Pure solid-color minimalist PPT cover (deep editorial slate-ink, zero 3D chip clutter)
 rect(0,0,1920,1080,'#162d3d');
 // Clean top structural accent hairline
 rect(136,156,1648,2,'#ffffff22');
 text(spec.unitLabel+'   ·   EP 0'+spec.ep,136,214,27,'#a8bec9','left',1200,500);
 // Short gold rule animating in cleanly
 rect(136,274,108*Math.max(.15,p),6,gold);
 // Main direct question title
 text(spec.question,136,440,104,ivory,'left',1640,700);
 // Direct single-sentence core problem statement
 text(spec.subtitle,136,584,36,'#d8e6ee','left',1640,500);
 // Quiet bottom workflow promise
 line(136,874,1784,874,'#ffffff26',1.5);
 text(spec.methodLine,136,924,24,'#93adbc','left',1640,500);
}

export function sourcesWall(
 s:Scene,
 ep:number,
 heading:string,
 cards:SourceCardSpec[],
 images:Record<string,HTMLImageElement>,
 activeCard=-1,
){
 headerWithStage(heading,ep,'sources','权威一手资料封面 · 全部可离线核对');
 const n=cards.length;
 const gap=30,margin=98;
 const w=Math.floor((1920-margin*2-gap*(n-1))/n);
 const top=232,cardH=618,imgH=404;

 cards.forEach((card,i)=>{
  const x=margin+i*(w+gap);
  const hot=activeCard===i;
  const dim=activeCard>=0&&!hot;
  const lift=hot?-12*smooth(s.t):0;
  const y=top+lift;

  c.save();
  c.globalAlpha=dim?0.56:1;
  // Crisp paper card shadow
  c.save();
  c.shadowColor=hot?'#15293848':'#15293822';
  c.shadowOffsetY=hot?18:10;
  c.shadowBlur=hot?32:18;
  rect(x,y,w,cardH,'#fffdf8');
  c.restore();

  // Top accent bar & border
  rect(x,y,w,hot?7:4,hot?card.accent:ink);
  c.strokeStyle=hot?card.accent:'#15293828';
  c.lineWidth=hot?3:1.5;
  c.strokeRect(x,y,w,cardH);

  // Upper gallery area: real PDF cover or authentic RTL code plate
  const gx=x+16,gy=y+18,gw=w-32,gh=imgH;
  rect(gx,gy,gw,gh,'#f1ede3');
  const img=images[card.key];
  if(img){
   const sc=Math.min((gw-14)/img.width,(gh-14)/img.height);
   const dw=img.width*sc,dh=img.height*sc;
   const ix=gx+(gw-dw)/2,iy=gy+(gh-dh)/2;
   c.save();c.shadowColor='#15293826';c.shadowOffsetY=5;c.shadowBlur=12;
   rect(ix,iy,dw,dh,'#ffffff');c.restore();
   c.drawImage(img,ix,iy,dw,dh);
   c.strokeStyle='#15293820';c.lineWidth=1;c.strokeRect(ix,iy,dw,dh);
  }else if(card.codePreview){
   screen(gx+8,gy+44,gw-16,gh-56);
   text('github.com/vortexgpgpu/vortex',gx+26,gy+78,17,gold,'left',gw-48,700);
   text('commit eec98f07 · RISC-V SIMT RTL',gx+26,gy+106,15,'#9db5c0','left',gw-48,500);
   line(gx+26,gy+128,gx+gw-26,gy+128,'#ffffff26',1);
   card.codePreview.forEach((ln,li)=>{
    text(ln,gx+26,gy+158+li*32,17,li%3===0?gold:ivory,'left',gw-48,li%3===0?700:500);
   });
  }

  // Number tag in upper-left of card
  rect(x+16,y+18,44,34,hot?card.accent:ink);
  center(card.num,x+38,y+35,19,ivory,36);

  // Lower editorial info block
  const iy=y+imgH+42;
  text(card.title,x+18,iy,24,ink,'left',w-36,700);
  text(card.subtitle,x+18,iy+34,18,gray,'left',w-36,500);
  line(x+18,iy+60,x+w-18,iy+60,'#1529381c',1);
  text(card.edition,x+18,iy+86,17,blue,'left',w-36,700);
  text(card.role,x+18,iy+116,19,hot?card.accent:ink,'left',w-36,500);
  c.restore();
 });

 // Bottom clean bar
 rect(98,894,10,50,blue);
 text('本集全部论点均有真实出处，画面右上角将严格区分「原资料」与「直觉推演」',126,919,27,ink,'left',1680,500);
}
