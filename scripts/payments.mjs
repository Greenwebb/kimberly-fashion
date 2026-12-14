import { createHash, randomUUID, timingSafeEqual } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { cartSubtotal, loadCatalog, safeCart } from '../src/catalog.js';
import { deliveryOptions } from '../src/store.js';

const apiHost='https://api.flutterwave.com/v3';
const refPattern=/^KF-[A-F0-9]{32}$/;
const attempts=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const allowedNetworks=new Set(['Airtel','MTN','Zamtel']);
const mobileTypes=new Set(['mobilemoneyzambia','mobilemoneyzm']);
const noCache={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'};
const reply=(res,status,obj)=>res.writeHead(status,noCache).end(JSON.stringify(obj));
class InputError extends Error{constructor(message,status=400){super(message);this.status=status;}}

function eq(a,b){
 if(typeof a!=='string'||typeof b!=='string')return false;
 const first=Buffer.from(a),second=Buffer.from(b);
 return first.length===second.length&&timingSafeEqual(first,second);
}
function originMatches(req){
 const origin=req.headers.origin;
 if(!origin)return req.headers['sec-fetch-site']!=='cross-site';
 try{return new URL(origin).host===req.headers.host;}catch{return false;}
}
function phoneValue(raw){
 const clean=String(raw??'').replace(/[\s().-]/g,'');
 const local=/^(?:\+?260|0)?([1-9]\d{8})$/.exec(clean)?.[1];
 return local?'260'+local:null;
}
async function readJson(req){
 if(!(req.headers['content-type']??'').toLowerCase().startsWith('application/json'))throw new InputError('Expected JSON.',415);
 if(Number(req.headers['content-length'])>16384)throw new InputError('Request too large.',413);
 let len=0; const pieces=[];
 for await(const part of req){len+=part.length;if(len>16384)throw new InputError('Request too large.',413);pieces.push(part);}
 try{const data=JSON.parse(Buffer.concat(pieces).toString('utf8'));if(data&&typeof data==='object'&&!Array.isArray(data))return data;}
 catch{}
 throw new InputError('Invalid request.');
}
function providerLink(body){
 const url=body.meta?.authorization?.redirect_url??body.data?.meta?.authorization?.redirect_url??body.data?.redirect;
 try{
  const link=new URL(url);
  if(link.protocol==='https:'&&!link.username&&!link.password&&!link.port&&
    (link.hostname==='flutterwave.com'||link.hostname.endsWith('.flutterwave.com')))return link.href;
 }catch{}
 return undefined;
}
function publiclyTrackable(order){
 return {reference:order.reference,status:order.status,amount:order.amount,currency:'ZMW',method:order.method,mode:'sandbox',
  ...(order.status==='pending'&&order.authorizationUrl?{authorizationUrl:order.authorizationUrl}:{})};
}

export function verifiedStatus(order,tx){
 if(tx?.status!=='successful')return tx?.status==='failed'?'failed':'pending';
 const type=String(tx.payment_type??'').toLowerCase().replace(/[_ -]/g,'');
 const amount=typeof tx.amount==='number'||typeof tx.amount==='string'?Number(tx.amount):NaN;
 return tx.tx_ref===order.reference&&tx.currency==='ZMW'&&amount===order.amount&&mobileTypes.has(type)?'paid':'review';
}

// Deliberately sandbox-only. Never accept a live key on this preview.
export function createPayments({key=process.env.FLW_TEST_SECRET_KEY,webhookSecret=process.env.FLW_WEBHOOK_SECRET,
 dataDir=process.env.STORE_DATA_DIR||'.kimberly-orders',catalogueFile,fetcher=fetch,now=Date.now}={}){
 const configured=typeof key==='string'&&key.startsWith('FLWSECK_TEST-')&&key.length>20;
 const dir=resolve(dataDir);
 const queue=new Map(),limits=new Map();
 const file=ref=>join(dir,ref+'.json');
 function limit(id,max,window){
  const current=now();if(limits.size>512){for(const [k,r] of limits){if(r.end<=current)limits.delete(k);}}
  if(!limits.has(id)&&limits.size>=5000)throw new InputError('Payments are busy. Try again later.',429);
  let entry=limits.get(id);
  if(!entry||entry.end<=current){entry={count:0,end:current+window};limits.set(id,entry);}
  if(++entry.count>max)throw new InputError('Too many payment requests. Please wait and try again.',429);
 }
 function serial(ref,task){
  const prev=queue.get(ref)??Promise.resolve();
  const current=prev.catch(()=>{}).then(task);
  queue.set(ref,current);
  return current.finally(()=>{if(queue.get(ref)===current)queue.delete(ref);});
 }
 const read=async ref=>{
  try{return JSON.parse(await readFile(file(ref),'utf8'));}
  catch(err){if(err.code==='ENOENT')return null;throw err;}
 };
 const save=async order=>{
  const tmp=join(dir,randomUUID()+'.tmp');
  await writeFile(tmp,JSON.stringify(order),{flag:'wx',mode:0o600});
  await rename(tmp,file(order.reference));
  return order;
 };
 async function call(path,payload){
  const init={headers:{authorization:'Bearer '+key,accept:'application/json'},signal:AbortSignal.timeout(9000)};
  if(payload){init.method='POST';init.headers['content-type']='application/json';init.body=JSON.stringify(payload);}
  const response=await fetcher(apiHost+path,init);
  let data;try{data=await response.json();}catch{return null;}
  return response.ok||data?.status==='error'?data:null;
 }
 async function verify(order,force=false){
  if(order.status==='paid'||(!force&&order.checkedAt&&now()-order.checkedAt<8000))return order;
  let result;
  try{result=await call('/transactions/verify_by_reference?tx_ref='+encodeURIComponent(order.reference));}catch{}
  if(result?.status==='success'&&result.data){
   const state=verifiedStatus(order,result.data);
   if(state!=='pending'||order.status==='pending')order.status=state;
  }
  order.checkedAt=now();
  return save(order);
 }
 async function start(body,client){
  const {attempt,network,method,email}=body;
  const phone=phoneValue(body.phone);
  if(typeof attempt!=='string'||!attempts.test(attempt)||!allowedNetworks.has(network)||!phone||
     typeof email!=='string'||email.length>160||!/^\S+@[^\s@]+\.[^\s@]+$/.test(email.trim())||
     !Object.hasOwn(deliveryOptions,method)||!Array.isArray(body.cart)||body.cart.length>20)
   throw new InputError('Enter a valid network, mobile number and email.');
  const catalog=JSON.parse(await readFile(catalogueFile,'utf8'));
  loadCatalog(catalog);
  const lines=safeCart(body.cart);
  if(!lines.length||lines.length!==body.cart.length||lines.some((l,i)=>l.qty!==body.cart[i].qty))throw new InputError('Review your bag and quantities before paying.');
  const amount=cartSubtotal(lines);
  if(amount<1||amount>10000000)throw new InputError('The sandbox order total is not valid.');
  const reference='KF-'+createHash('sha256').update(attempt.toLowerCase()).digest('hex').slice(0,32).toUpperCase();
  return serial(reference,async()=>{
   const existing=await read(reference);
   if(existing)return existing;
   limit('charge:'+client,5,60000);
   await mkdir(dir,{recursive:true,mode:0o700});
   const order={reference,status:'pending',amount,method,lines,time:now()};
   try{await writeFile(file(reference),JSON.stringify(order),{flag:'wx',mode:0o600});}
   catch(err){if(err.code==='EEXIST')return read(reference);throw err;}
   try{
    const result=await call('/charges?type=mobile_money_zambia',{amount,currency:'ZMW',email:email.trim(),phone_number:phone,network,tx_ref:reference});
    if(result?.status==='error')order.status='failed';
    else if(result?.status==='success')order.authorizationUrl=providerLink(result);
   }catch{/* An uncertain response remains pending; status lookup reconciles it. */}
   return save(order);
  });
 }
 return async function handle(req,res,path){
  if(!path.startsWith('/api/'))return false;
  const client=req.socket.remoteAddress??'unknown';
  try{
   if(path==='/api/payment-mode'&&req.method==='GET'){
    reply(res,200,{mode:configured?'sandbox':'demo'});return true;
   }
   if(!['/api/mobile-money','/api/order-status','/api/mobile-money/webhook'].includes(path)){reply(res,404,{error:'Not found.'});return true;}
   if(req.method!=='POST'){reply(res,405,{error:'Use POST.'});return true;}
   if(!configured){reply(res,503,{error:'The mobile-money sandbox isn’t configured.'});return true;}
   if(path==='/api/mobile-money/webhook'){
    if(!webhookSecret||!eq(req.headers['verif-hash'],webhookSecret)){reply(res,401,{error:'Not authorized.'});return true;}
    const data=await readJson(req);
    const ref=data.data?.tx_ref;
    if(typeof ref==='string'&&refPattern.test(ref))await serial(ref,async()=>{const order=await read(ref);if(order)await verify(order,true);});
    reply(res,200,{received:true});return true;
   }
   if(!originMatches(req)){reply(res,403,{error:'Not authorized.'});return true;}
   limit('request:'+client,45,60000);
   const body=await readJson(req);
   if(path==='/api/mobile-money'){
    reply(res,200,publiclyTrackable(await start(body,client)));return true;
   }
   if(typeof body.reference!=='string'||!refPattern.test(body.reference))throw new InputError('Enter a valid order reference.');
   const done=await serial(body.reference,async()=>{const o=await read(body.reference);return o?verify(o):null;});
   if(!done)reply(res,404,{error:'No order matches that reference.'});
   else reply(res,200,publiclyTrackable(done));
  }catch(err){
   const known=err instanceof InputError;
   if(!res.headersSent)reply(res,known?err.status:503,{error:known?err.message:'The sandbox payment service is temporarily unavailable.'});
   else res.end();
  }
  return true;
 };
}
