import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const page=p=>fs.readFileSync('docs/'+p,'utf8').split('<script>')[1].split('</script>')[0];
test('Cache experiment: LRU, configuration and cold replay',()=>{
 const simulate=vm.runInNewContext(page('labs/cache.html').split('const el=')[0]+';simulate');
 const misses=(...args)=>simulate(...args,10).log.filter(x=>!x.hit).length;
 assert.equal(misses(32,128,4,0),10);
 assert.equal(misses(32,128,4,1),5);
 assert.equal(misses(32,128,8,0),5);
 assert.equal(simulate(32,128,4,0,5).log.at(-1).removed,0);
 assert.equal(simulate(32,128,4,0,0).log.length,0);
});
test('Offline map links chapters to real episode files and exposes course prerequisites',()=>{
 const data=JSON.parse(page('guide.html').split('const {units,refs,media}=')[1].split(';\n')[0]);
 const entries=data.units.flatMap(g=>g.items);
 assert.equal(entries.length,67);
 assert.equal(entries.find(e=>e.ep==='10').requires.join(','),'03,09');
 for(const [ep,clip] of Object.entries(data.media)){
  const course=entries.find(e=>e.ep===ep);
  const m=JSON.parse(fs.readFileSync('videos/'+course.id+'/build/manifest.json','utf8'));
  assert.deepEqual(clip.times.map(a=>Math.round(a[2]*60)),m.segments.map(s=>s.startFrame));
 }
});
test('Offline navigation follows EP10 prerequisite to EP09 and filters search',()=>{
 const script=new vm.Script(page('guide.html'));
 const nodes=new Map();
 const create=()=>({children:[],append(x){this.children.push(x)},replaceChildren(){this.children=[]},value:''});
 const document={createElement:create,getElementById(id){if(!nodes.has(id))nodes.set(id,create());return nodes.get(id)}};
 const location={hash:'#10'},window={};
 script.runInNewContext({document,location,window});
 assert.match(nodes.get('status').textContent,/EP10/);
 assert.equal(nodes.get('prev').children.length,2);
 nodes.get('prev').children[1].onclick();
 assert.match(nodes.get('status').textContent,/EP09/);
 assert.ok(nodes.get('links').children[0].href.startsWith('../out/Unit02/09-'));
 nodes.get('query').value='不存在的课题';
 nodes.get('query').oninput();
 assert.match(nodes.get('results').children[0].textContent,/没有匹配/);
});
