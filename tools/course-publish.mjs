import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const stamp=f=>new Date(Math.round(f*1000/60)).toISOString().slice(11,23).replace('.',',');
async function digest(file){
 const h=createHash('sha256');
 for await(const chunk of fs.createReadStream(file))h.update(chunk);
 return h.digest('hex');
}
export function preflight(id){
 const dir='videos/'+id;
 const m=read(dir+'/build/manifest.json'),qa=read(dir+'/build/audio_qa.json'),s=read(dir+'/script.json');
 assert.equal(m.id,id);
 assert.equal(m.fps,60);
 assert.equal(qa.warningCount,0);
 assert.equal(s.id,id);
 assert.ok(m.totalFrames>0&&m.segments.some(seg=>seg.audio),id+' needs recorded audio');
 assert.deepEqual(m.segments.map(a=>a.id),s.segments.map(a=>a.id));
 let next=0;
 for(const [i,seg] of m.segments.entries()){
  assert.equal(seg.startFrame,next);
  assert.ok(Number.isInteger(seg.durationFrames)&&seg.durationFrames>0);
  next+=seg.durationFrames;
  if(seg.audio)assert.ok(fs.existsSync('videos/'+seg.audio),seg.audio);
  const plain=v=>v.replace(/[\s\p{P}]/gu,'');
  assert.equal(plain(s.segments[i].text??''),plain((seg.captions??[]).map(v=>v.text).join('')),seg.id);
  for(const c of seg.captions??[])assert.ok(c.startFrame>=seg.startFrame&&c.endFrame>c.startFrame&&c.endFrame<=next);
 }
 assert.equal(next,m.totalFrames);
 return m;
}
async function fingerprint(id){
 const files=['package-lock.json','remotion.config.js',...fs.globSync(['src/**/*','videos/'+id+'/**/*','videos/_shared/sfx/*.wav','videos/_shared/unit'+id.slice(4).split('-')[0]+'/**/*']).filter(f=>fs.statSync(f).isFile())];
 const h=createHash('sha256');
 for(const f of files.sort())h.update(f).update(await digest(f));
 return {inputs:h.digest('hex'),video:await digest('out/'+id+'/'+id+'.mp4')};
}
export async function seal(id){
 fs.writeFileSync('out/'+id+'/build.json',JSON.stringify(await fingerprint(id),null,2));
}
function probe(file,frames){
 const p=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-show_chapters','-of','json',file]));
 const video=p.streams.find(x=>x.codec_type==='video'),audio=p.streams.find(x=>x.codec_type==='audio');
 assert.deepEqual([video.width,video.height,video.r_frame_rate,+video.nb_frames],[1920,1080,'60/1',frames],file);
 assert.ok(audio&&Math.abs(+audio.duration*60-frames)<2,file+' audio duration');
 return p;
}
export async function publish({label,items}){
 const dest='out/'+label;
 assert.ok(!fs.existsSync(dest),'Release already exists: '+dest+' — check and archive it before replacing');
 let frames=0;
 const args=[],filters=[],chapters=[],sub=[],builds=[];
 for(const [i,{id}] of items.entries()){
  const m=preflight(id),file='out/'+id+'/'+id+'.mp4';
  const build=await fingerprint(id);
  assert.deepEqual(build,read('out/'+id+'/build.json'),'Re-render changed episode '+id);
  builds.push({id,...build});
  probe(file,m.totalFrames);
  args.push('-i',file);
  filters.push('['+i+':v]setpts=PTS-STARTPTS[v'+i+'];['+i+':a]aresample=48000,apad,atrim=end_sample='+m.totalFrames*800+',asetpts=N/SR/TB[a'+i+']');
  for(const s of m.segments){
   chapters.push({id,start:frames+s.startFrame,end:frames+s.startFrame+s.durationFrames,title:s.title||s.id});
   for(const c of s.captions??[])sub.push([sub.length+1,stamp(frames+c.startFrame)+' --> '+stamp(frames+c.endFrame),c.text,''].join('\n'));
  }
  frames+=m.totalFrames;
 }
 const tmp=fs.mkdtempSync('out/.build-'+label+'-');
 const meta=tmp+'/chapters.txt';
 fs.writeFileSync(meta,';FFMETADATA1\n'+chapters.map(c=>'[CHAPTER]\nTIMEBASE=1/60\nSTART='+c.start+'\nEND='+c.end+'\ntitle='+c.id+' '+c.title.replace(/[\r\n]/g,' ').replace(/[=#;\\]/g,'\\$&')+'\n').join(''));
 filters.push(items.map((_,i)=>'[v'+i+'][a'+i+']').join('')+'concat=n='+items.length+':v=1:a=1[v][a]');
 const file=tmp+'/'+label+'.mp4';
 execFileSync('ffmpeg',['-nostdin','-v','error',...args,'-f','ffmetadata','-i',meta,'-filter_complex',filters.join(';'),'-map','[v]','-map','[a]','-map_chapters',String(items.length),'-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-r','60','-c:a','aac','-b:a','256k','-movflags','+faststart',file],{stdio:'inherit'});
 const p=probe(file,frames);
 assert.deepEqual(p.chapters.map(c=>Math.round(+c.start_time*60)),chapters.map(c=>c.start));
 fs.writeFileSync(tmp+'/'+label+'.srt',sub.join('\n'));
 fs.writeFileSync(tmp+'/release.json',JSON.stringify({label,frames,chapters,builds,sha256:await digest(file)},null,2));
 fs.renameSync(tmp,dest);
}
