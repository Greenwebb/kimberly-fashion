import { createPayments } from './payments.mjs';
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root=fileURLToPath(new URL('../dist/',import.meta.url)).replace(/[/\\]$/,'');
const shell=resolve(root,'index.html');
const port=Number(process.env.PORT||4173);
const host=process.env.HOST||'127.0.0.1';
const dataDir=resolve(process.env.STORE_DATA_DIR||'.kimberly-orders');
if(dataDir===root||dataDir.startsWith(root+sep))throw new Error('Store test orders outside the public build directory.');
const handlePayments=createPayments({dataDir,catalogueFile:resolve(root,'data','catalog.json')});
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.webp':'image/webp','.svg':'image/svg+xml','.ttf':'font/ttf','.png':'image/png','.jpg':'image/jpeg','.avif':'image/avif','.txt':'text/plain; charset=utf-8'};
await stat(shell).catch(()=>{throw new Error('Run npm run build before npm start.');});
const fileInfo=path=>stat(path).catch(()=>null);

const server=createServer(async(req,res)=>{
 try{
  let urlPath;
  try{urlPath=decodeURIComponent(new URL(req.url,'http://localhost').pathname);}
  catch{res.writeHead(400).end();return;}
  if(!urlPath.startsWith('/')||/[\\\\\u0000-\u001F]/.test(urlPath)){res.writeHead(400).end();return;}
  if(await handlePayments(req,res,urlPath))return;
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{Allow:'GET, HEAD'}).end();return;}
  let path=resolve(root,'.'+urlPath);
  if(path!==root&&!path.startsWith(root+sep)){res.writeHead(403).end();return;}
  let found=await fileInfo(path);
  if(found?.isDirectory()){path=resolve(path,'index.html');found=await fileInfo(path);}
  const documentRequest=!extname(urlPath)&&!/^\/(assets|media|data)(\/|$)/.test(urlPath);
  if(!found?.isFile()&&documentRequest){path=shell;found=await fileInfo(path);}
  if(!found?.isFile()){res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'}).end('Not found');return;}
  const type=mime[extname(path)]||'application/octet-stream';
  const cache=path.includes(sep+'assets'+sep)?'public, max-age=31536000, immutable':'no-cache';
  res.writeHead(200,{'Content-Type':type,'Content-Length':found.size,'Cache-Control':cache,'X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow'});
  if(req.method==='HEAD')res.end();
  else createReadStream(path).on('error',()=>res.destroy()).pipe(res);
 }catch{if(!res.headersSent)res.writeHead(500);res.end();}
});
server.listen(port,host,()=>console.log('Kimberly Fashion: http://'+host+':'+port));
