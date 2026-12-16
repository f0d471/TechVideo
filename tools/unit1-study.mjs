import fs from 'node:fs';
import {out as dest,edition,requireFirstUnit} from './catalog.mjs';
import {originals} from './sources.mjs';
requireFirstUnit();
const data=originals(dest);
for(const topic of data){
 const ep=topic.ep,folder='unit1-0'+ep;
 const manifest=edition(ep);
 const part=manifest.segments.find(s=>s.id===(topic.segId??('read_'+topic.cue)));
 if(!part)throw Error(topic.cue);
 topic.from=part.startFrame/manifest.fps;
 topic.to=(part.startFrame+part.durationFrames)/manifest.fps;
 topic.file=fs.readdirSync(dest).find(s=>s.startsWith('0'+ep+'-')&&s.endsWith('.mp4'));
 if(!topic.file)throw Error(folder);
}
const out=fs.readFileSync('tools/unit1-study.html','utf8').replace('/*LESSONS*/',()=>JSON.stringify(data).replaceAll('<','\\u003c'));
fs.writeFileSync(dest+'/study.html',out);
console.log(data.length+' lessons · '+data.flatMap(x=>x.proof).length+' reading views');
