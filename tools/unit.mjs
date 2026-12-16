import {stage,archiveInputs} from './lineage.mjs';
import {inventory,record} from './provenance.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
const [number,action='proof',episode]=process.argv.slice(2);
if(process.env.TV_SHOT&&(!episode||action!=='film'))throw Error('TV_SHOT requires one film');
if(!['1','2'].includes(number))throw Error('npm run unit -- <1|2> <plates|proof|film|publish|pages> [EP number]');
process.env.TV_UNIT=number;
const {episodeId,second,episodes,cache,records,out}=await import('./catalog.mjs');
const slots=episode?[Number(episode)-(second?4:0)]:episodes;
if(slots.some(i=>!episodes.includes(i)))throw Error('Episode does not belong to this unit');
const run=(tool,...args)=>execFileSync(process.execPath,['tools/'+tool+'.mjs',...args],{stdio:'inherit'});
if(['film','proof','plates'].includes(action)){
 run('prepare',...(episode?[episode]:[]));
 for(const i of slots){
  const id=episodeId(i);
  run("editorial",id,"--production");
  const m=JSON.parse(fs.readFileSync('videos/'+id+'/build/manifest.json'));
  const script=JSON.parse(fs.readFileSync('videos/'+id+'/script.json'));
  const plain=t=>t.replace(/[\s\p{P}]/gu,'');
  assert.equal(script.fps,m.fps);
  assert.deepEqual(script.segments.map(s=>s.id),m.segments.map(s=>s.id));
  for(const [idx,s] of m.segments.entries()){
   const seg=script.segments[idx];
   if(seg.text)assert.equal(plain(seg.text),plain(s.captions.map(c=>c.text).join('')),'Rebuild audio before rendering '+s.id);
   for(const cue of Object.keys(seg.cues??{}))assert.ok(m.cues[cue]>=s.startFrame&&m.cues[cue]<s.startFrame+s.durationFrames,'Missing cue '+cue);
  }
  const before=action==='film'&&!process.env.TV_SHOT?inventory(+number):null;
  run('render',i,action);
  if(action==='film'&&!process.env.TV_SHOT){
   run('sound',i);
   assert.deepEqual(inventory(+number),before,'Production input changed while rendering');
   run('release',i);
   fs.writeFileSync(cache+'/'+i+'/inputs.json',JSON.stringify(before));
  }
 }
}else if(['publish','pages'].includes(action)&&!episode){
 if(action==='publish'){
  const inputs=inventory(+number);
  const published=JSON.parse(fs.readFileSync(records+'/inputs.json'));
  const origins=[];
  const reuse=(process.env.TV_REUSE||'').split(',').filter(Boolean);
  if(reuse.some(id=>!episodes.some(i=>episodeId(i)===id)))throw Error('Use explicit episode IDs in TV_REUSE');
  archiveInputs(records,published);
  for(const i of episodes){
   const id=episodeId(i);
   origins.push(await stage({i,id,inputs,published,records,cache,run,
     allowReuse:reuse.includes(id)||(!fs.existsSync(cache+'/'+i+'/inputs.json')&&JSON.stringify(inputs)===JSON.stringify(published))}));
  }
  assert.deepEqual(inventory(+number),inputs,'Inputs changed during publication');
  run('join');
  run('verify');
  assert.deepEqual(inventory(+number),inputs,'Source changed during join');
  fs.mkdirSync(records,{recursive:true});
  for(const f of ['unit.json','alignment-check.json'])fs.copyFileSync(cache+'/'+f,records+'/'+f);
  for(const i of episodes){
   fs.mkdirSync(records+'/'+i,{recursive:true});
   fs.writeFileSync(records+'/'+i+'/origin.json',JSON.stringify(origins[i-1],null,2)+'\n');
   fs.copyFileSync(cache+'/'+i+'/probe.json',records+'/'+i+'/probe.json');
   fs.copyFileSync(cache+'/'+i+'/film/schedule.json',records+'/'+i+'/schedule.json');
  }
 }
 if(!fs.existsSync(out))throw Error('Render episodes first');
 if(second)run('unit2-publish','--refresh');
 else for(const step of ['unit1-ledger','unit1-index','unit1-study','unit1-inspect','depth-review'])run(step,'--frames');
 run('coverage');
 if(action==='publish')record(+number);
}else throw Error('Expected proof, plates, film, publish or pages');
