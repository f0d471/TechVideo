// Local file playback smoke test for generated review pages, with no external resources.
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import path from 'node:path';
import os from 'node:os';
import env from './env.cjs';
for(const i of [2,3,4]){
 const ep='EP0'+i,base='out/Review/'+ep+'/';
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'tv-screen-'));
 try{
 const dom=execFileSync(env.chrome,['--headless=new','--disable-background-networking','--no-first-run','--disable-gpu','--user-data-dir='+profile,'--virtual-time-budget=1400','--dump-dom',pathToFileURL(path.resolve(base+'index.html')).href],{windowsHide:true,encoding:'utf8',timeout:30000,maxBuffer:8e6,stdio:['ignore','pipe','pipe']});
 const page=dom.split('<script>')[0],n=JSON.parse(fs.readFileSync(base+'review.json')).summary.chapters;
 assert(page.includes('href="'+ep+'.srt"'));
 assert(page.includes('<output>')&&page.includes('class="on"'));
 assert.equal(page.split('<time>').length-1,n);
 assert(!page.includes('@EP@'));
 console.log(ep,n,'chapter buttons, subtitles and lab mounted');
 }finally{fs.rmSync(profile,{force:true,recursive:true,maxRetries:5,retryDelay:200})}
}
