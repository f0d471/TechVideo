import {useContext,useLayoutEffect,useRef,useState} from 'react';
import {cancelRender,continueRender,delayRender,staticFile,useCurrentFrame} from 'remotion';
import {BeatCollectorCtx,type VideoManifest} from '../../../src/core/timeline';
import {defineVideo,defineModelSheet} from '../../../src/core/VideoShell';
import ep1 from '../../unit1-01/build/manifest.json';
import ep2 from '../../unit1-02/build/manifest.json';
import ep3 from '../../unit1-03/build/manifest.json';
import ep4 from '../../unit1-04/build/manifest.json';
import ep5 from '../../unit2-05/build/manifest.json';
import ep6 from '../../unit2-06/build/manifest.json';
import ep7 from '../../unit2-07/build/manifest.json';
import ep8 from '../../unit2-08/build/manifest.json';
import ep9 from '../../unit2-09/build/manifest.json';
import {unit2,frames2,prepare2} from '../unit2/draw';
import {drawEp01,prepareEp01} from './ep01';
import {prepare,desk} from './desk';
import {state} from './model';
import {draw,background,frames} from './draw';

function Sheet({m,f}:{m:VideoManifest;f:number}){
 const ref=useRef<HTMLCanvasElement>(null);
 const [wait]=useState(()=>delayRender('Unit I studio plate'));
 const [ready,setReady]=useState<{bg:HTMLImageElement,archive:any}>();
 useLayoutEffect(()=>{
  let active=true;
  const bg=new Image();bg.src=staticFile(background);
  async function load(){
   const response=await fetch(staticFile('_shared/media/'+m.id+'.json'));
   if(!response.ok)throw Error('Run node tools/prepare.mjs');
   const archive=await response.json();
   await Promise.all([bg.decode(),m.id.startsWith('unit2-')?prepare2(archive):m.id==='unit1-01'&&archive.ep01?prepareEp01(archive.ep01):prepare(archive),document.fonts.ready]);
   if(active)setReady({bg,archive});
  }
  load().catch(cancelRender);
  return ()=>{active=false}
 },[m]);
 useLayoutEffect(()=>{
  if(!ready)return;
  const {bg,archive}=ready,ctx=ref.current!.getContext('2d')!;
  const s=state(m,f);
  if(archive.images)Object.assign(ctx,{atlas:archive.images.proof[0]?.img});
  if(m.id.startsWith('unit2-'))unit2(ctx,bg,m,f);
  else if(m.id==='unit1-01')drawEp01(ctx,bg,m,f,archive.ep01);
  else if(archive[s.id])desk(ctx,bg,s,archive[s.id]);
  else draw(ctx,bg,m,f);
  continueRender(wait);
 },[ready,f,m,wait]);
 return <canvas ref={ref} width={1920} height={1080}/>;
}
function unit(m:VideoManifest){
 const keys=m.id.startsWith('unit2-')?frames2(m):frames(m);
 function Stage(){
  const f=useCurrentFrame();
  const collect=useContext(BeatCollectorCtx);
  if(collect)for(const seg of m.segments)collect({id:seg.id,startFrame:seg.startFrame,endFrame:seg.startFrame+seg.durationFrames});
  let a=0,b=keys.length;
  while(a+1<b){const i=(a+b)>>1;if(keys[i]<=f)a=i;else b=i}
  return <Sheet m={m} f={keys[a]}/>;
 }
 return {
  video:defineVideo(m.id,m,Stage,{captions:false}),
  sheet:defineModelSheet(m.id,m.segments.map(s=>s.id),({plate})=>{
   const s=m.segments[plate];
   return <Sheet m={m} f={s.startFrame+Math.floor(.7*s.durationFrames)}/>;
  })
 }
}
const series=[ep1,ep2,ep3,ep4,ep5,ep6,ep7,ep8,ep9].map(m=>unit(m as VideoManifest));
export const unitVideos=series.map(s=>s.video);
export const unitSheets=series.map(s=>s.sheet);