import test from 'node:test';
import assert from 'node:assert/strict';
import {matchTiming} from './review-reuse.mjs';

test('Rechecked review encodes require every relative timestamp and endpoint',()=>{
 const a={segment:'case',a:100,b:140,frames:[100,107,122]},old={segment:'case',a:0,b:40,id:'b'.repeat(64)};
 assert(matchTiming(a,old,[0,7,22,40]));
 assert(!matchTiming(a,old,[0,8,22]));
 assert(!matchTiming(a,old,[0,7,10,22]));
 assert(!matchTiming(a,{...old,b:41},[0,7,22]));
 assert(!matchTiming(a,{...old,id:'../'},[0,7,22]));
});

import {compareReview} from './review-reuse.mjs';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {hash} from './shots.mjs';
test('No encoder reuse on missing, corrupted or different JPEGs',t=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'techvideo-compare-'));
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 const id='b'.repeat(64),segment='example',m={id:'ep02-review'};
 const dir=path.join(root,m.id,id);
 fs.mkdirSync(dir,{recursive:true});
 fs.writeFileSync(path.join(root,'performance.json'),JSON.stringify({shots:[{segment,id,a:0,b:100}]}));
 fs.writeFileSync(path.join(root,'schedule.json'),'[0]');
 const file=path.join(dir,'0.jpg'),sample=Buffer.from('example');
 fs.writeFileSync(file,sample);fs.writeFileSync(file+'.sha',hash(sample));
 const start=()=>compareReview(m,{groups:[{a:0,b:100,segment,frames:[0]}]},root,root);
 assert.throws(()=>start().finish(),/Incomplete/);
 assert.throws(()=>start().check(0,Buffer.from('changed')),/Changed/);
 const plan={groups:[{a:0,b:100,segment,frames:[0]}]};
 const success=compareReview(m,plan,root,root);success.check(0,sample);assert.equal(success.finish(),1);
 assert.equal(plan.byFrame.get(0),file);
 fs.writeFileSync(file,'bad frame');assert.throws(()=>start().check(0,sample),/Changed/);
 assert.throws(()=>compareReview({id:'ep01-review'},{groups:[]},root),/restricted/);
});
