import assert from 'node:assert/strict';
import test from 'node:test';
import { createServer } from 'node:http';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createPayments, verifiedStatus } from '../scripts/payments.mjs';

const payload={attempt:'00000000-0000-4000-8000-000000000001',cart:[{id:'point-slingback',size:'39',qty:2}],method:'pickup',phone:'0970 000 000',network:'MTN',email:'sandbox@example.test',amount:1};
const testKey='FLWSECK_'+'TEST-local-fixture-not-a-real-key';
const webhookSecret='local-test-webhook-fixture-only';

async function fixture(t,{key=testKey}={}){
 const dir=await mkdtemp(join(tmpdir(),'kimberly-pay-'));
 const sent=[];let payment;
 let clock=100000;
 const handle=createPayments({key,webhookSecret,dataDir:dir,now:()=>clock,
  catalogueFile:fileURLToPath(new URL('../public/data/catalog.json',import.meta.url)),
  fetcher:async(url,req)=>{
   const parsed=new URL(url);
   if(parsed.pathname==='/v3/charges'){
    assert.equal(parsed.searchParams.get('type'),'mobile_money_zambia');
    assert.equal(req.method,'POST');
    sent.push(JSON.parse(req.body));
    return Response.json({status:'success',data:{status:'pending'},meta:{authorization:{redirect_url:'https://checkout.flutterwave.com/test'}}});
   }
   assert.equal(parsed.pathname,'/v3/transactions/verify_by_reference');
   const tx_ref=parsed.searchParams.get('tx_ref');
   return Response.json({status:'success',data:{tx_ref,status:'pending',...payment}});
  }
 });
 const server=createServer((req,res)=>{void handle(req,res,new URL(req.url,'http://test').pathname);});
 await new Promise((done,failed)=>{server.once('error',failed);server.listen(0,'127.0.0.1',done);});
 t.after(async()=>{server.closeAllConnections();await new Promise(done=>server.close(done));await rm(dir,{recursive:true,force:true});});
 const origin='http://127.0.0.1:'+server.address().port;
 const post=(path,data,headers={})=>fetch(origin+path,{method:'POST',headers:{'content-type':'application/json',...headers},body:JSON.stringify(data)});
 return {origin,post,dir,sent,setVerdict:next=>{payment=next;clock+=10000;}};
}

test('sandbox-only handler rejects live credentials and never calls the gateway',async t=>{
 const env=await fixture(t,{key:'FLWSECK-'+'local-fake-live-key'});
 const mode=await fetch(env.origin+'/api/payment-mode');
 assert.deepEqual(await mode.json(),{mode:'demo'});
 assert.equal((await env.post('/api/mobile-money',payload)).status,503);
 assert.equal(env.sent.length,0);
});

test('phone-only sandbox charge is server-priced, private and idempotent',async t=>{
 const env=await fixture(t);
 assert.equal((await env.post('/api/mobile-money',{...payload,network:'CARD'})).status,400);
 assert.equal((await env.post('/api/mobile-money',payload,{origin:'https://other.example'})).status,403);
 const first=await env.post('/api/mobile-money',payload);
 assert.equal(first.status,200);
 const order=await first.json();assert.match(order.reference,/^KF-[A-F0-9]{32}$/);assert.equal(order.status,'pending');
 assert.equal(order.amount,1580);assert.equal(order.authorizationUrl,'https://checkout.flutterwave.com/test');
 assert.equal((await env.post('/api/mobile-money',payload)).status,200);
 assert.equal(env.sent.length,1);
 assert.equal(env.sent[0].amount,1580);
 assert.equal(env.sent[0].currency,'ZMW');
 assert.equal(env.sent[0].phone_number,'260970000000');
 const stored=await readFile(join(env.dir,order.reference+'.json'),'utf8');
 assert.ok(!stored.includes(payload.email)&&!stored.includes('260970000000'));
 assert.equal((await env.post('/api/order-status',{reference:'KF-'+'F'.repeat(32)})).status,404);
});

test('tracking verifies provider data and cannot be marked paid with a fake webhook or card',async t=>{
 const env=await fixture(t);
 const order=await (await env.post('/api/mobile-money',payload)).json();
 const event={data:{tx_ref:order.reference,status:'successful'}};
 assert.equal((await env.post('/api/mobile-money/webhook',event)).status,401);
 env.setVerdict({status:'successful',amount:1580,currency:'ZMW',payment_type:'card'});
 assert.equal((await (await env.post('/api/order-status',{reference:order.reference})).json()).status,'review');
 env.setVerdict({status:'successful',amount:1580,currency:'ZMW',payment_type:'mobilemoneyzm'});
 assert.equal((await env.post('/api/mobile-money/webhook',event,{'verif-hash':webhookSecret})).status,200);
 assert.equal((await (await env.post('/api/order-status',{reference:order.reference})).json()).status,'paid');
});

test('successful status alone cannot satisfy amount, currency, payment type and reference checks',()=>{
 const order={reference:'KF-test',amount:790};
 const tx={status:'successful',currency:'ZMW',amount:790,tx_ref:order.reference,payment_type:'mobilemoneyzambia'};
 assert.equal(verifiedStatus(order,tx),'paid');
 for(const change of [{amount:789},{amount:791},{currency:'USD'},{tx_ref:'other'},{payment_type:'card'}]){
  assert.equal(verifiedStatus(order,{...tx,...change}),'review');
 }
 assert.equal(verifiedStatus(order,{...tx,status:'pending'}),'pending');
});
