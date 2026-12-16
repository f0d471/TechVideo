import ts from 'typescript';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const concepts=read("config/editorial/first-use.json");
const rules=read('config/editorial/language.json');
export function inspect(script,plan,art=[]){
 const errors=[],warnings=[];
 if(plan){for(const key of Object.keys(plan))if(!script.segments.some(s=>s.id===key))errors.push('已删除段落 '+key)}
 const scan=(id,s)=>{
  for(const [names,list] of [['forbid',errors],['review',warnings]])for(const p of rules[names]){
   const match=s.match(new RegExp(p,'u'));
   if(match)list.push(id+' '+match[0]);
  }
 };
 scan('title',script.title??'');
 for(const [term,[expected,explanation]] of Object.entries(concepts[script.id]??{})){
  const first=script.segments.find(s=>s.text?.includes(term));
  if(!first||first.id!==expected||!first.text.includes(explanation))
    errors.push(term+' 首次讲解应在 '+expected+'，当前 '+(first?.id??'缺失'));
 }
 for(const [i,s] of script.segments.entries()){
  scan(s.id,s.text);scan(s.id+' title',s.title);
  if(s.say)scan(s.id+' say',s.say);
  if(i&&i<script.segments.length-1&&(/[？！，。]/.test(s.title)||s.title.length>rules.maxTitle))errors.push(s.id+' 小标题需用简短名词');
  if(!plan)continue;
  const entry=plan[s.id];
  if(!entry?.why?.trim()||!entry?.source?.trim()||!Array.isArray(entry.subject)||!entry.subject.some(x=>x.trim()&&s.text.includes(x)))errors.push(s.id+' 缺研究对象、来源或因果联系');
  if(entry?.term&&(!entry.definition?.trim()||!s.text.slice(0,95).includes(entry.term)||!s.text.includes(entry.definition)))errors.push(s.id+' 首次定义 '+entry.term);
  for(const [name,definition] of Object.entries(entry?.introduce??{}))if(!s.text.includes(name)||!s.text.includes(definition))errors.push(s.id+' 术语 '+name);
  let last=0;
  for(const a of Object.values(s.cues??{})){
   if(typeof a==='number')continue;
   const pos=s.text.indexOf(a);
   if(pos<=last||pos!==s.text.lastIndexOf(a))errors.push(s.id+' 配音锚点 '+a);
   last=pos;
  }
 }
 for(const f of art){
  const src=ts.createSourceFile(f,fs.readFileSync(f,'utf8'),ts.ScriptTarget.Latest,true);
  const visit=node=>{
   const line=()=>f+' L'+(src.getLineAndCharacterOfPosition(node.getStart()).line+1);
   if(ts.isStringLiteralLike(node)||ts.isTemplateLiteralToken(node)||ts.isJsxText(node))scan(line(),node.text);
   if(ts.isCallExpression(node)&&node.expression.getText(src)==='note')warnings.push(line()+' 核对固定总结栏');
   ts.forEachChild(node,visit);
  };
  visit(src);
 }
 return {errors,warnings};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const ids=process.argv[2]==='--all'?fs.globSync('videos/*/script.json').map(f=>f.split(/[\\/]/)[1]).filter(id=>!id.startsWith('_')):[process.argv[2]||'ep01-review'];
 for(const id of ids){
 if(!/^[\w-]+$/.test(id))throw Error('Invalid video ID');
 const dir='videos/'+id;
 const plan=dir+'/editorial.json';
 const script=read(dir+'/script.json');
 if((process.argv.includes('--production')||process.argv.includes('--all'))&&read('config/editorial/published-scripts.json')[id]===createHash('sha256').update(JSON.stringify(script)).digest('hex')){
  console.log(id,'archived script, unchanged');continue;
 }
 if(!fs.existsSync(plan))throw Error('Missing '+plan);
 const r=inspect(script,read(plan),fs.globSync(dir+'/**/*.ts*').filter(f=>!f.includes('build')));
 console.log(dir,r);
 if(r.errors.length)process.exitCode=1;
 }
}