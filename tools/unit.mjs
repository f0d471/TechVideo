import {inventory,record} from './provenance.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
const [number,action='proof',episode]=process.argv.slice(2);
if(!['1','2'].includes(number))throw Error('npm run unit -- <1|2> <plates|proof|film|publish|pages> [EP number]');
process.env.TV_UNIT=number;
const {second,episodes,cache,records,out}=await import('./catalog.mjs');
const slots=episode?[Number(episode)-(second?4:0)]:episodes;
if(slots.some(i=>!episodes.includes(i)))throw Error('Episode does not belong to this unit');
const run=(tool,...args)=>execFileSync(process.execPath,['tools/'+tool+'.mjs',...args],{stdio:'inherit'});
if(['film','proof','plates'].includes(action)){
 run('prepare');
 for(const i of slots){
  run('render',i,action);
  if(action==='film'){
   run('sound',i);
   run('release',i);
   fs.writeFileSync(cache+'/'+i+'/inputs.json',JSON.stringify(inventory(+number)));
  }
 }
}else if(['publish','pages'].includes(action)&&!episode){
 if(action==='publish'){
  const inputs=inventory(+number);
  const published=JSON.parse(fs.readFileSync(records+'/inputs.json'));
  // Rebuild every missing intermediate from the approved episode and current WAVs.
  for (const i of episodes) {
   const dir=cache+'/'+i;
   if(fs.existsSync(dir+'/probe.json')){
    assert.deepEqual(JSON.parse(fs.readFileSync(dir+'/inputs.json')),inputs,'Stale episode '+i);
   }else{
    assert.deepEqual(inputs,published,'Source changes require a complete unit render');

    fs.mkdirSync(dir+'/film',{recursive:true});
    const saved=records+'/'+i;
    const probe=JSON.parse(fs.readFileSync(saved+'/probe.json'));
    const {createHash}=await import('node:crypto');
    const h=createHash('sha256');
    for await(const b of fs.createReadStream(probe.file))h.update(b);
    if(h.digest('hex')!==probe.sha)throw Error('Unrecognized master '+probe.file);
    execFileSync('ffmpeg',['-nostdin','-loglevel','error','-y','-i',probe.file,'-map','0:v:0','-map_chapters','-1','-c:v','copy',dir+'/picture.mp4']);
    run('sound',i,'--pcm-only');
    fs.copyFileSync(saved+'/schedule.json',dir+'/film/schedule.json');
    fs.copyFileSync(saved+'/probe.json',dir+'/probe.json');
    fs.writeFileSync(dir+'/inputs.json',JSON.stringify(inputs));
   }
  }
  run('join');
  run('verify');
  fs.mkdirSync(records,{recursive:true});
  for(const f of ['unit.json','alignment-check.json'])fs.copyFileSync(cache+'/'+f,records+'/'+f);
  for(const i of episodes){
   fs.mkdirSync(records+'/'+i,{recursive:true});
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
