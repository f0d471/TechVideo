import {checkOrigin} from './lineage.mjs';
import {inventory} from './provenance.mjs';
// Local, read-only. The published media and source banks are ignored by Git.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import env from './env.cjs';
execFileSync(process.execPath,['tools/coverage.mjs','--check']);
const read = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const stamp = f => new Date(Math.round(f*1000/60)).toISOString().slice(11,23).replace('.',',');
async function digest(file) {
  const hash = createHash('sha256');
  for await (const chunk of fs.createReadStream(file)) hash.update(chunk);
  return hash.digest('hex');
}
async function verify(file, sha, frames, chapters) {
  assert.equal(await digest(file), sha, file);
  const probe = JSON.parse(execFileSync(env.ffprobe,['-v','error','-show_entries',
    'stream=codec_type,nb_frames,r_frame_rate,width,height,duration:chapter=start_time','-of','json',file]));
  const v = probe.streams.find(s => s.codec_type==='video');
  const a = probe.streams.find(s => s.codec_type==='audio');
  assert.deepEqual([+v.nb_frames,v.r_frame_rate,v.width,v.height],[frames,'60/1',1920,1080],file);
  assert.ok(Math.abs(+a.duration*60-frames)<1,file);
  assert.deepEqual(probe.chapters.map(c=>Math.round(+c.start_time*60)),chapters,file);
  console.log(file, frames, chapters.length, sha.slice(0,12));
}
const snapshots=new Map(process.argv.filter(x=>x.startsWith('--snapshot=')).map(x=>{
 const val=x.slice(11);
 assert.match(val,/^[12]:[0-9a-f]{40}$/);
 const [u,rev]=val.split(':');
 return [Number(u),rev];
}));
const changes=[];
for (const version of [1,2]) {
  process.env.TV_UNIT = String(version);
  const {episodes,edition,records:cache,out,second} = await import('./catalog.mjs?audit='+version);
  const pinned=read(cache+'/inputs.json');
  const sourceFile=cache+'/snapshots/pre-editorial.json';
  const saved=process.argv.includes('--archived-inputs')&&fs.existsSync(sourceFile)?read(sourceFile):null;
  const history=saved?.inputs===createHash('sha256').update(JSON.stringify(pinned)).digest('hex')?saved:null;
  const current=inventory(version,{legacy:!pinned['tools/lineage.mjs']});
  for(const key of new Set([...Object.keys(current),...Object.keys(pinned)])){
    if(current[key]===pinned[key])continue;
    const drift='Unit0'+version+' '+key;
    if(history&&Object.hasOwn(history.sources,key)&&pinned[key]){
      assert.equal(createHash('sha256').update(history.sources[key]).digest('hex'),pinned[key],drift);
      console.warn('Verified archived input:',drift);
      continue;
    }
    if(history&&!Object.hasOwn(pinned,key)&&history.introduced.includes(key)){
      console.warn('Introduced after publication:',drift);
      continue;
    }
    const rev=snapshots.get(version);
    if(rev&&/^(tools|videos)\/[a-zA-Z0-9_./-]+\.(mjs|ts|tsx|py|json)$/.test(key)&&current[key]&&pinned[key]){
      const file=execFileSync('git',['-c','safe.directory='+process.cwd().replaceAll('\\','/'),'show',rev+':'+key],{encoding:'utf8'});
      assert.ok([file,file.replaceAll('\r\n','\n'),file.replace(/\r?\n/g,'\r\n')].some(t=>createHash('sha256').update(t).digest('hex')===pinned[key]),drift);
      console.warn('Verified historical source; working file changed:',drift,rev);
    }else changes.push(drift);
  }
  const captions = [], chapters = [];
  const expected=episodes.map(i=>read(cache+'/'+i+'/probe.json').file);
  const movies=fs.readdirSync(out).filter(f=>f.endsWith('.mp4')).map(f=>out+'/'+f);
  assert.equal(movies.length,episodes.length+1,out);
  for(const file of expected)assert.ok(movies.includes(file),file);
  const page = fs.readFileSync(out+'/index.html','utf8');
  const films = JSON.parse(page.split('const data=')[1].split(',get=id=>')[0]);
  const plain = s => s.replace(/[\s\p{P}]/gu,'');
  assert.equal(films.length,episodes.length);
  let offset = 0;
  for (const ep of episodes) {
    checkOrigin(cache,ep,pinned);
    const m = edition(ep);
    const root = cache+'/'+ep;
    const {file,sha} = read(root+'/probe.json');
    const film = films[ep-1];
    assert.equal(out+'/'+film.filename,file);
    assert.equal(film.parts.length,m.segments.length);
    assert.ok(file.startsWith(out+'/'));
    await verify(file,sha,m.totalFrames,m.segments.map(s=>s.startFrame));
    let end = 0;
    for (const [i,s] of m.segments.entries()) {
      const part = film.parts[i];
      assert.equal(Math.round(part.start*60),s.startFrame,s.id);
      assert.equal(plain(part.words),plain((s.captions??[]).map(c=>c.text).join('')),s.id);
      assert.equal(s.startFrame,end,s.id);
      end += s.durationFrames;
      chapters.push(offset+s.startFrame);
      if (s.audio) assert.ok(fs.existsSync('videos/'+s.audio),s.audio);
      for (const c of s.captions??[]) captions.push([String(captions.length+1),
        stamp(offset+c.startFrame)+' --> '+stamp(offset+c.endFrame),c.text].join('\n'));
    }
    assert.equal(end,m.totalFrames);
    const keys = new Set(read(root+'/schedule.json'));
    for(const s of m.segments) {
      assert.ok(keys.has(s.startFrame),s.id);
      for(const cap of s.captions??[])assert.ok(keys.has(cap.startFrame),s.id);
    }
    offset += end;
  }
  const srt = fs.readFileSync(out+'/逐句字幕.srt','utf8').trim().replaceAll('\r','').split('\n\n');
  assert.equal(srt.length,captions.length);
  captions.forEach((c,i)=>assert.equal(srt[i],c,version+' caption '+(i+1)));
  console.log(version, captions.length, 'captions');
  const full = second?'第二单元-从线程块到执行单元.mp4':'第一单元-从零看懂GPU体系结构.mp4';
  await verify(out+'/'+full,read(cache+'/unit.json').sha,offset,chapters);
}

assert.deepEqual(changes,[],'Production inputs changed: '+changes.join(', '));
