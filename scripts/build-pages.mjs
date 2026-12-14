import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { allPages } from '../src/routes.js';

const template=await readFile('dist/index.html','utf8');
const escape=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
if(!template.includes('<title>Kimberly Fashion | The Lusaka Edit</title>')||!template.includes('name="description"'))throw Error('Missing page template metadata');
for(const [path,info] of Object.entries(allPages)){
 const html=template.replace(/<title>[^<]+<\/title>/, '<title>'+escape(info.title)+' | Kimberly Fashion</title>')
  .replace(/(<meta name="description" content=")[^"]*(")/,(_,a,b)=>a+escape(info.description)+b);
 const dir='dist'+path;
 await mkdir(dir,{recursive:true});
 await writeFile(dir+'index.html',html);
 if(path==='/404/')await writeFile('dist/404.html',html);
}
console.log('Generated '+Object.keys(allPages).length+' static route entry points. Product pages resolve from catalogue data at runtime.');
