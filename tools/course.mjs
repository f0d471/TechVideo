import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {course,select} from './course-map.mjs';
const [unit,action='plan',number,...extra]=process.argv.slice(2);
const run=(name,...args)=>execFileSync(process.execPath,['tools/'+name+'.mjs',...args],{stdio:'inherit'});
if(extra.length)throw Error('Expected unit, action and optional episode');
if(!unit||unit==='list'){
 for(const g of course)console.log(g.label,g.title,g.items.map(e=>e.ep).join(','));
}else{
 const group=select(unit,number);
 const {items,label}=group;
 if(action==='plan'){
  for(const e of items)console.log(JSON.stringify({...e,registered:fs.existsSync('videos/'+e.id+'/script.json')},null,2));
 }else if(group.unit<=2){
  if(!['proof','plates','film','pages','publish'].includes(action))throw Error('Existing unit, use plan/proof/plates/film/pages/publish');
  run('unit',unit,action,...(number?[number]:[]));
 }else if(action==='new'){
  if(!number)throw Error('Choose one EP');
  run('tv','new',items[0].id,items[0].title);
 }else if(action==='publish'){
  if(number)throw Error('Publish takes a full unit');
  const {publish}=await import('./course-publish.mjs');
  await publish(group);
 }else{
  const command=new Map([['plates','model'],['proof','review'],['film','make']]).get(action);
  if(!command)throw Error('Use plan/new/plates/proof/film/publish');
  for(const {id} of items)if(!fs.existsSync('videos/'+id+'/Video.tsx'))throw Error(label+' missing '+id+'; create with npm run unit -- '+unit+' new '+id.split('-')[1]);
  for(const {id} of items){
   if(action==='film'){
    const {preflight}=await import('./course-publish.mjs');
    preflight(id);
   }
   run('tv',command,id);
   if(action==='film')await (await import('./course-publish.mjs')).seal(id);
  }
 }
}
