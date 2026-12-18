import ts from 'typescript';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const mechanisms=read('config/editorial/mechanisms.json');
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
 if(/^ep0[1-4]-review$/.test(script.id)){
  const [opening,refs,map]=script.segments;
  if(opening?.title!==script.title||!Number.isFinite(opening?.pauseBeforeSec)||opening.pauseBeforeSec<3.5)errors.push('开场课题与纯色封面');
  if(refs?.title!=='资料来源'||map?.title!=='本集内容')errors.push('资料来源和本集内容需要独立展示');
  for(const a of script.segments)if(/上一集|上集|下一集|第[一二三四]集|这台电脑|这台笔记本|本机|一行行/.test(a.text+' '+(a.say??'')))errors.push(a.id+' 跨集指代、实验对象或多音字');
 }
 const required=mechanisms[script.id];
 if(required){
  for(const [id,terms] of Object.entries(required)){
   const part=script.segments.find(x=>x.id===id);
   for(const term of terms)if(!part?.text.includes(term))errors.push(id+' 需复核推导或实验条件 '+term);
  }
  for(const s of script.segments){
   if(/全部同时算出|完全不能互通|更妙的是|着色次数也会跟着暴涨|喂饱矩阵|旁边的网页实验/.test(s.text))errors.push(s.id+' 核对适用范围或片内演示');
   for(const clause of s.text.split(/[，。；：？！,;?!]/u))if([...clause.trim()].length>36)errors.push(s.id+' 需要重新分句 '+clause);
  }
 }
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
  if(entry?.term&&(!entry.definition?.trim()||!s.text.slice(0,120).includes(entry.term)||!s.text.includes(entry.definition)))errors.push(s.id+' 首次定义 '+entry.term);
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
 const artFiles=[...fs.globSync(dir+'/**/*.ts*').filter(f=>!f.includes('build')),...(/^ep0[234]-review$/.test(id)?fs.globSync('videos/_shared/review/*.ts'):[])];
 const r=inspect(script,read(plan),artFiles);
 console.log(dir,r);
 if(r.errors.length)process.exitCode=1;
 }
}