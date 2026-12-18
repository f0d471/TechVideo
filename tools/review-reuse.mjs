// Re-render first. Only reference an older chapter after checking its exact
// relative PTS sequence and the bytes of every newly generated JPEG.
import fs from 'node:fs';
import path from 'node:path';
import {hash} from './shots.mjs';

export function matchTiming(group, prior, stamps){
 if(!prior || prior.segment!==group.segment || !/^[a-f0-9]{64}$/.test(prior.id))return false;
 if(prior.b-prior.a!==group.b-group.a)return false;
 const old=stamps.filter(v=>v>=prior.a&&v<prior.b);
 return old.length===group.frames.length&&old.every((v,i)=>v-prior.a===group.frames[i]-group.a);
}

export function compareReview(m,plan,root,cacheRoot='.cache/shots'){
 if(!/^ep0[234]-review$/.test(m.id))throw Error('Comparison is restricted to the review series');
 const read=f=>JSON.parse(fs.readFileSync(path.join(root,f),'utf8'));
 const {shots}=read('performance.json'),stamps=read('schedule.json');
 const previous=new Map();
 for(const g of plan.groups){
  const prior=shots.find(v=>v.segment===g.segment);
  if(!matchTiming(g,prior,stamps))throw Error('Schedule differs in '+g.segment+'; run normal film');
  const dir=path.resolve(cacheRoot,m.id,prior.id);
  for(const f of g.frames)previous.set(f,path.join(dir,(f-g.a)+'.jpg'));
  g.root=dir;
  g.id=prior.id;
 }
 plan.byFrame=new Map(previous);
 let checked=0;
 return {
  check(frame,buffer){
   const f=previous.get(frame);
   if(!f)throw Error('Unexpected frame '+frame);
   const digest=hash(buffer);
   if(fs.readFileSync(f+'.sha','utf8')!==digest||hash(fs.readFileSync(f))!==digest)
    throw Error('Changed frame '+frame+'; run normal film');
   previous.delete(frame);
   checked++;
  },
  finish(){
   if(previous.size)throw Error('Incomplete comparison');
   return checked;
  }
 };
}
