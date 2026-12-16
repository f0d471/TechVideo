import fs from 'node:fs';
import assert from 'node:assert/strict';
export const pad=n=>String(n).padStart(2,'0');
export function parseCourse(text){
 const units=[];
 for(const line of text.split(/\r?\n/)){
  const h=line.match(/^### (\d\d)　(.+)/);
  if(h){
   assert.equal(+h[1],units.length+1,'Unit sequence');
   units.push({unit:+h[1],title:h[2],label:'Unit'+h[1],items:[]});
  }else if(units.length&&/^\| \d\d \|/.test(line)){
   const fields=line.split('|').slice(1,-1).map(x=>x.trim());
   const [ep,title,deps,mechanism,source,exercise,question,story,handoff]=fields;
   const {unit,items}=units.at(-1);
   assert.equal(fields.length,9,line);
   assert.ok(fields.every(Boolean),line);
   items.push({unit,ep,id:'unit'+unit+'-'+ep,title,requires:deps==='—'?[]:deps.split(','),mechanism,source,exercise,question,story,handoff});
  }
 }
 const seen=new Set();
 for(const group of units){
  assert.ok(group.items.length,group.title);
  for(const item of group.items){
   assert.equal(item.ep,pad(seen.size+1));
   for(const dep of item.requires)assert.ok(seen.has(dep),item.ep+' requires '+dep);
   seen.add(item.ep);
  }
 }
 return units;
}
export const course=parseCourse(fs.readFileSync('docs/curriculum.md','utf8'));
export function select(unit,number){
 const group=course.find(g=>String(g.unit)===String(unit));
 if(!group)throw Error('Unknown unit '+unit);
 const items=number===undefined?group.items:group.items.filter(e=>e.ep===pad(number));
 if(!items.length)throw Error('Episode '+number+' outside '+group.label);
 return {...group,items};
}
