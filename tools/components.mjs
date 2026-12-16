// Enumerate static TS imports, entry points and external references. Advisory only.
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
const paths=['src','videos','tools'].flatMap(d=>fs.globSync(d+'/**/*.{ts,tsx,mjs,cjs}')).map(f=>f.replaceAll('\\','/')).sort();
const nodes=new Map(paths.map(f=>[f,{file:f,imports:[],consumers:[],exports:[]}]));
const texts=new Map(paths.map(f=>[f,fs.readFileSync(f,'utf8')]));
for(const [file,n] of nodes){
 const code=ts.createSourceFile(file,texts.get(file),ts.ScriptTarget.Latest,true);
 const ref=s=>{
  if(!s?.startsWith('.'))return;
  const p=path.posix.normalize(path.posix.join(path.posix.dirname(file),s));
  const target=[p,p+'.ts',p+'.tsx',p+'.mjs',p+'/index.ts',p+'/index.tsx'].find(x=>nodes.has(x));
  if(target&&!n.imports.includes(target)){
   n.imports.push(target);nodes.get(target).consumers.push(file);
  }
 };
 for(const stmt of code.statements){
  if(stmt.moduleSpecifier)ref(stmt.moduleSpecifier.text);
  if(!stmt.modifiers?.some(m=>m.kind===ts.SyntaxKind.ExportKeyword))continue;
  const decls=stmt.declarationList?.declarations??[stmt];
  for(const d of decls)if(d.name?.text)n.exports.push({name:d.name.text,line:code.getLineAndCharacterOfPosition(d.getStart()).line+1});
 }
 for(const [,s] of texts.get(file).matchAll(/import\(['"]([^'"]+)['"]\)/g))ref(s);
}
function closure(file){
 const visited=new Set([file]);
 for(const key of visited)for(const parent of nodes.get(key).consumers)visited.add(parent);
 visited.delete(file);
 return [...visited];
}
const rows=[...nodes.values()];
const report=rows.map(n=>({...n,impact:closure(n.file)}));
fs.mkdirSync('.cache',{recursive:true});
fs.writeFileSync('.cache/components.json',JSON.stringify(report,null,2));
const query=process.argv[2]?.replaceAll('\\','/');
if(query&&!nodes.has(query))throw Error('Unknown component file: '+query);
const filtered=report.filter(r=>query?r.file===query:r.exports.length&&!r.file.startsWith('tools/'));
const entries=filtered.map(r=>'<article><a href="../'+encodeURI(r.file)+'">'+r.file+'</a><p>'+r.exports.map(e=>e.name+' · L'+e.line).join('　')+'</p><details><summary>下游 '+r.impact.length+' 个静态引用文件</summary>'+r.impact.join('<br>')+'</details></article>');
fs.writeFileSync('.cache/components.html','<!doctype html><meta charset="utf-8"><title>TechVideo 组件</title><style>body{margin:5% auto;width:86%;max-width:1120px;background:#f2efe7;color:#152938;font:17px/1.7 system-ui}a{color:#175882;font-weight:bold}article{padding:20px 0;border-bottom:1px solid #b7b3aa}input{padding:12px;width:70%}summary{cursor:pointer;color:#14705e}</style><h1>可复用对象与引用关系</h1><p>动态场景注册、CLI 和模板需要人工核查。<a href="Unit01/1/proof/index.html">EP01 实际渲染图鉴</a></p><input placeholder="搜索源码、对象、下游调用"><main>'+entries.join('')+'</main><script>document.querySelector("input").oninput=e=>document.querySelectorAll("article").forEach(r=>r.hidden=!r.textContent.toLowerCase().includes(e.target.value.toLowerCase()))</script>');
console.log(query?filtered[0]:{files:rows.length,exports:rows.reduce((n,r)=>n+r.exports.length,0),index:'.cache/components.html'});
